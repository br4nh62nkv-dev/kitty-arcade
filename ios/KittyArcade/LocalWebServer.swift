import Foundation
import Network

/// Serves the bundled Kitty Arcade site from a stable loopback origin so
/// root-relative URLs, ES modules, and localStorage behave like the website.
final class LocalWebServer {
    static let preferredPort: UInt16 = 18770
    private static let portDefaultsKey = "kittyArcadeLocalServerPort"

    private let webRoot: URL
    private let queue = DispatchQueue(label: "com.playkittyarcade.app.local-server")
    private var listener: NWListener?
    private(set) var port: UInt16 = 0

    var origin: URL {
        URL(string: "http://127.0.0.1:\(port)/")!
    }

    init(webRoot: URL) {
        self.webRoot = webRoot.standardizedFileURL
    }

    func start() throws {
        if listener != nil { return }

        // A different port is a different WebKit storage origin. Once a
        // port has been used, do not silently make existing saves inaccessible.
        let saved = UInt16(exactly: UserDefaults.standard.integer(forKey: Self.portDefaultsKey))
        let candidates: [UInt16]
        if let saved, saved >= 1024 {
            candidates = [saved]
        } else {
            candidates = (0...20).map { Self.preferredPort + UInt16($0) }
        }

        var lastError: Error?
        for candidate in candidates {
            do {
                try bind(port: candidate)
                port = candidate
                UserDefaults.standard.set(Int(candidate), forKey: Self.portDefaultsKey)
                return
            } catch {
                lastError = error
            }
        }
        throw lastError ?? ServerError.bindFailed
    }

    func stop() {
        listener?.cancel()
        listener = nil
    }

    private func bind(port: UInt16) throws {
        let parameters = NWParameters.tcp
        parameters.requiredInterfaceType = .loopback
        parameters.allowLocalEndpointReuse = true
        guard let nwPort = NWEndpoint.Port(rawValue: port) else {
            throw ServerError.bindFailed
        }

        let listener = try NWListener(using: parameters, on: nwPort)
        let ready = DispatchSemaphore(value: 0)
        var startError: Error?

        listener.stateUpdateHandler = { state in
            switch state {
            case .ready:
                ready.signal()
            case .failed(let error):
                startError = error
                ready.signal()
            default:
                break
            }
        }
        listener.newConnectionHandler = { [weak self] connection in
            self?.handle(connection)
        }
        listener.start(queue: queue)

        if ready.wait(timeout: .now() + 2) == .timedOut {
            listener.cancel()
            throw ServerError.bindFailed
        }
        if let startError {
            listener.cancel()
            throw startError
        }
        self.listener = listener
    }

    private func handle(_ connection: NWConnection) {
        connection.start(queue: queue)
        receive(on: connection, buffer: Data())
    }

    private func receive(on connection: NWConnection, buffer: Data) {
        connection.receive(minimumIncompleteLength: 1, maximumLength: 64 * 1024) { [weak self] data, _, isComplete, error in
            guard let self else { return }
            if error != nil {
                connection.cancel()
                return
            }
            var next = buffer
            if let data { next.append(data) }
            if let range = next.range(of: Data("\r\n\r\n".utf8)) {
                let headerData = next.subdata(in: next.startIndex..<range.lowerBound)
                self.respond(to: headerData, on: connection)
                return
            }
            if isComplete || next.count > 64 * 1024 {
                connection.cancel()
                return
            }
            self.receive(on: connection, buffer: next)
        }
    }

    private func respond(to headerData: Data, on connection: NWConnection) {
        guard let headerText = String(data: headerData, encoding: .utf8) else {
            send(status: 400, body: Data("Bad Request".utf8), contentType: "text/plain; charset=utf-8", on: connection)
            return
        }
        let lines = headerText.split(separator: "\r\n", omittingEmptySubsequences: false)
        guard let requestLine = lines.first else {
            send(status: 400, body: Data("Bad Request".utf8), contentType: "text/plain; charset=utf-8", on: connection)
            return
        }
        let parts = requestLine.split(separator: " ")
        guard parts.count >= 2 else {
            send(status: 400, body: Data("Bad Request".utf8), contentType: "text/plain; charset=utf-8", on: connection)
            return
        }
        let method = String(parts[0]).uppercased()
        guard method == "GET" || method == "HEAD" else {
            send(status: 405, body: Data("Method Not Allowed".utf8), contentType: "text/plain; charset=utf-8", on: connection)
            return
        }

        let rawTarget = String(parts[1])
        let pathPart = rawTarget.split(separator: "?", maxSplits: 1, omittingEmptySubsequences: false).first.map(String.init) ?? "/"
        guard let fileURL = resolve(path: pathPart) else {
            send(status: 404, body: Data("Not Found".utf8), contentType: "text/plain; charset=utf-8", on: connection)
            return
        }

        do {
            let data = try Data(contentsOf: fileURL)
            let type = mimeType(for: fileURL)
            if method == "HEAD" {
                send(status: 200, body: Data(), contentType: type, contentLength: data.count, on: connection)
            } else {
                send(status: 200, body: data, contentType: type, on: connection)
            }
        } catch {
            send(status: 404, body: Data("Not Found".utf8), contentType: "text/plain; charset=utf-8", on: connection)
        }
    }

    private func resolve(path: String) -> URL? {
        let decoded = path.removingPercentEncoding ?? path
        var relative = decoded
        if relative.isEmpty || relative == "/" {
            relative = "/index.html"
        }
        if relative.hasSuffix("/") {
            relative += "index.html"
        }
        if relative.hasPrefix("/") {
            relative.removeFirst()
        }

        let candidate = webRoot.appendingPathComponent(relative).standardizedFileURL
        let rootPath = webRoot.path.hasSuffix("/") ? webRoot.path : webRoot.path + "/"
        guard candidate.path == webRoot.path || candidate.path.hasPrefix(rootPath) else {
            return nil
        }

        var isDirectory: ObjCBool = false
        if FileManager.default.fileExists(atPath: candidate.path, isDirectory: &isDirectory) {
            if isDirectory.boolValue {
                let index = candidate.appendingPathComponent("index.html")
                return FileManager.default.fileExists(atPath: index.path) ? index : nil
            }
            return candidate
        }
        return nil
    }

    private func mimeType(for url: URL) -> String {
        switch url.pathExtension.lowercased() {
        case "html", "htm": return "text/html; charset=utf-8"
        case "js", "mjs": return "text/javascript; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webmanifest": return "application/manifest+json; charset=utf-8"
        case "svg": return "image/svg+xml"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "webp": return "image/webp"
        case "gif": return "image/gif"
        case "ico": return "image/x-icon"
        case "woff": return "font/woff"
        case "woff2": return "font/woff2"
        case "ttf": return "font/ttf"
        case "mp3": return "audio/mpeg"
        case "wav": return "audio/wav"
        case "ogg": return "audio/ogg"
        case "mp4": return "video/mp4"
        case "txt", "md": return "text/plain; charset=utf-8"
        default: return "application/octet-stream"
        }
    }

    private func send(status: Int, body: Data, contentType: String, contentLength: Int? = nil, on connection: NWConnection) {
        let reason: String
        switch status {
        case 200: reason = "OK"
        case 400: reason = "Bad Request"
        case 404: reason = "Not Found"
        case 405: reason = "Method Not Allowed"
        default: reason = "Error"
        }
        let length = contentLength ?? body.count
        var header = "HTTP/1.1 \(status) \(reason)\r\n"
        header += "Content-Type: \(contentType)\r\n"
        header += "Content-Length: \(length)\r\n"
        header += "Cache-Control: no-cache\r\n"
        // Navigation policy alone does not stop a page's fetches or subresources.
        // Inline game scripts/styles, local ES modules, canvas data and blobs
        // are expected; internet resources, embeds and form posts are not.
        header += "Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' blob:; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; worker-src 'self' blob:; frame-src 'self' data: blob:; object-src 'none'; base-uri 'self'; form-action 'none'\r\n"
        header += "X-Content-Type-Options: nosniff\r\n"
        header += "Connection: close\r\n"
        header += "\r\n"
        var payload = Data(header.utf8)
        payload.append(body)
        connection.send(content: payload, completion: .contentProcessed { _ in
            connection.cancel()
        })
    }

    enum ServerError: Error {
        case bindFailed
    }
}
