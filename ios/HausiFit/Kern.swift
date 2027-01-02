import SwiftUI
import WebKit
import ActivityKit

/// Verbindet die beiden Seiten mit dem iPhone: Navigation, Apple Health, Erinnerungen, Pausentimer, Käufe.
@MainActor final class Kern: NSObject, ObservableObject {
    static let shared = Kern()
    struct Datei: Identifiable { let id = UUID(); let url: URL }

    @Published var bereich = "heute"
    @Published var leisteAn = true
    @Published var geladen = false
    @Published var optionen = false
    @Published var teilen: Datei?
    @Published var stand = Stand.lesen()
    @Published var healthText = ""
    @Published var ohneHealth = false

    lazy var zentrale: WKWebView = { let w = Kern.seite("zentrale/index.html"); verbinden(w); return w }()
    lazy var app: WKWebView = { let w = Kern.seite("index.html"); verbinden(w); return w }()
    var inZentrale: Bool { bereich == "heute" || bereich == "planen" }

    private var fertig: Set<ObjectIdentifier> = []
    private var warten: [ObjectIdentifier: [String]] = [:]
    private var leisteJe: [ObjectIdentifier: Bool] = [:]
    private var angemeldet = false
    private let tipp = UISelectionFeedbackGenerator(), gut = UINotificationFeedbackGenerator()

    private func verbinden(_ w: WKWebView) {
        w.configuration.userContentController.add(self, name: "hausi")
        w.navigationDelegate = self; w.uiDelegate = self
    }

    // MARK: Navigation
    func geh(_ b: String, _ u: String = "") {
        let ziel = ["heute", "planen", "training", "essen", "ich", "eintragen", "anpassen", "anmelden"].contains(b) ? b : "heute"
        switch ziel {
        case "eintragen", "anpassen": if !inZentrale { bereich = "heute" }
        case "anmelden": bereich = "ich"
        default: bereich = ziel
        }
        let w = inZentrale ? zentrale : app
        js(w, "window.zeige&&zeige(\(text(ziel)),\(text(u)))")
        leisteAn = leisteJe[ObjectIdentifier(w)] ?? true
    }

    /// Der Kurzbefehl öffnet hausifit://health/#health=… und bringt seine Werte so direkt in die App.
    func oeffnen(_ u: URL) {
        guard let r = u.absoluteString.range(of: "#health=") else { return geh("heute") }
        geh("heute")
        js(zentrale, "location.hash=\(text("#health=" + u.absoluteString[r.upperBound...]))")
    }
    /// Neuer Stand der Seiten ist geladen: nach längerer Pause gleich verwenden, sonst beim nächsten Start.
    private var weg = Date.now
    func schlafen() { weg = .now }
    private func neuerStand() {
        guard Date.now.timeIntervalSince(weg) > 600, Nachschub.wechseln() else { return }
        fertig.removeAll(); bereich = "heute"; leisteJe = [:]; leisteAn = true
        zentrale.load(URLRequest(url: URL(string: "hausifit://app/zentrale/index.html")!))
        app.load(URLRequest(url: URL(string: "hausifit://app/index.html")!))
    }

    func js(_ w: WKWebView, _ code: String) {
        let i = ObjectIdentifier(w)
        if fertig.contains(i) { w.evaluateJavaScript(code + ";0") } else { warten[i, default: []].append(code) }
    }
    private func text(_ s: String) -> String { String(data: try! JSONSerialization.data(withJSONObject: s, options: .fragmentsAllowed), encoding: .utf8)! }

    func seiteFertig(_ w: WKWebView) {
        let i = ObjectIdentifier(w)
        fertig.insert(i)
        for c in warten.removeValue(forKey: i) ?? [] { w.evaluateJavaScript(c + ";0") }
        if w === zentrale {
            geladen = true
            #if DEBUG
            if let a = UserDefaults.standard.string(forKey: "ansicht") {
                let t = a.split(separator: "-").map(String.init)
                Task { try? await Task.sleep(for: .seconds(3)); if t[0] == "optionen" { optionen = true } else { geh(t[0], t.count > 1 ? t[1] : "") } }
            }
            #endif
        }
        if w === app { Task { await Kauf.shared.laden() } }
        wachWerden()
    }

    func wachWerden() {
        neuerStand(); weg = .now
        Nachschub.pruefen()
        stand = .lesen()
        // Wasser aus Widget und Siri: jede Buchung hat eine Nummer, die Zentrale zählt sie genau einmal
        if let w = ablage.array(forKey: "wasser"), !w.isEmpty, fertig.contains(ObjectIdentifier(zentrale)),
           let j = try? JSONSerialization.data(withJSONObject: w) {
            js(zentrale, "window.hausiWasser&&hausiWasser(\(String(decoding: j, as: UTF8.self)))")
        }
        Task { await healthHolen() }
    }

    // MARK: Nachrichten der Seiten
    func nachricht(_ t: String, _ d: [String: Any], von w: WKWebView?) {
        switch t {
        case "leiste": leiste(w, an: d["an"] as? Bool ?? true)
        #if PROBE
        case "konsole":
            let u = URL(fileURLWithPath: "/tmp/aus/konsole.txt"), alt = (try? String(contentsOf: u, encoding: .utf8)) ?? ""
            try? (alt + (d["m"] as? String ?? "") + "\n").write(to: u, atomically: true, encoding: .utf8)
        #endif
        case "tipp": tipp.selectionChanged()
        case "gut": gut.notificationOccurred(.success)
        case "geh": geh(d["b"] as? String ?? "heute", d["u"] as? String ?? "")
        case "stand":
            if let j = try? JSONSerialization.data(withJSONObject: d), let s = try? JSONDecoder().decode(Stand.self, from: j), s != stand {
                stand = s; s.sichern(); Erinnerungen.planen(s)
            }
        case "wasserOk":
            let ids = Set(d["ids"] as? [String] ?? [])
            ablage.set((ablage.array(forKey: "wasser") as? [[String: Any]] ?? []).filter { !ids.contains($0["id"] as? String ?? "") }, forKey: "wasser")
        case "healthOk": healthText = tx("Zuletzt übernommen|Last import|Última importación") + ": " + Date.now.formatted(Date.FormatStyle(date: .omitted, time: .shortened, locale: ort))
        case "anmelden": geh("anmelden")
        case "angemeldet":
            angemeldet = true
            if d["neu"] as? Bool == true { bereich = "ich" } else { Task { await healthStarten() } }
        case "optionen": optionen = true
        case "pause": pauseStarten(d["name"] as? String ?? "Pause", (d["ende"] as? Double ?? 0) / 1000)
        case "pauseEnde": pauseBeenden()
        case "teilen":
            if let n = d["name"] as? String, let x = d["text"] as? String {
                let u = FileManager.default.temporaryDirectory.appendingPathComponent((n as NSString).lastPathComponent)
                if (try? x.write(to: u, atomically: true, encoding: .utf8)) != nil { teilen = Datei(url: u) }
            }
        case "kauf": if let id = d["id"] as? String { Task { await Kauf.shared.kaufen(id) } }
        case "wiederher": Task { await Kauf.shared.wiederherstellen() }
        default: break
        }
    }
    func leiste(_ w: WKWebView?, an: Bool) {
        guard let w else { return }
        leisteJe[ObjectIdentifier(w)] = an
        if w === (inZentrale ? zentrale : app) { leisteAn = an }
    }

    // MARK: Apple Health
    func healthStarten() async {
        guard Health.moeglich else { return }
        await Health.shared.pruefen()
        ohneHealth = Health.shared.fehlt
        js(zentrale, "window.OHNE_HEALTH=\(ohneHealth ? 1 : 0)")
        if ohneHealth { return }
        if !UserDefaults.standard.bool(forKey: "healthGefragt") {
            UserDefaults.standard.set(true, forKey: "healthGefragt")
            await Health.shared.fragen()
        }
        Health.shared.beobachten { [weak self] in Task { await self?.healthHolen() } }
        await healthHolen()
    }
    func healthHolen() async {
        guard angemeldet, !ohneHealth, Health.moeglich, UserDefaults.standard.bool(forKey: "healthGefragt"), UIApplication.shared.applicationState != .background else { return }
        let tage = await Health.shared.lesen(tage: 7)
        guard !tage.isEmpty, let j = try? JSONSerialization.data(withJSONObject: tage), let s = String(data: j, encoding: .utf8) else {
            healthText = tx("Noch keine Werte gefunden. Prüf die Rechte in der Health-App.|No values found yet. Check the permissions in the Health app.|Aún no hay datos. Revisa los permisos en la app Salud."); return
        }
        js(zentrale, "window.hausiHealth&&hausiHealth(\(s))")
    }

    // MARK: Satzpause
    private var pause: Activity<PauseAttribute>?
    private func pauseStarten(_ name: String, _ bis: Double) {
        let ende = Date(timeIntervalSince1970: bis)
        guard ende > .now else { return }
        pauseBeenden()
        Erinnerungen.pause(name, ende)
        guard ActivityAuthorizationInfo().areActivitiesEnabled else { return }
        pause = try? Activity.request(attributes: PauseAttribute(uebung: name), content: .init(state: .init(ende: ende, start: .now), staleDate: ende))
        let p = pause
        Task { try? await Task.sleep(until: .now + .seconds(ende.timeIntervalSinceNow + 1)); await p?.end(nil, dismissalPolicy: .immediate) }
    }
    private func pauseBeenden() {
        Erinnerungen.pauseWeg()
        for a in Activity<PauseAttribute>.activities { Task { await a.end(nil, dismissalPolicy: .immediate) } }
        pause = nil
    }
}
