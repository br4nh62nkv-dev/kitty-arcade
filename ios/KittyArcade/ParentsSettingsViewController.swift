import UIKit

protocol ParentsSettingsDelegate: AnyObject {
    func parentsSettingsDidChangeHaptics(_ enabled: Bool)
    func parentsSettingsOpenLocalPage(_ path: String)
    func parentsSettingsOpenExternal(_ url: URL)
}

final class ParentsSettingsViewController: UITableViewController {
    weak var delegate: ParentsSettingsDelegate?

    private enum Section: Int, CaseIterable {
        case play
        case app
        case grownUps
    }

    private enum PlayRow: Int, CaseIterable {
        case haptics
    }

    private enum AppRow: Int, CaseIterable {
        case version
        case offline
    }

    private enum GrownUpRow: Int, CaseIterable {
        case about
        case privacy
        case guide
        case support
        case website
    }

    init() {
        super.init(style: .insetGrouped)
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        title = "Parents"
        navigationItem.rightBarButtonItem = UIBarButtonItem(
            barButtonSystemItem: .done,
            target: self,
            action: #selector(close)
        )
        tableView.register(UITableViewCell.self, forCellReuseIdentifier: "cell")
        tableView.register(SwitchCell.self, forCellReuseIdentifier: "switch")
        view.tintColor = UIColor(red: 0.475, green: 0.314, blue: 0.890, alpha: 1)
        view.backgroundColor = .systemGroupedBackground
        tableView.backgroundColor = .systemGroupedBackground
        tableView.isOpaque = true
    }

    @objc private func close() {
        dismiss(animated: true)
    }

    override func numberOfSections(in tableView: UITableView) -> Int {
        Section.allCases.count
    }

    override func tableView(_ tableView: UITableView, numberOfRowsInSection section: Int) -> Int {
        switch Section(rawValue: section) {
        case .play: return PlayRow.allCases.count
        case .app: return AppRow.allCases.count
        case .grownUps: return GrownUpRow.allCases.count
        case .none: return 0
        }
    }

    override func tableView(_ tableView: UITableView, titleForHeaderInSection section: Int) -> String? {
        switch Section(rawValue: section) {
        case .play: return "Play"
        case .app: return "This app"
        case .grownUps: return "For grown-ups"
        case .none: return nil
        }
    }

    override func tableView(_ tableView: UITableView, titleForFooterInSection section: Int) -> String? {
        switch Section(rawValue: section) {
        case .play:
            return "Haptics give a light tap on game cards, favorites, sound, and tabs. Turn them off if you prefer quieter play."
        case .app:
            return "Every game is included on this device and can be played offline. Progress stays here."
        case .grownUps:
            return "About, Privacy, and App support stay in the app. Opening the online contact form or website requires a grown-up check."
        case .none:
            return nil
        }
    }

    override func tableView(_ tableView: UITableView, cellForRowAt indexPath: IndexPath) -> UITableViewCell {
        switch Section(rawValue: indexPath.section) {
        case .play:
            let cell = tableView.dequeueReusableCell(withIdentifier: "switch", for: indexPath) as! SwitchCell
            cell.configure(title: "Haptics", symbol: "iphone.radiowaves.left.and.right", isOn: HapticsController.isEnabled) { [weak self] isOn in
                HapticsController.isEnabled = isOn
                if isOn { HapticsController.playSelection() }
                self?.delegate?.parentsSettingsDidChangeHaptics(isOn)
            }
            return cell
        case .app:
            let cell = tableView.dequeueReusableCell(withIdentifier: "cell", for: indexPath)
            var content = cell.defaultContentConfiguration()
            if AppRow(rawValue: indexPath.row) == .version {
                content.text = "Version"
                content.secondaryText = appVersionText()
                content.image = UIImage(systemName: "info.circle")
            } else {
                content.text = "Offline play"
                content.secondaryText = "All games are on this device"
                content.image = UIImage(systemName: "internaldrive")
            }
            cell.contentConfiguration = content
            cell.selectionStyle = .none
            cell.accessoryType = .none
            return cell
        case .grownUps:
            let cell = tableView.dequeueReusableCell(withIdentifier: "cell", for: indexPath)
            var content = cell.defaultContentConfiguration()
            switch GrownUpRow(rawValue: indexPath.row) {
            case .about:
                content.text = "About"
                content.image = UIImage(systemName: "book")
            case .privacy:
                content.text = "Privacy"
                content.image = UIImage(systemName: "hand.raised")
            case .guide:
                content.text = "Parent guide"
                content.image = UIImage(systemName: "person.2")
            case .support:
                content.text = "App support"
                content.image = UIImage(systemName: "questionmark.circle")
            case .website:
                content.text = "Kitty Arcade website"
                content.secondaryText = "Grown-ups only"
                content.image = UIImage(systemName: "safari")
            case .none:
                break
            }
            cell.contentConfiguration = content
            cell.accessoryType = .disclosureIndicator
            cell.selectionStyle = .default
            return cell
        case .none:
            return tableView.dequeueReusableCell(withIdentifier: "cell", for: indexPath)
        }
    }

    override func tableView(_ tableView: UITableView, didSelectRowAt indexPath: IndexPath) {
        tableView.deselectRow(at: indexPath, animated: true)
        guard Section(rawValue: indexPath.section) == .grownUps else { return }
        HapticsController.playSelection()
        switch GrownUpRow(rawValue: indexPath.row) {
        case .about:
            dismiss(animated: true) { [weak delegate = self.delegate] in
                delegate?.parentsSettingsOpenLocalPage("about/index.html")
            }
        case .privacy:
            dismiss(animated: true) { [weak delegate = self.delegate] in
                delegate?.parentsSettingsOpenLocalPage("app/privacy/index.html")
            }
        case .guide:
            dismiss(animated: true) { [weak delegate = self.delegate] in
                delegate?.parentsSettingsOpenLocalPage("parents/index.html")
            }
        case .support:
            dismiss(animated: true) { [weak delegate = self.delegate] in
                delegate?.parentsSettingsOpenLocalPage("app/support/index.html")
            }
        case .website:
            if let url = URL(string: "https://playkittyarcade.com/") {
                delegate?.parentsSettingsOpenExternal(url)
            }
        case .none:
            break
        }
    }

    private func appVersionText() -> String {
        let version = Bundle.main.object(forInfoDictionaryKey: "CFBundleShortVersionString") as? String ?? "1.0"
        let build = Bundle.main.object(forInfoDictionaryKey: "CFBundleVersion") as? String ?? "1"
        return "\(version) (\(build))"
    }
}

private final class SwitchCell: UITableViewCell {
    private let toggle = UISwitch()
    private var onChange: ((Bool) -> Void)?

    override init(style: UITableViewCell.CellStyle, reuseIdentifier: String?) {
        super.init(style: style, reuseIdentifier: reuseIdentifier)
        selectionStyle = .none
        toggle.addTarget(self, action: #selector(changed), for: .valueChanged)
        accessoryView = toggle
    }

    required init?(coder: NSCoder) {
        fatalError("init(coder:) has not been implemented")
    }

    func configure(title: String, symbol: String, isOn: Bool, onChange: @escaping (Bool) -> Void) {
        var content = defaultContentConfiguration()
        content.text = title
        content.image = UIImage(systemName: symbol)
        contentConfiguration = content
        toggle.isOn = isOn
        toggle.accessibilityLabel = title
        self.onChange = onChange
    }

    @objc private func changed() {
        onChange?(toggle.isOn)
    }
}
