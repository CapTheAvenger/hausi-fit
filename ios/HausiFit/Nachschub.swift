import CryptoKit
import Foundation

/// Holt neue Stände der Seiten von der Live-Adresse, damit nicht jede Änderung eine neue Installation braucht.
/// Übernommen wird ein Stand nur komplett und nur, wenn jede Prüfsumme stimmt. Ohne Internet gilt der vorhandene.
enum Nachschub {
    struct Verzeichnis: Codable { var nr: Int, bruecke: Int, dateien: [String: String] }
    static let bruecke = 1
    private static var quelle: URL {
        #if DEBUG
        if let q = ProcessInfo.processInfo.environment["STANDQUELLE"], let u = URL(string: q) { return u }
        #endif
        return URL(string: "https://captheavenger.github.io/hausi-fit/")!
    }
    private static let fest = Bundle.main.resourceURL!.appendingPathComponent("www", isDirectory: true).standardizedFileURL
    private static let lager = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask)[0].appendingPathComponent("www", isDirectory: true).standardizedFileURL
    private static var laeuft = false, zuletzt = Date.distantPast

    private static func lesen(_ o: URL) -> Verzeichnis? {
        (try? Data(contentsOf: o.appendingPathComponent("stand.json"))).flatMap { try? JSONDecoder().decode(Verzeichnis.self, from: $0) }
    }
    private static func bester() -> URL {
        let f = lesen(fest)?.nr ?? 0
        let da = (try? FileManager.default.contentsOfDirectory(at: lager, includingPropertiesForKeys: nil)) ?? []
        let b = da.compactMap { o in lesen(o).map { (o.standardizedFileURL, $0) } }.filter { $0.1.bruecke == bruecke && $0.1.nr > f }.max { $0.1.nr < $1.1.nr }
        for o in da where o.standardizedFileURL != b?.0 { try? FileManager.default.removeItem(at: o) }
        return b?.0 ?? fest
    }
    private(set) static var wurzel = bester()
    /// true, wenn jetzt ein neuerer Stand verwendet wird
    static func wechseln() -> Bool { guard !laeuft else { return false }; let n = bester(); guard n != wurzel else { return false }; wurzel = n; return true }

    static func pruefen() {
        guard !laeuft, Date.now.timeIntervalSince(zuletzt) > 900 else { return }
        laeuft = true; zuletzt = .now
        let jetzt = wurzel, hab = lesen(wurzel)
        Task.detached(priority: .utility) {
            try? await laden(jetzt, hab)
            await MainActor.run { laeuft = false }
        }
    }
    private static func holen(_ pfad: String) async throws -> Data {
        let (d, a) = try await URLSession.shared.data(for: URLRequest(url: quelle.appendingPathComponent(pfad), cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 30))
        if let h = a as? HTTPURLResponse, h.statusCode != 200 { throw URLError(.badServerResponse) }
        return d
    }
    private static func summe(_ d: Data) -> String { SHA256.hash(data: d).map { String(format: "%02x", $0) }.joined() }
    private static func laden(_ jetzt: URL, _ hab: Verzeichnis?) async throws {
        let roh = try await holen("stand.json"), v = try JSONDecoder().decode(Verzeichnis.self, from: roh), m = FileManager.default
        guard v.bruecke == bruecke, v.nr > (hab?.nr ?? 0), v.dateien["index.html"] != nil, v.dateien["zentrale/index.html"] != nil,
              v.dateien.keys.allSatisfy({ $0.range(of: "^[A-Za-z0-9_-]+(/[A-Za-z0-9_-]+)*\\.[A-Za-z0-9]+$", options: .regularExpression) != nil }) else { return }
        let bau = m.temporaryDirectory.appendingPathComponent(UUID().uuidString, isDirectory: true)
        defer { try? m.removeItem(at: bau) }
        for (pfad, soll) in v.dateien {
            let alt = hab?.dateien[pfad] == soll ? try? Data(contentsOf: jetzt.appendingPathComponent(pfad)) : nil
            let d: Data
            if let alt { d = alt } else { d = try await holen(pfad) }
            guard summe(d) == soll else { return }   // Seite wird gerade ausgeliefert, später noch einmal
            let ziel = bau.appendingPathComponent(pfad)
            try m.createDirectory(at: ziel.deletingLastPathComponent(), withIntermediateDirectories: true)
            try d.write(to: ziel)
        }
        try roh.write(to: bau.appendingPathComponent("stand.json"))
        try m.createDirectory(at: lager, withIntermediateDirectories: true)
        let ziel = lager.appendingPathComponent("\(v.nr)", isDirectory: true)
        try? m.removeItem(at: ziel)
        try m.moveItem(at: bau, to: ziel)
    }
}
