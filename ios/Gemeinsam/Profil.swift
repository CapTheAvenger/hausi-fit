import Foundation

/// Was Apple dieser Installation erlaubt hat. Steht im Profil, das Xcode oder Sideloadly mit in die App legt.
enum Profil {
    private static let inhalt: [String: Any] = {
        guard let u = Bundle.main.url(forResource: "embedded", withExtension: "mobileprovision"), let d = try? Data(contentsOf: u),
              let a = d.range(of: Data("<?xml".utf8)), let b = d.range(of: Data("</plist>".utf8)),
              let p = try? PropertyListSerialization.propertyList(from: d[a.lowerBound..<b.upperBound], format: nil) as? [String: Any] else { return [:] }
        return p
    }()
    /// Mit kostenlosem Apple-Konto gilt eine Installation 7 Tage.
    static var ablauf: Date? { inhalt["ExpirationDate"] as? Date }
    /// Gemeinsamer Speicher von App und Widget. Sideloadly kann den Namen ändern, deshalb zählt das Profil.
    static let gruppe: String? = {
        let fest = "group.io.github.captheavenger.hausifit"
        let g = ((inhalt["Entitlements"] as? [String: Any])?["com.apple.security.application-groups"] as? [String] ?? []).sorted()
        return ([fest] + g.filter { $0.contains("hausifit") } + g).first { FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: $0) != nil }
    }()
}
