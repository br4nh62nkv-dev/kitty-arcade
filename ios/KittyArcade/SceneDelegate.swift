import UIKit

final class SceneDelegate: UIResponder, UIWindowSceneDelegate {
    var window: UIWindow?
    private var arcadeViewController: ArcadeViewController?

    func scene(_ scene: UIScene, willConnectTo session: UISceneSession, options connectionOptions: UIScene.ConnectionOptions) {
        guard let windowScene = scene as? UIWindowScene else { return }
        let arcade = ArcadeViewController()
        arcadeViewController = arcade
        let window = UIWindow(windowScene: windowScene)
        window.rootViewController = arcade
        window.makeKeyAndVisible()
        self.window = window

        if let shortcut = connectionOptions.shortcutItem {
            _ = arcade.handleShortcut(shortcut)
        }
    }

    func windowScene(_ windowScene: UIWindowScene, performActionFor shortcutItem: UIApplicationShortcutItem, completionHandler: @escaping (Bool) -> Void) {
        completionHandler(arcadeViewController?.handleShortcut(shortcutItem) ?? false)
    }

    func sceneDidEnterBackground(_ scene: UIScene) {
        arcadeViewController?.handleSceneBackground()
    }

    func sceneWillEnterForeground(_ scene: UIScene) {
        arcadeViewController?.handleSceneForeground()
    }
}
