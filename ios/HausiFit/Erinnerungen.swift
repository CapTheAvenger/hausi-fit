import UserNotifications
import SwiftUI

/// Alle Erinnerungen bleiben auf dem iPhone. Was heute schon geschafft ist, meldet sich nicht mehr.
enum Erinnerungen {
    static let z = UNUserNotificationCenter.current(), d = UserDefaults.standard
    static func an(_ k: String) -> Bool { d.bool(forKey: "er_" + k) }
    static func zeit(_ k: String, _ sonst: Int) -> Int { d.object(forKey: "ez_" + k) as? Int ?? sonst }   // Minuten seit Mitternacht

    static func erlauben() async -> Bool { (try? await z.requestAuthorization(options: [.alert, .sound])) ?? false }

    static func planen(_ s: Stand = .lesen()) {
        let k = Calendar.current, heute = k.startOfDay(for: .now)
        var neu: [UNNotificationRequest] = []
        func dazu(_ art: String, _ tag: Int, _ minuten: Int, _ titel: String, _ text: String, _ ziel: String) {
            let t = k.date(byAdding: .day, value: tag, to: heute)!
            guard let w = k.date(bySettingHour: minuten / 60, minute: minuten % 60, second: 0, of: t), w > .now else { return }
            let c = UNMutableNotificationContent(); c.title = titel; c.body = text; c.sound = .default; c.userInfo = ["ziel": ziel]
            neu.append(.init(identifier: "plan_\(art)_\(tag)_\(minuten)", content: c, trigger: UNCalendarNotificationTrigger(dateMatching: k.dateComponents([.year, .month, .day, .hour, .minute], from: w), repeats: false)))
        }
        for t in 0..<6 {
            let tag = k.date(byAdding: .day, value: t, to: heute)!, wt = (k.component(.weekday, from: tag) + 5) % 7
            if an("training"), t == 0 ? (s.trainPlan && !s.trainDone) : s.tage.contains(wt) {
                dazu("tr", t, zeit("training", 17 * 60), t == 0 && !s.training.isEmpty ? tx("Heute|Today|Hoy") + ": \(s.training)" : tx("Heute steht Training an|Training is due today|Hoy te toca entrenar"), tx("Deine Gewichte vom letzten Mal stehen bereit.|Your weights from last time are ready.|Tus pesos de la última vez están listos."), "training")
            }
            if an("wasser"), t > 0 || s.water < s.zwater {
                for h in [10, 13, 16, 19] { dazu("wa", t, h * 60, tx("Zeit für ein Glas Wasser|Time for a glass of water|Hora de un vaso de agua"), t == 0 && s.water > 0 ? tx("Liter bis zum Ziel|Liters to your goal|Litros para tu meta") + ": " + (s.zwater - s.water).formatted(.number.precision(.fractionLength(0...2)).locale(ort)) : tx("Kleine Mengen über den Tag reichen.|Small amounts through the day are enough.|Bastan pequeñas cantidades durante el día."), "heute") }
            }
            if an("supp"), !s.supp.isEmpty { dazu("su", t, zeit("supp", 8 * 60), tx("Supplements|Supplements|Suplementos"), s.supp.joined(separator: ", "), "planen") }
            if an("waage"), wt == 0 { dazu("wi", t, zeit("waage", 7 * 60), tx("Kurz auf die Waage|Quick weigh-in|Un momento a la báscula"), tx("Einmal pro Woche reicht für den Trend.|Once a week is enough for the trend.|Una vez por semana basta para ver la tendencia."), "ich") }
        }
        if let ab = Profil.ablauf, let w = k.date(byAdding: .day, value: -1, to: ab), w > .now {
            let c = UNMutableNotificationContent(); c.title = tx("Test-App läuft morgen ab|Test app expires tomorrow|La app de prueba vence mañana"); c.body = tx("Am Laptop mit Sideloadly (oder in Xcode) erneuern. Die App vorher nicht löschen.|Renew it on your laptop with Sideloadly (or Xcode). Don't delete the app first.|Renuévala en el computador con Sideloadly (o Xcode). No borres la app antes."); c.sound = .default
            neu.append(.init(identifier: "plan_ablauf", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: w.timeIntervalSinceNow, repeats: false)))
        }
        let fertig = neu
        z.getPendingNotificationRequests { alt in
            z.removePendingNotificationRequests(withIdentifiers: alt.map(\.identifier).filter { $0.hasPrefix("plan_") })
            for r in fertig { z.add(r) }
        }
    }

    static func pause(_ name: String, _ ende: Date) {
        let c = UNMutableNotificationContent(); c.title = tx("Pause vorbei|Rest is over|Se acabó el descanso"); c.body = tx("Weiter mit|Continue with|Sigue con") + " \(name)."; c.sound = .default; c.userInfo = ["ziel": "training"]; c.interruptionLevel = .active
        z.add(.init(identifier: "pause", content: c, trigger: UNTimeIntervalNotificationTrigger(timeInterval: max(1, ende.timeIntervalSinceNow), repeats: false)))
    }
    static func pauseWeg() { z.removePendingNotificationRequests(withIdentifiers: ["pause"]) }
}
