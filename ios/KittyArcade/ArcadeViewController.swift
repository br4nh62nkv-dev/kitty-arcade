import UIKit
import WebKit
import os.log

final class ArcadeViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private let logger = Logger(subsystem: "com.playkittyarcade.app", category: "web")
    private var webView: WKWebView!
    private var server: LocalWebServer?
    private var pendingExternalURL: URL?
    private let statusLabel = UILabel()
    private var statusBarStyle: UIStatusBarStyle = .darkContent
    private var chromeRefreshScheduled = false
    private let homeChrome = UIColor(red: 249 / 255, green: 248 / 255, blue: 254 / 255, alpha: 1)

    override var preferredStatusBarStyle: UIStatusBarStyle { statusBarStyle }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = homeChrome
        configureStatusLabel()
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
        statusLabel.textColor = .white
        statusLabel.font = .preferredFont(forTextStyle: .headline)
        statusLabel.textAlignment = .center
        statusLabel.numberOfLines = 0
        statusLabel.text = "Kitty Arcade"
        view.addSubview(statusLabel)
        NSLayoutConstraint.activate([
            statusLabel.leadingAnchor.constraint(equalTo: view.layoutMarginsGuide.leadingAnchor),
            statusLabel.trailingAnchor.constraint(equalTo: view.layoutMarginsGuide.trailingAnchor),
            statusLabel.centerYAnchor.constraint(equalTo: view.centerYAnchor)
        ])
    }

    private func startArcade() {
        guard let webRoot = Bundle.main.url(forResource: "Web", withExtension: nil) else {
            statusLabel.text = "Kitty Arcade could not find its game files."
            logger.error("Missing bundled Web folder")
            return
        }

        let server = LocalWebServer(webRoot: webRoot)
        do {
            try server.start()
        } catch {
            statusLabel.text = "Kitty Arcade could not start offline play."
            logger.error("Local server failed: \(String(describing: error), privacy: .public)")
            return
        }
        self.server = server
        configureWebView()
        statusLabel.isHidden = true
        webView.load(URLRequest(url: server.origin))
        logger.info("Loading Kitty Arcade from \(server.origin.absoluteString, privacy: .public)")
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        refreshPageChrome()
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.2) { [weak self] in
            self?.refreshPageChrome()
        }
    }

    private func configureWebView() {
        let userContent = WKUserContentController()
        userContent.add(self, name: "kittyLog")
        userContent.add(self, name: "kittyChrome")
        userContent.addUserScript(WKUserScript(source: Self.bootstrapScript, injectionTime: .atDocumentStart, forMainFrameOnly: false))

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
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.safeAreaLayoutGuide.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.safeAreaLayoutGuide.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.safeAreaLayoutGuide.trailingAnchor)
        ])
        self.webView = webView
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
        if message.name == "kittyChrome" {
            applyChrome(from: message.body)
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
            decisionHandler(.allow)
            return
        }
        if isExternalURL(url) {
            decisionHandler(.cancel)
            presentParentalGate(for: url)
            return
        }
        decisionHandler(.cancel)
    }

    func webView(_ webView: WKWebView, createWebViewWith configuration: WKWebViewConfiguration, for navigationAction: WKNavigationAction, windowFeatures: WKWindowFeatures) -> WKWebView? {
        if let url = navigationAction.request.url {
            if isLocalArcadeURL(url) {
                webView.load(URLRequest(url: url))
            } else if isExternalURL(url) {
                presentParentalGate(for: url)
            }
        }
        return nil
    }

    private func isLocalArcadeURL(_ url: URL) -> Bool {
        guard let host = url.host, host == "127.0.0.1" || host == "localhost" else { return false }
        guard let server else { return false }
        return url.port == Int(server.port) || (url.port == nil && server.port == 80)
    }

    private func isExternalURL(_ url: URL) -> Bool {
        guard let scheme = url.scheme?.lowercased() else { return false }
        return scheme == "http" || scheme == "https" || scheme == "mailto" || scheme == "tel"
    }

    private func presentParentalGate(for url: URL) {
        pendingExternalURL = url
        let first = Int.random(in: 6...12)
        let second = Int.random(in: 6...12)
        let alert = UIAlertController(
            title: "Grown-ups only",
            message: "Ask a grown-up to answer \(first) + \(second) to open this link.",
            preferredStyle: .alert
        )
        alert.addTextField { field in
            field.keyboardType = .numberPad
            field.placeholder = "Answer"
        }
        alert.addAction(UIAlertAction(title: "Cancel", style: .cancel) { [weak self] _ in
            self?.pendingExternalURL = nil
        })
        alert.addAction(UIAlertAction(title: "Continue", style: .default) { [weak self] _ in
            guard let self else { return }
            let answer = Int(alert.textFields?.first?.text ?? "")
            if answer == first + second, let pending = self.pendingExternalURL {
                UIApplication.shared.open(pending)
            }
            self.pendingExternalURL = nil
        })
        present(alert, animated: true)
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
