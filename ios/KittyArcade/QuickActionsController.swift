import UIKit

enum QuickActionsController {
    static let shortcutType = "com.playkittyarcade.app.game"
    private static let recentKey = "kittyArcadeQuickActionRecent"
    private static let favoriteKey = "kittyArcadeQuickActionFavorites"
    private static let maxItems = 4

    static func installDefaultsIfNeeded() {
        if UIApplication.shared.shortcutItems?.isEmpty ?? true {
            refreshShortcutItems()
        }
    }

    static func remember(recent: [String], favorites: [String]) {
        UserDefaults.standard.set(recent, forKey: recentKey)
        UserDefaults.standard.set(favorites, forKey: favoriteKey)
        refreshShortcutItems()
    }

    static func refreshShortcutItems() {
        let games = preferredGames()
        UIApplication.shared.shortcutItems = games.map { game in
            UIApplicationShortcutItem(
                type: shortcutType,
                localizedTitle: game.name,
                localizedSubtitle: "Open this game",
                icon: UIApplicationShortcutIcon(systemImageName: symbolName(for: game.id)),
                userInfo: [
                    "gameId": game.id as NSString,
                    "path": game.path as NSString
                ]
            )
        }
    }

    static func game(from shortcut: UIApplicationShortcutItem) -> ArcadeGame? {
        if shortcut.type != shortcutType { return nil }
        if let id = shortcut.userInfo?["gameId"] as? String, let game = GameCatalog.game(id: id) {
            return game
        }
        if let path = shortcut.userInfo?["path"] as? String {
            return GameCatalog.game(path: path)
        }
        return GameCatalog.all.first { $0.name == shortcut.localizedTitle }
    }

    private static func preferredGames() -> [ArcadeGame] {
        let recent = UserDefaults.standard.stringArray(forKey: recentKey) ?? []
        let favorites = UserDefaults.standard.stringArray(forKey: favoriteKey) ?? []
        var ordered: [ArcadeGame] = []
        var seen = Set<String>()

        func append(_ ids: [String]) {
            for id in ids {
                guard seen.insert(id).inserted, let game = GameCatalog.game(id: id) else { continue }
                ordered.append(game)
                if ordered.count == maxItems { return }
            }
        }

        append(recent)
        if ordered.count < maxItems { append(favorites) }
        if ordered.count < maxItems { append(GameCatalog.defaults.map(\.id)) }
        if ordered.isEmpty { return GameCatalog.defaults }
        return Array(ordered.prefix(maxItems))
    }

    private static func symbolName(for id: String) -> String {
        switch id {
        case "racing": return "flag.checkered"
        case "feed": return "fork.knife"
        case "dash": return "hare"
        case "builder": return "hammer"
        case "memory": return "square.grid.2x2"
        case "maze", "mazecat": return "map"
        default: return "pawprint"
        }
    }
}
