import SwiftUI
import AppIntents
import WidgetKit

let gruppe = "group.io.github.captheavenger.hausifit"
let ablage = UserDefaults(suiteName: gruppe) ?? .standard

/// Kurzstand des Tages. Die Zentrale schickt ihn, Widget und Erinnerungen lesen ihn.
struct Stand: Codable, Equatable {
    var tag = "", score = 0, kcal = 0.0, zkcal = 2200.0, p = 0.0, zp = 150.0, water = 0.0, zwater = 2.0
    var steps = 0.0, zsteps = 10000.0, training = "", trainDone = false, trainPlan = false
    var tage: [Int] = [], supp: [String] = [], look = "glut", name = ""

    static func heute(_ d: Date = .now) -> String {
        let c = Calendar.current.dateComponents([.year, .month, .day], from: d)
        return String(format: "%04d-%02d-%02d", c.year!, c.month!, c.day!)
    }
    static func lesen() -> Stand {
        guard let d = ablage.data(forKey: "stand"), var s = try? JSONDecoder().decode(Stand.self, from: d) else { return Stand() }
        if s.tag != heute() {   // neuer Tag: Ziele bleiben, Werte starten bei null
            s.tag = heute(); s.score = 0; s.kcal = 0; s.p = 0; s.water = 0; s.steps = 0; s.trainDone = false
            s.trainPlan = s.tage.contains((Calendar.current.component(.weekday, from: .now) + 5) % 7)
        }
        return s
    }
    func sichern() {
        ablage.set(try? JSONEncoder().encode(self), forKey: "stand")
        WidgetCenter.shared.reloadAllTimelines()
    }
    var farbe: Color { Farbwelt(look).a }
}

struct Farbwelt {
    let a: Color, hell: Color, kalt: Color, grund: Color
    init(_ look: String) {
        func h(_ x: UInt32) -> Color { Color(red: Double(x >> 16 & 255) / 255, green: Double(x >> 8 & 255) / 255, blue: Double(x & 255) / 255) }
        switch look {
        case "holo": (a, hell, kalt, grund) = (h(0x4fd8ff), h(0xc9f4ff), h(0xffb454), h(0x03080d))
        case "moos": (a, hell, kalt, grund) = (h(0xa6e36f), h(0xe2ffc4), h(0xcbb8e8), h(0x050a07))
        case "aubergine": (a, hell, kalt, grund) = (h(0xbd92ff), h(0xecdcff), h(0xa8e88a), h(0x08050d))
        default: (a, hell, kalt, grund) = (h(0xff9a2b), h(0xffd891), h(0x6fe0ff), h(0x04070b))
        }
    }
}

extension Font {
    static func ox(_ g: CGFloat, fett: Bool = false) -> Font { .custom(fett ? "Oxanium-SemiBold" : "Oxanium-Light", size: g) }
}

/// Wasser ohne App-Öffnen: Widget-Knopf und Siri. Die App übernimmt die Menge beim nächsten Öffnen.
struct WasserIntent: AppIntent {
    static var title: LocalizedStringResource = "Wasser eintragen"
    static var description = IntentDescription("Trägt ein Glas Wasser (0,25 l) in Hausi Fit ein.")
    static var openAppWhenRun = false
    init() {}
    func perform() async throws -> some IntentResult & ProvidesDialog {
        var s = Stand.lesen()
        if ablage.string(forKey: "wasserTag") != s.tag { ablage.set(0.0, forKey: "wasserOffen") }
        ablage.set(s.tag, forKey: "wasserTag")
        ablage.set(ablage.double(forKey: "wasserOffen") + 0.25, forKey: "wasserOffen")
        s.water += 0.25
        s.sichern()
        return .result(dialog: "0,25 Liter eingetragen. Heute sind es \(s.water.formatted(.number.precision(.fractionLength(0...2)))) Liter.")
    }
}
