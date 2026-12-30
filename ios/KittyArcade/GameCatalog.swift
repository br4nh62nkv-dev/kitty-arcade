import Foundation

struct ArcadeGame: Equatable {
    let id: String
    let name: String
    let path: String
}

enum GameCatalog {
    static let defaults: [ArcadeGame] = [
        ArcadeGame(id: "racing", name: "Kitty Racing", path: "kitty-racing/index.html"),
        ArcadeGame(id: "feed", name: "Feed the Kitty", path: "kitty-feed/index.html"),
        ArcadeGame(id: "dash", name: "Kitty Dash", path: "kitty-dash/index.html")
    ]

    static let all: [ArcadeGame] = [
        ArcadeGame(id: "rescue", name: "Kitty Rescue", path: "kitty-rescue/index.html"),
        ArcadeGame(id: "bakery", name: "Kitty Bakery", path: "kitty-bakery/index.html"),
        ArcadeGame(id: "balloons", name: "Kitty Balloon Pop", path: "kitty-balloon-pop/index.html"),
        ArcadeGame(id: "carwash", name: "Kitty Car Wash", path: "kitty-car-wash/index.html"),
        ArcadeGame(id: "color", name: "Color Kitty", path: "color-kitty/index.html"),
        ArcadeGame(id: "builder", name: "Kitty Builder", path: "kitty-builder-isometric/index.html"),
        ArcadeGame(id: "racing", name: "Kitty Racing", path: "kitty-racing/index.html"),
        ArcadeGame(id: "maze", name: "Kitty Maze", path: "kitty-maze/index.html"),
        ArcadeGame(id: "catch", name: "Kitty Fish Catch", path: "kitty-catch/index.html"),
        ArcadeGame(id: "dash", name: "Kitty Dash", path: "kitty-dash/index.html"),
        ArcadeGame(id: "tower", name: "Kitty Tower", path: "kitty-tower/index.html"),
        ArcadeGame(id: "claw", name: "Kitty Claw", path: "kitty-claw/index.html"),
        ArcadeGame(id: "memory", name: "Kitty Memory", path: "kitty-memory/index.html"),
        ArcadeGame(id: "dressup", name: "Kitty Dress-Up", path: "kitty-dressup/index.html"),
        ArcadeGame(id: "feed", name: "Feed the Kitty", path: "kitty-feed/index.html"),
        ArcadeGame(id: "wheres", name: "Where's Kitty?", path: "wheres-kitty/index.html"),
        ArcadeGame(id: "jetpack", name: "Jetpack Kitty", path: "jetpack-kitty/index.html"),
        ArcadeGame(id: "yarn", name: "Yarn Breaker", path: "classic-yarn/index.html"),
        ArcadeGame(id: "pong", name: "Paw Pong", path: "classic-pong/index.html"),
        ArcadeGame(id: "blocks", name: "Kitty Blocks", path: "classic-blocks/index.html"),
        ArcadeGame(id: "invaders", name: "Kitty Invaders", path: "classic-invaders/index.html"),
        ArcadeGame(id: "mazecat", name: "Maze Cat", path: "classic-maze/index.html"),
        ArcadeGame(id: "parade", name: "Kitten Parade", path: "classic-parade/index.html")
    ]

    static func game(id: String) -> ArcadeGame? {
        all.first { $0.id == id }
    }

    static func game(path: String) -> ArcadeGame? {
        let trimmed = path.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return all.first { $0.path == trimmed || trimmed.hasSuffix($0.path) }
    }
}
