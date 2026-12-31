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
                    Button("Jetzt abgleichen") { Task { await kern.healthStarten() } }
                    if !kern.healthText.isEmpty { Text(kern.healthText).font(.callout).foregroundStyle(.secondary) }
                } header: { Text("Apple Health") } footer: {
                    Text("Essen und Wasser schreibt Yazio in Apple Health, den Rest liefern iPhone und Apple Watch. Rechte änderst du in der Health-App: Profilbild, „Apps“, „Hausi Fit“. Den Kurzbefehl brauchst du hier nicht mehr.")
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
                }
                if let d = Ablauf.datum {
                    Section("Test-App") { Text("Läuft bis \(d.formatted(.dateTime.weekday(.wide).day().month().hour().minute().locale(Locale(identifier: "de_DE")))). Danach in Xcode wieder auf Play, deine Daten bleiben.").font(.callout) }
                }
            }
            .scrollContentBackground(.hidden)
            .background(RadialGradient(colors: [f.a.opacity(0.16), f.grund], center: .top, startRadius: 0, endRadius: 500).background(f.grund).ignoresSafeArea())
            .navigationTitle("iPhone").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button("Fertig") { zu() } } }
        }
        .tint(f.a).preferredColorScheme(.dark)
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
