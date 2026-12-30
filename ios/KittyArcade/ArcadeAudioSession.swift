import AVFoundation
import Foundation

final class ArcadeAudioSession {
    var onPauseRequested: (() -> Void)?
    var onResumeRequested: (() -> Void)?

    private var interrupted = false
    private var observing = false

    func configure() {
        let session = AVAudioSession.sharedInstance()
        do {
            try session.setCategory(.ambient, mode: .default, options: [.mixWithOthers])
            try session.setActive(true)
        } catch {
            // Playback still works with the default session if configuration fails.
        }
        startObserving()
    }

    func handleBackground() {
        onPauseRequested?()
        try? AVAudioSession.sharedInstance().setActive(false, options: [.notifyOthersOnDeactivation])
    }

    func handleForeground() {
        configure()
        if !interrupted {
            onResumeRequested?()
        }
    }

    private func startObserving() {
        guard !observing else { return }
        observing = true
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(handleInterruption(_:)),
            name: AVAudioSession.interruptionNotification,
            object: AVAudioSession.sharedInstance()
        )
    }

    @objc private func handleInterruption(_ notification: Notification) {
        guard let info = notification.userInfo,
              let rawType = info[AVAudioSessionInterruptionTypeKey] as? UInt,
              let type = AVAudioSession.InterruptionType(rawValue: rawType) else {
            return
        }

        switch type {
        case .began:
            interrupted = true
            onPauseRequested?()
        case .ended:
            interrupted = false
            let rawOptions = info[AVAudioSessionInterruptionOptionKey] as? UInt ?? 0
            let options = AVAudioSession.InterruptionOptions(rawValue: rawOptions)
            configure()
            if options.contains(.shouldResume) {
                onResumeRequested?()
            }
        @unknown default:
            break
        }
    }
}
