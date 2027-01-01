import SwiftUI

struct Optionen: View {
    @EnvironmentObject var kern: Kern
    @Environment(\.dismiss) var zu
    @AppStorage("er_training") var training = false
    @AppStorage("er_wasser") var wasser = false
    @AppStorage("er_supp") var supp = false
    @AppStorage("er_waage") var waage = false
    @AppStorage("ez_training") var zTraining = 17 * 60
    @AppStorage("ez_supp") var zSupp = 8 * 60
    @AppStorage("ez_waage") var zWaage = 7 * 60
    @State private var verboten = false

    var body: some View {
        let f = Farbwelt(kern.stand.look)
        NavigationStack {
            Form {
                Section {
                    if kern.ohneHealth { Button("Anleitung für den Kurzbefehl") { zu(); kern.geh("anpassen", "health") } }
                    else { Button("Jetzt abgleichen") { Task { await kern.healthStarten() } } }
                    if !kern.healthText.isEmpty { Text(kern.healthText).font(.callout).foregroundStyle(.secondary) }
                } header: { Text("Apple Health") } footer: {
                    Text(kern.ohneHealth ? "Diese Installation hat von Apple kein Recht für Apple Health bekommen. Das ist bei Sideloadly meist so. Deine Werte bringt der Kurzbefehl direkt in die App." : "Essen und Wasser schreibt Yazio in Apple Health, den Rest liefern iPhone und Apple Watch. Rechte änderst du in der Health-App: Profilbild, „Apps“, „Hausi Fit“. Den Kurzbefehl brauchst du hier nicht mehr.")
                }
                Section {
                    schalter("Training", $training); if training { uhr("Uhrzeit", $zTraining) }
                    schalter("Wasser", $wasser)
                    schalter("Supplements", $supp); if supp { uhr("Uhrzeit", $zSupp) }
                    schalter("Montags wiegen", $waage); if waage { uhr("Uhrzeit", $zWaage) }
                } header: { Text("Erinnerungen") } footer: {
                    Text(verboten ? "Mitteilungen sind für Hausi Fit ausgeschaltet. Schalte sie in den iPhone-Einstellungen ein." : "Training kommt nur an deinen Trainingstagen, Wasser um 10, 13, 16 und 19 Uhr. Was geschafft ist, meldet sich nicht mehr.")
                }
                Section("Widget und Siri") {
                    Text("Widget: Home-Bildschirm gedrückt halten, „Bearbeiten“, „Widget hinzufügen“, „Hausi Fit“.").font(.callout)
                    Text("Siri: „Wasser eintragen in Hausi Fit“.").font(.callout)
                    if Profil.gruppe == nil { Text("Diese Installation hat keinen gemeinsamen Speicher mit dem Widget. Es kann deshalb nur leere Werte zeigen.").font(.callout).foregroundStyle(.secondary) }
                }
                if let d = Profil.ablauf {
                    Section("Test-App") { Text("Läuft bis \(d.formatted(.dateTime.weekday(.wide).day().month().hour().minute().locale(Locale(identifier: "de_DE")))). Vorher am Laptop mit Sideloadly (oder in Xcode) erneuern und die App nicht löschen, dann bleiben deine Daten.").font(.callout) }
                }
            }
            .scrollContentBackground(.hidden)
            .background(RadialGradient(colors: [f.a.opacity(0.16), f.seite], center: .top, startRadius: 0, endRadius: 500).background(f.seite).ignoresSafeArea())
            .navigationTitle("iPhone").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Fertig") { zu() } } }
        }
        .tint(f.a).preferredColorScheme(f.licht ? .light : .dark)
        .onDisappear { Erinnerungen.planen(kern.stand) }
    }
    func schalter(_ n: String, _ b: Binding<Bool>) -> some View {
        Toggle(n, isOn: b).onChange(of: b.wrappedValue) { _, an in
            guard an else { return }
            Task { if !(await Erinnerungen.erlauben()) { b.wrappedValue = false; verboten = true } }
        }
    }
    func uhr(_ n: String, _ m: Binding<Int>) -> some View {
        DatePicker(n, selection: Binding(get: { Calendar.current.date(bySettingHour: m.wrappedValue / 60, minute: m.wrappedValue % 60, second: 0, of: .now)! },
                                         set: { let c = Calendar.current.dateComponents([.hour, .minute], from: $0); m.wrappedValue = c.hour! * 60 + c.minute! }), displayedComponents: .hourAndMinute)
    }
}
