import UIKit

enum HapticsController {
    static let defaultsKey = "kittyArcadeHapticsEnabled"

    static var isEnabled: Bool {
        get {
            if UserDefaults.standard.object(forKey: defaultsKey) == nil {
                return true
            }
            return UserDefaults.standard.bool(forKey: defaultsKey)
        }
        set {
            UserDefaults.standard.set(newValue, forKey: defaultsKey)
        }
    }

    static func playImpact(_ style: UIImpactFeedbackGenerator.FeedbackStyle = .light) {
        guard isEnabled else { return }
        let generator = UIImpactFeedbackGenerator(style: style)
        generator.prepare()
        generator.impactOccurred()
    }

    static func playSelection() {
        guard isEnabled else { return }
        let generator = UISelectionFeedbackGenerator()
        generator.prepare()
        generator.selectionChanged()
    }

    static func playNotification(_ type: UINotificationFeedbackGenerator.FeedbackType) {
        guard isEnabled else { return }
        let generator = UINotificationFeedbackGenerator()
        generator.prepare()
        generator.notificationOccurred(type)
    }

    static func play(kind: String, style: String?) {
        switch kind {
        case "selection":
            playSelection()
        case "notification":
            switch style {
            case "warning":
                playNotification(.warning)
            case "error":
                playNotification(.error)
            default:
                playNotification(.success)
            }
        default:
            switch style {
            case "medium":
                playImpact(.medium)
            case "heavy":
                playImpact(.heavy)
            case "soft":
                playImpact(.soft)
            case "rigid":
                playImpact(.rigid)
            default:
                playImpact(.light)
            }
        }
    }
}
