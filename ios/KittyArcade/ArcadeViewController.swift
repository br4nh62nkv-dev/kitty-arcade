import UIKit
import WebKit
import ImageIO
import UniformTypeIdentifiers
import os.log

final class ArcadeViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler, ParentsSettingsDelegate, UIDocumentPickerDelegate, UIAdaptivePresentationControllerDelegate {
    private let logger = Logger(subsystem: "com.playkittyarcade.app", category: "web")
    private var webView: WKWebView!
    private var server: LocalWebServer?
    private var gateInProgress = false
    private var exportDirectory: URL?
    private var serverStarting = false
    private var preparationAttempt = 0
    private var preparingBundledWeb = false
    private let retryButton = UIButton(type: .system)
    private static var exportRoot: URL {
        FileManager.default.temporaryDirectory.appendingPathComponent("KittyArcadeExports", isDirectory: true)
    }
    private let statusLabel = UILabel()
    private var statusBarStyle: UIStatusBarStyle = .darkContent
    private var chromeRefreshScheduled = false
    private let homeChrome = UIColor(red: 249 / 255, green: 248 / 255, blue: 254 / 255, alpha: 1)
    private let audioSession = ArcadeAudioSession()
    private let homeBar = UIView()
    private let parentsButton = UIButton(type: .system)
    private var homeBarHeightConstraint: NSLayoutConstraint?
    private var webViewTopToSafeArea: NSLayoutConstraint?
    private var webViewTopToHomeBar: NSLayoutConstraint?
    private var pendingGamePath: String?
    private var allowFamilyPageNavigation = false
    private var arcadeReady = false

    override var preferredStatusBarStyle: UIStatusBarStyle { statusBarStyle }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = homeChrome
        try? FileManager.default.removeItem(at: Self.exportRoot)
        configureStatusLabel()
        configureHomeBar()
        configureAudioSession()
        startArcade()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        setNeedsStatusBarAppearanceUpdate()
        refreshPageChrome()
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        refreshPageChrome()
    }

    override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
        super.traitCollectionDidChange(previousTraitCollection)
        refreshPageChrome()
    }

    private func configureStatusLabel() {
        statusLabel.translatesAutoresizingMaskIntoConstraints = false
        statusLabel.textColor = UIColor(red: 0.29, green: 0.22, blue: 0.55, alpha: 1)
        statusLabel.font = .preferredFont(forTextStyle: .headline)
        statusLabel.textAlignment = .center
        statusLabel.numberOfLines = 0
        statusLabel.text = "Getting the games ready…"
        view.addSubview(statusLabel)
        retryButton.translatesAutoresizingMaskIntoConstraints = false
        retryButton.setTitle("Try Again", for: .normal)
        retryButton.titleLabel?.font = .preferredFont(forTextStyle: .headline)
        retryButton.isHidden = true
        retryButton.addTarget(self, action: #selector(retryArcade), for: .touchUpInside)
        view.addSubview(retryButton)
        NSLayoutConstraint.activate([
            statusLabel.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor),
            statusLabel.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor),
            statusLabel.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            retryButton.topAnchor.constraint(equalTo: statusLabel.bottomAnchor, constant: 12),
            retryButton.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            retryButton.heightAnchor.constraint(greaterThanOrEqualToConstant: 44),
            retryButton.widthAnchor.constraint(greaterThanOrEqualToConstant: 100)
        ])
    }

    @objc private func retryArcade() {
        startArcade()
    }

    private func startArcade() {
        guard !serverStarting, !arcadeReady else { return }
        retryButton.isHidden = true
        statusLabel.text = "Getting the games ready…"
        if server != nil, webView != nil {
            prepareBundledWeb()
            return
        }
        guard let webRoot = Bundle.main.url(forResource: "Web", withExtension: nil) else {
            showStartupError("Kitty Arcade could not find its game files. Please reopen the app.")
            logger.error("Missing bundled Web folder")
            return
        }
        serverStarting = true
        let localServer = LocalWebServer(webRoot: webRoot)
        // Network.framework waits for its listener on a separate queue;
        // never perform those potentially slow port attempts on UIKit's thread.
        DispatchQueue.global(qos: .userInitiated).async { [weak self] in
            do {
                try localServer.start()
                DispatchQueue.main.async {
                    guard let self else { localServer.stop(); return }
                    self.serverStarting = false
                    self.server = localServer
                    self.configureWebView()
                    self.prepareBundledWeb()
                }
            } catch {
                DispatchQueue.main.async {
                    guard let self else { return }
                    self.serverStarting = false
                    self.showStartupError("Kitty Arcade could not start offline play. Your saved games have not been removed.")
                    self.logger.error("Local server failed: \(String(describing: error), privacy: .public)")
                }
            }
        }
    }

    private func showStartupError(_ message: String) {
        statusLabel.text = message
        statusLabel.isHidden = false
        retryButton.isHidden = false
        UIAccessibility.post(notification: .announcement, argument: message)
    }

    private func prepareBundledWeb() {
        guard let server, let url = URL(string: "ios-prepare.html", relativeTo: server.origin) else { return }
        preparationAttempt += 1
        preparingBundledWeb = true
        let attempt = preparationAttempt
        webView.isHidden = true
        homeBar.isHidden = true
        statusLabel.isHidden = false
        view.bringSubviewToFront(statusLabel)
        view.bringSubviewToFront(retryButton)
        webView.load(URLRequest(url: url.absoluteURL, cachePolicy: .reloadIgnoringLocalCacheData))
        DispatchQueue.main.asyncAfter(deadline: .now() + 15) { [weak self] in
            guard let self, self.preparationAttempt == attempt, !self.arcadeReady else { return }
            self.preparationAttempt += 1
            self.preparingBundledWeb = false
            self.webView.stopLoading()
            self.showStartupError("Kitty Arcade could not prepare its offline games. Please try again.")
        }
    }

    private func finishPreparingBundledWeb() {
        let attempt = preparationAttempt
        // The preparation document is outside the former Racing worker scope.
        // Retire only Racing's old site-style cache; leave localStorage and
        // unrelated data intact. This runs before any game / Quick Action.
        webView.callAsyncJavaScript("""
            if ('serviceWorker' in navigator) {
              const registrations = await navigator.serviceWorker.getRegistrations();
              const racingScope = new URL('/kitty-racing/', location.href).href;
              for (const registration of registrations) {
                if (registration.scope === racingScope) await registration.unregister();
              }
            }
            if ('caches' in window) {
              const keys = await caches.keys();
              for (const key of keys) {
                if (key.startsWith('kitty-racing-')) await caches.delete(key);
              }
            }
            return true;
            """, arguments: [:], in: nil, in: .page) { [weak self] result in
            guard let self, self.preparationAttempt == attempt, !self.arcadeReady else { return }
            self.preparationAttempt += 1
            self.preparingBundledWeb = false
            switch result {
            case .success:
                self.arcadeReady = true
                self.statusLabel.isHidden = true
                self.retryButton.isHidden = true
                self.webView.isHidden = false
                if let path = self.pendingGamePath {
                    self.pendingGamePath = nil
                    self.openGame(path: path)
                } else if let server = self.server {
                    self.webView.load(URLRequest(url: server.origin, cachePolicy: .reloadIgnoringLocalCacheData))
                }
            case .failure:
                self.showStartupError("Kitty Arcade could not prepare its offline games. Please try again.")
            }
        }
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        if webView.url?.path == "/ios-prepare.html", preparingBundledWeb, !arcadeReady {
            finishPreparingBundledWeb()
            return
        }
        updateHomeBarVisibility()
        refreshPageChrome()
        webView.evaluateJavaScript("window.__kittyArcadeReportLibrary && window.__kittyArcadeReportLibrary()", completionHandler: nil)
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in
            self?.refreshPageChrome()
        }
    }

    func webView(_ webView: WKWebView, didCommit navigation: WKNavigation!) {
        if !arcadeReady { return }
        updateHomeBarVisibility()
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        logger.error("Web content process terminated; reloading Kitty Arcade")
        webView.reload()
    }

    private func configureWebView() {
        let userContent = WKUserContentController()
        userContent.add(self, name: "kittyLog")
        userContent.add(self, name: "kittyChrome")
        userContent.add(self, name: "kittyNative")
        userContent.addUserScript(WKUserScript(source: Self.bootstrapScript, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        userContent.addUserScript(WKUserScript(source: NativeWebScripts.bridge, injectionTime: .atDocumentStart, forMainFrameOnly: true))
        logger.info("Registered native JS bridge kittyNative")

        let config = WKWebViewConfiguration()
        config.userContentController = userContent
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.allowsAirPlayForMediaPlayback = false
        config.allowsPictureInPictureMediaPlayback = false
        config.defaultWebpagePreferences.allowsContentJavaScript = true
        config.websiteDataStore = .default()
        config.preferences.javaScriptCanOpenWindowsAutomatically = false

        let webView = WKWebView(frame: .zero, configuration: config)
        webView.translatesAutoresizingMaskIntoConstraints = false
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = false
        webView.allowsLinkPreview = false
        webView.scrollView.bounces = false
        webView.scrollView.alwaysBounceVertical = false
        webView.scrollView.alwaysBounceHorizontal = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.pinchGestureRecognizer?.isEnabled = false
        webView.backgroundColor = homeChrome
        webView.isOpaque = true
        webView.scrollView.backgroundColor = homeChrome
        #if DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        #endif

        view.addSubview(webView)
        let topToSafeArea = webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor)
        let topToHomeBar = webView.topAnchor.constraint(equalTo: homeBar.bottomAnchor)
        webViewTopToSafeArea = topToSafeArea
        webViewTopToHomeBar = topToHomeBar
        NSLayoutConstraint.activate([
            topToSafeArea,
            webView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor)
        ])
        self.webView = webView
        view.bringSubviewToFront(homeBar)
        updateHomeBarVisibility()
    }

    private func refreshPageChrome() {
        guard webView != nil, !chromeRefreshScheduled else { return }
        chromeRefreshScheduled = true
        DispatchQueue.main.async { [weak self] in
            guard let self else { return }
            self.chromeRefreshScheduled = false
            self.webView?.evaluateJavaScript("window.__kittyArcadeReportChrome && window.__kittyArcadeReportChrome()", completionHandler: nil)
            self.sampleChromeFromWebView()
        }
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
        // Only our own bundled main-frame documents may call native features.
        guard arcadeReady, message.frameInfo.isMainFrame,
              let url = message.frameInfo.request.url, isLocalArcadeURL(url) else { return }
        if message.name == "kittyChrome" {
            applyChrome(from: message.body)
            return
        }
        if message.name == "kittyNative" {
            handleNativeMessage(message.body)
            return
        }
        guard message.name == "kittyLog" else { return }
        if let body = message.body as? [String: Any] {
            let level = body["level"] as? String ?? "log"
            let text = body["text"] as? String ?? ""
            if level == "error" {
                logger.error("JS \(text, privacy: .public)")
            } else {
                logger.info("JS \(text, privacy: .public)")
            }
        }
    }

    private func applyChrome(from body: Any) {
        guard let payload = body as? [String: Any] else { return }
        let top = color(from: payload["top"]) ?? homeChrome
        let bottom = color(from: payload["bottom"]) ?? top
        applyChrome(top: top, bottom: bottom)
    }

    private func applyChrome(top: UIColor, bottom: UIColor) {
        view.backgroundColor = top
        homeBar.backgroundColor = top
        webView?.backgroundColor = top
        webView?.scrollView.backgroundColor = bottom
        view.window?.backgroundColor = top

        var red: CGFloat = 0
        var green: CGFloat = 0
        var blue: CGFloat = 0
        var alpha: CGFloat = 0
        top.getRed(&red, green: &green, blue: &blue, alpha: &alpha)
        let luminance = (0.2126 * red) + (0.7152 * green) + (0.0722 * blue)
        let nextStyle: UIStatusBarStyle = luminance < 0.55 ? .lightContent : .darkContent
        if nextStyle != statusBarStyle {
            statusBarStyle = nextStyle
            setNeedsStatusBarAppearanceUpdate()
        }
    }

    private func sampleChromeFromWebView() {
        guard let webView, webView.bounds.width > 2, webView.bounds.height > 2 else { return }
        let config = WKSnapshotConfiguration()
        config.afterScreenUpdates = true
        webView.takeSnapshot(with: config) { [weak self] image, _ in
            guard let self, let image else { return }
            guard let top = self.edgeColor(of: image, fromTop: true) else { return }
            let bottom = self.edgeColor(of: image, fromTop: false) ?? top
            self.applyChrome(top: top, bottom: bottom)
        }
    }

    private func edgeColor(of image: UIImage, fromTop: Bool) -> UIColor? {
        guard let cgImage = image.cgImage else { return nil }
        let width = cgImage.width
        let height = cgImage.height
        guard width > 4, height > 4 else { return nil }
        let y = fromTop ? 2 : height - 3
        let xs = [max(width / 10, 1), width / 2, min((width * 9) / 10, width - 2)]
        var red = 0
        var green = 0
        var blue = 0
        var count = 0
        for x in xs {
            guard let pixel = pixelColor(cgImage, x: x, y: y) else { continue }
            red += pixel.r
            green += pixel.g
            blue += pixel.b
            count += 1
        }
        guard count > 0 else { return nil }
        return UIColor(
            red: CGFloat(red / count) / 255,
            green: CGFloat(green / count) / 255,
            blue: CGFloat(blue / count) / 255,
            alpha: 1
        )
    }

    private func pixelColor(_ image: CGImage, x: Int, y: Int) -> (r: Int, g: Int, b: Int)? {
        var pixel = [UInt8](repeating: 0, count: 4)
        let colorSpace = CGColorSpaceCreateDeviceRGB()
        guard let context = CGContext(
            data: &pixel,
            width: 1,
            height: 1,
            bitsPerComponent: 8,
            bytesPerRow: 4,
            space: colorSpace,
            bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
        ) else { return nil }
        guard let cropped = image.cropping(to: CGRect(x: x, y: y, width: 1, height: 1)) else { return nil }
        context.draw(cropped, in: CGRect(x: 0, y: 0, width: 1, height: 1))
        return (Int(pixel[0]), Int(pixel[1]), Int(pixel[2]))
    }

    private func color(from value: Any?) -> UIColor? {
        guard let parts = value as? [String: Any] else { return nil }
        let red = CGFloat((parts["r"] as? NSNumber)?.doubleValue ?? 0) / 255
        let green = CGFloat((parts["g"] as? NSNumber)?.doubleValue ?? 0) / 255
        let blue = CGFloat((parts["b"] as? NSNumber)?.doubleValue ?? 0) / 255
        return UIColor(red: red, green: green, blue: blue, alpha: 1)
    }

    func webView(_ webView: WKWebView, decidePolicyFor navigationAction: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        if isLocalArcadeURL(url) || url.scheme == "about" {
            if isParentsGuideURL(url), !allowFamilyPageNavigation {
                decisionHandler(.cancel)
                presentParentsSheet()
                return
            }
            allowFamilyPageNavigation = false
            decisionHandler(.allow)
            return
        }
        if isExternalURL(url) {
            decisionHandler(.cancel)
            if navigationAction.navigationType == .linkActivated, navigationAction.sourceFrame.isMainFrame {
                presentParentalGate(for: url)
            }
            return
        }
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if isLocalArcadeURL(url) {
                if isParentsGuideURL(url), !allowFamilyPageNavigation {
                    presentParentsSheet()
                } else {
                    allowFamilyPageNavigation = false
                    webView.load(URLRequest(url: url))
                }
            } else if isExternalURL(url), navigationAction.navigationType == .linkActivated, navigationAction.sourceFrame.isMainFrame {
                presentParentalGate(for: url)
            }
        }
        return nil
    }

    private func isLocalArcadeURL(_ url: URL) -> Bool {
        guard url.scheme == "http", let host = url.host, host == "127.0.0.1" else { return false }
        guard let server else { return false }
        return url.port == Int(server.port) || (url.port == nil && server.port == 80)
    }

    private func isExternalURL(_ url: URL) -> Bool {
        guard url.scheme == "https", url.host?.lowercased() == "playkittyarcade.com",
              url.port == nil, url.user == nil, url.password == nil else { return false }
        return ["/", "/index.html", "/about/index.html", "/app/support/index.html",
                "/app/privacy/index.html"].contains(url.path)
    }

    private func presentParentalGate(for url: URL) {
        guard isExternalURL(url) else { return }
        authorizeAdult(action: "open the website", approved: {
            UIApplication.shared.open(url)
        })
    }

    // Each sensitive action receives its own one-time challenge. No persistent
    // unlock or shared pending URL can be accidentally reused by another tap.
    private func authorizeAdult(action: String, approved: @escaping () -> Void) {
        guard !gateInProgress, !(topPresenter() is UIAlertController),
              exportDirectory == nil else { return }
        gateInProgress = true
        let first = Int.random(in: 13...19)
        let second = Int.random(in: 3...8)
        let third = Int.random(in: 12...27)
        let expected = first * second + third
        let alert = UIAlertController(
            title: "Grown-ups only",
            message: "Ask a grown-up to multiply \(first) by \(second), then add \(third), to \(action).",
            preferredStyle: .alert
        )
        alert.addTextField { field in
            field.keyboardType = .numberPad
            field.placeholder = "Answer"
            field.accessibilityLabel = "Grown-up answer"
        }
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { [weak self] _ in
            self?.gateInProgress = false
        })
        alert.addAction(UIAlertAction(title: "Continue", style: .default) { [weak self, weak alert] _ in
            guard let self else { return }
            let answer = Int(alert?.textFields?.first?.text?.trimmingCharacters(in: .whitespacesAndNewlines) ?? "")
            // UIAlertController dismisses automatically. Wait until that modal
            // is gone before presenting a file picker or a retry message.
            self.afterAlertDismisses {
                self.gateInProgress = false
                if answer == expected {
                    approved()
                } else {
                    self.showNotice(title: "Not quite", message: "Please ask a grown-up to try again.")
                }
            }
        })
        topPresenter().present(alert, animated: true)
    }

    private func afterAlertDismisses(attempts: Int = 20, _ work: @escaping () -> Void) {
        guard attempts > 0 else { gateInProgress = false; return }
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.10) { [weak self] in
            guard let self else { return }
            if self.topPresenter() is UIAlertController || self.topPresenter().isBeingDismissed {
                self.afterAlertDismisses(attempts: attempts - 1, work)
            } else {
                work()
            }
        }
    }

    private func showNotice(title: String, message: String) {
        guard !(topPresenter() is UIAlertController) else { return }
        let alert = UIAlertController(title: title, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default))
        topPresenter().present(alert, animated: true)
    }

    private func requestPictureExport(_ payload: [String: Any]) {
        // No URLs, file paths or arbitrary types are accepted from web content.
        guard let encoded = payload["data"] as? String, encoded.utf8.count <= 24 * 1024 * 1024,
              let filename = payload["filename"] as? String, filename.utf8.count <= 100,
              filename.range(of: "^[A-Za-z0-9_-]+[.]png$", options: .regularExpression) != nil else {
            showNotice(title: "Picture not saved", message: "This picture could not be prepared. Please try again.")
            return
        }
        authorizeAdult(action: "save this picture in Files") { [weak self] in
            self?.exportPicture(encoded: encoded, filename: filename)
        }
    }

    private func exportPicture(encoded: String, filename: String) {
        guard exportDirectory == nil else { return }
        guard let data = Data(base64Encoded: encoded),
              let source = CGImageSourceCreateWithData(data as CFData, nil),
              let type = CGImageSourceGetType(source), type as String == UTType.png.identifier,
              let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [String: Any],
              let width = properties[kCGImagePropertyPixelWidth as String] as? Int,
              let height = properties[kCGImagePropertyPixelHeight as String] as? Int,
              width > 0, height > 0, width <= 4096, height <= 4096 else {
            showNotice(title: "Picture not saved", message: "This picture could not be prepared. Please try again.")
            return
        }
        let directory = Self.exportRoot.appendingPathComponent(UUID().uuidString, isDirectory: true)
        let file = directory.appendingPathComponent(filename, isDirectory: false)
        do {
            try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
            try data.write(to: file, options: .atomic)
            exportDirectory = directory
            let picker = UIDocumentPickerViewController(forExporting: [file], asCopy: true)
            picker.delegate = self
            picker.presentationController?.delegate = self
            topPresenter().present(picker, animated: true)
            picker.presentationController?.delegate = self
        } catch {
            try? FileManager.default.removeItem(at: directory)
            showNotice(title: "Picture not saved", message: "Kitty Arcade could not create the picture. Please try again.")
        }
    }

    private func cleanExport() {
        if let directory = exportDirectory {
            try? FileManager.default.removeItem(at: directory)
        }
        exportDirectory = nil
    }

    func documentPicker(_ controller: UIDocumentPickerViewController, didPickDocumentsAt urls: [URL]) {
        cleanExport()
    }

    func documentPickerWasCancelled(_ controller: UIDocumentPickerViewController) {
        cleanExport()
    }

    func presentationControllerDidDismiss(_ presentationController: UIPresentationController) {
        if presentationController.presentedViewController is UIDocumentPickerViewController {
            cleanExport()
        }
    }

    private func configureAudioSession() {
        audioSession.onPauseRequested = { [weak self] in
            self?.setWebAudioSuspended(true)
        }
        audioSession.onResumeRequested = { [weak self] in
            self?.setWebAudioSuspended(false)
        }
        audioSession.configure()
    }

    func handleSceneBackground() {
        audioSession.handleBackground()
    }

    func handleSceneForeground() {
        audioSession.handleForeground()
        refreshPageChrome()
    }

    func handleShortcut(_ shortcut: UIApplicationShortcutItem) -> Bool {
        guard let game = QuickActionsController.game(from: shortcut) else { return false }
        openGame(path: game.path)
        return true
    }

    func openGame(path: String) {
        guard arcadeReady, let server, webView != nil else {
            pendingGamePath = path
            return
        }
        let trimmed = path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        guard let url = URL(string: trimmed, relativeTo: server.origin)?.absoluteURL else { return }
        allowFamilyPageNavigation = true
        webView.load(URLRequest(url: url))
    }

    private func configureHomeBar() {
        homeBar.translatesAutoresizingMaskIntoConstraints = false
        homeBar.backgroundColor = homeChrome
        homeBar.isHidden = true

        var configuration = UIButton.Configuration.plain()
        configuration.title = "Parents"
        configuration.image = UIImage(systemName: "person.2")
        configuration.imagePadding = 6
        configuration.baseForegroundColor = UIColor(red: 0.29, green: 0.22, blue: 0.55, alpha: 1)
        configuration.contentInsets = NSDirectionalEdgeInsets(top: 8, leading: 10, bottom: 8, trailing: 10)
        parentsButton.configuration = configuration
        parentsButton.translatesAutoresizingMaskIntoConstraints = false
        parentsButton.accessibilityLabel = "Parents and settings"
        parentsButton.addTarget(self, action: #selector(parentsButtonTapped), for: .touchUpInside)

        homeBar.addSubview(parentsButton)
        view.addSubview(homeBar)
        let height = homeBar.heightAnchor.constraint(equalToConstant: 0)
        homeBarHeightConstraint = height
        NSLayoutConstraint.activate([
            homeBar.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            homeBar.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            homeBar.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor),
            height,
            parentsButton.trailingAnchor.constraint(equalTo: homeBar.trailingAnchor, constant: -8),
            parentsButton.centerYAnchor.constraint(equalTo: homeBar.centerYAnchor),
            parentsButton.heightAnchor.constraint(greaterThanOrEqualToConstant: 44)
        ])
    }

    @objc private func parentsButtonTapped() {
        HapticsController.playImpact(.light)
        presentParentsSheet()
    }

    private func presentParentsSheet() {
        if presentedViewController is UINavigationController,
           (presentedViewController as? UINavigationController)?.viewControllers.first is ParentsSettingsViewController {
            return
        }
        let settings = ParentsSettingsViewController()
        settings.delegate = self
        let navigation = UINavigationController(rootViewController: settings)
        navigation.modalPresentationStyle = .pageSheet
        navigation.view.backgroundColor = .systemGroupedBackground
        navigation.view.isOpaque = true
        let appearance = UINavigationBarAppearance()
        appearance.configureWithOpaqueBackground()
        appearance.backgroundColor = .systemGroupedBackground
        navigation.navigationBar.standardAppearance = appearance
        navigation.navigationBar.scrollEdgeAppearance = appearance
        navigation.navigationBar.compactAppearance = appearance
        if let sheet = navigation.sheetPresentationController {
            sheet.detents = [.medium(), .large()]
            sheet.prefersGrabberVisible = true
            sheet.preferredCornerRadius = 20
        }
        present(navigation, animated: true)
    }

    private func handleNativeMessage(_ body: Any) {
        guard let payload = body as? [String: Any], let type = payload["type"] as? String else { return }
        switch type {
        case "haptic":
            let kind = payload["kind"] as? String ?? "impact"
            let style = payload["style"] as? String
            HapticsController.play(kind: kind, style: style)
        case "library":
            let recent = payload["recent"] as? [String] ?? []
            let favorites = payload["favorites"] as? [String] ?? []
            QuickActionsController.remember(recent: recent, favorites: favorites)
            logger.debug("Native shortcuts refreshed")
        case "openParents":
            presentParentsSheet()
        case "exportPNG":
            requestPictureExport(payload)
        default:
            break
        }
    }

    private func updateHomeBarVisibility() {
        let showHomeBar = isHomePage(webView?.url)
        homeBar.isHidden = !showHomeBar
        homeBarHeightConstraint?.constant = showHomeBar ? 48 : 0
        homeBar.backgroundColor = view.backgroundColor
        if showHomeBar {
            webViewTopToSafeArea?.isActive = false
            webViewTopToHomeBar?.isActive = true
        } else {
            webViewTopToHomeBar?.isActive = false
            webViewTopToSafeArea?.isActive = true
        }
    }

    private func isHomePage(_ url: URL?) -> Bool {
        guard let url else { return true }
        let path = url.path
        return path.isEmpty || path == "/" || path == "/index.html"
    }

    private func isParentsGuideURL(_ url: URL) -> Bool {
        let path = url.path.lowercased()
        return path == "/parents" || path == "/parents/" || path.hasSuffix("/parents/index.html")
    }

    private func setWebAudioSuspended(_ suspended: Bool) {
        if #available(iOS 15.0, *) {
            webView?.setAllMediaPlaybackSuspended(suspended, completionHandler: nil)
        }
        let flag = suspended ? "true" : "false"
        webView?.evaluateJavaScript("window.__kittyArcadeSetAudioSuspended && window.__kittyArcadeSetAudioSuspended(\(flag))", completionHandler: nil)
    }

    private func topPresenter() -> UIViewController {
        var presenter: UIViewController = self
        while let next = presenter.presentedViewController {
            presenter = next
        }
        return presenter
    }

    func parentsSettingsDidChangeHaptics(_ enabled: Bool) {
        logger.info("Haptics \(enabled ? "enabled" : "disabled", privacy: .public)")
    }

    func parentsSettingsOpenLocalPage(_ path: String) {
        allowFamilyPageNavigation = true
        openGame(path: path)
    }

    func parentsSettingsOpenExternal(_ url: URL) {
        presentParentalGate(for: url)
    }

    private static let bootstrapScript = """
    (function () {
      document.documentElement.classList.add('kitty-arcade-ios');
      var style = document.createElement('style');
      style.textContent = [
        'html.kitty-arcade-ios #install, html.kitty-arcade-ios .install-box, html.kitty-arcade-ios #native-install { display: none !important; }',
        'html, body { overscroll-behavior: none; }',
        'html.kitty-arcade-ios, html.kitty-arcade-ios body { -webkit-touch-callout: none; }',
        'html.kitty-arcade-ios *:not(input):not(textarea):not([contenteditable="true"]) { -webkit-user-select: none; user-select: none; }',
        'html.kitty-arcade-ios input, html.kitty-arcade-ios textarea, html.kitty-arcade-ios [contenteditable="true"] { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }'
      ].join(' ');
      document.documentElement.appendChild(style);

      function parseColor(value) {
        if (!value) return null;
        var text = String(value);
        var match = text.match(/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/);
        if (match) {
          var alpha = match[4] === undefined ? 1 : parseFloat(match[4]);
          if (!(alpha > 0.55)) return null;
          return { r: parseInt(match[1], 10), g: parseInt(match[2], 10), b: parseInt(match[3], 10) };
        }
        var hex = text.match(/#([0-9a-f]{3,8})\\b/i);
        if (!hex) return null;
        var raw = hex[1];
        if (raw.length === 3 || raw.length === 4) {
          raw = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
        }
        if (raw.length >= 6) {
          return {
            r: parseInt(raw.slice(0, 2), 16),
            g: parseInt(raw.slice(2, 4), 16),
            b: parseInt(raw.slice(4, 6), 16)
          };
        }
        return null;
      }

      function firstOpaquePaint(value) {
        if (!value || value === 'none') return null;
        var text = String(value);
        var pattern = /rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)(?:,\\s*([0-9.]+))?\\)/g;
        var match;
        while ((match = pattern.exec(text))) {
          var alpha = match[4] === undefined ? 1 : parseFloat(match[4]);
          if (alpha > 0.55) {
            return { r: parseInt(match[1], 10), g: parseInt(match[2], 10), b: parseInt(match[3], 10) };
          }
        }
        return parseColor(text);
      }

      function paintedBackground(style) {
        return parseColor(style.backgroundColor) || firstOpaquePaint(style.backgroundImage);
      }

      function opaqueBackground(node) {
        var el = node;
        while (el && el.nodeType === 1) {
          var color = paintedBackground(window.getComputedStyle(el));
          if (color) return color;
          el = el.parentElement;
        }
        return paintedBackground(window.getComputedStyle(document.body))
          || paintedBackground(window.getComputedStyle(document.documentElement))
          || { r: 249, g: 248, b: 254 };
      }

      function sample(y) {
        var x = Math.max(1, Math.floor(window.innerWidth / 2));
        var top = Math.max(1, Math.min(window.innerHeight - 2, y));
        return opaqueBackground(document.elementFromPoint(x, top) || document.body);
      }

      window.__kittyArcadeReportChrome = function () {
        try {
          window.webkit.messageHandlers.kittyChrome.postMessage({
            top: sample(2),
            bottom: sample(window.innerHeight - 3)
          });
        } catch (e) {}
      };

      function send(level, args) {
        try {
          var text = Array.prototype.map.call(args, function (value) { return String(value); }).join(' ');
          window.webkit.messageHandlers.kittyLog.postMessage({ level: level, text: text });
        } catch (e) {}
      }
      ['error', 'warn'].forEach(function (level) {
        var original = console[level];
        console[level] = function () {
          send(level, arguments);
          if (original) { original.apply(console, arguments); }
        };
      });
      window.addEventListener('error', function (event) {
        send('error', [event.message || 'Script error', event.filename || '', event.lineno || '']);
      });
      window.addEventListener('unhandledrejection', function (event) {
        send('error', [event.reason]);
      });
      window.addEventListener('load', window.__kittyArcadeReportChrome);
      window.addEventListener('resize', window.__kittyArcadeReportChrome);
      document.addEventListener('visibilitychange', window.__kittyArcadeReportChrome);
      var scheduled = false;
      var observer = new MutationObserver(function () {
        if (scheduled) return;
        scheduled = true;
        window.requestAnimationFrame(function () {
          scheduled = false;
          window.__kittyArcadeReportChrome();
        });
      });
      function watchBody() {
        if (!document.body) return;
        observer.observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
        window.__kittyArcadeReportChrome();
      }
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
      if (document.body) {
        watchBody();
      } else {
        document.addEventListener('DOMContentLoaded', watchBody);
      }
      window.__kittyArcadeReportChrome();
    })();
    """
}
