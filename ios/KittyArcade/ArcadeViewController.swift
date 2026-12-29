import UIKit
import WebKit
import os.log

final class ArcadeViewController: UIViewController, WKNavigationDelegate, WKUIDelegate, WKScriptMessageHandler {
    private let logger = Logger(subsystem: "com.playkittyarcade.app", category: "web")
    private var webView: WKWebView!
    private var server: LocalWebServer?
    private var pendingExternalURL: URL?
    private let statusLabel = UILabel()

    override var preferredStatusBarStyle: UIStatusBarStyle { .darkContent }
    override var prefersHomeIndicatorAutoHidden: Bool { true }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 121 / 255, green: 80 / 255, blue: 227 / 255, alpha: 1)
        configureStatusLabel()
        startArcade()
    }

    override func viewDidAppear(_ animated: Bool) {
        super.viewDidAppear(animated)
        setNeedsStatusBarAppearanceUpdate()
        applySafeAreaInsets()
    }

    override func viewSafeAreaInsetsDidChange() {
        super.viewSafeAreaInsetsDidChange()
        applySafeAreaInsets()
    }

    override func viewDidLayoutSubviews() {
        super.viewDidLayoutSubviews()
        applySafeAreaInsets()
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
        applySafeAreaInsets()
    }

    private func configureWebView() {
        let userContent = WKUserContentController()
        userContent.add(self, name: "kittyLog")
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
        webView.backgroundColor = UIColor(red: 249 / 255, green: 248 / 255, blue: 254 / 255, alpha: 1)
        webView.isOpaque = false
        #if DEBUG
        if #available(iOS 16.4, *) {
            webView.isInspectable = true
        }
        #endif

        view.addSubview(webView)
        NSLayoutConstraint.activate([
            webView.topAnchor.constraint(equalTo: view.topAnchor),
            webView.bottomAnchor.constraint(equalTo: view.bottomAnchor),
            webView.leadingAnchor.constraint(equalTo: view.leadingAnchor),
            webView.trailingAnchor.constraint(equalTo: view.trailingAnchor)
        ])
        self.webView = webView
        applySafeAreaInsets()
    }

    private func applySafeAreaInsets() {
        guard let webView else { return }
        let insets = view.safeAreaInsets
        let script = """
        (function () {
          var root = document.documentElement;
          root.style.setProperty('--ios-safe-top', '\(insets.top)px');
          root.style.setProperty('--ios-safe-bottom', '\(insets.bottom)px');
          root.style.setProperty('--ios-safe-left', '\(insets.left)px');
          root.style.setProperty('--ios-safe-right', '\(insets.right)px');
          var probe = document.getElementById('kitty-safe-probe');
          if (!probe) {
            probe = document.createElement('div');
            probe.id = 'kitty-safe-probe';
            probe.style.cssText = 'position:absolute;visibility:hidden;padding-top:env(safe-area-inset-top);';
            root.appendChild(probe);
          }
          var envTop = parseFloat(window.getComputedStyle(probe).paddingTop) || 0;
          root.classList.toggle('kitty-arcade-ios-fallback-safe', envTop < 1 && \(insets.top) > 0);
        })();
        """
        webView.evaluateJavaScript(script, completionHandler: nil)
    }

    func userContentController(_ userContentController: WKUserContentController, didReceive message: WKScriptMessage) {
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
      style.textContent = 'html.kitty-arcade-ios #install, html.kitty-arcade-ios .install-box, html.kitty-arcade-ios #native-install { display: none !important; } html, body { overscroll-behavior: none; } html.kitty-arcade-ios:not(.kitty-arcade-ios-fallback-safe) .site-header { padding-top: max(env(safe-area-inset-top), var(--ios-safe-top, 0px)); } html.kitty-arcade-ios:not(.kitty-arcade-ios-fallback-safe) footer { padding-bottom: max(env(safe-area-inset-bottom), var(--ios-safe-bottom, 0px)); } html.kitty-arcade-ios-fallback-safe body { padding-top: var(--ios-safe-top, 0px); padding-bottom: var(--ios-safe-bottom, 0px); padding-left: var(--ios-safe-left, 0px); padding-right: var(--ios-safe-right, 0px); }';
      document.documentElement.appendChild(style);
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
    })();
    """
}
