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
                    if kern.ohneHealth { Button(tx("Anleitung für den Kurzbefehl|How to set up the shortcut|Cómo configurar el atajo")) { zu(); kern.geh("anpassen", "health") } }
                    else { Button(tx("Jetzt abgleichen|Sync now|Sincronizar ahora")) { Task { await kern.healthStarten() } } }
                    if !kern.healthText.isEmpty { Text(kern.healthText).font(.callout).foregroundStyle(.secondary) }
                } header: { Text("Apple Health") } footer: {
                    Text(kern.ohneHealth ? tx("Diese Installation hat von Apple kein Recht für Apple Health bekommen. Das ist bei Sideloadly meist so. Deine Werte bringt der Kurzbefehl direkt in die App.|This installation has no Apple Health permission from Apple. That is usually the case with Sideloadly. The shortcut brings your values straight into the app.|Esta instalación no recibió de Apple el permiso para Apple Health. Con Sideloadly suele pasar. El atajo trae tus datos directo a la app.") : tx("Essen und Wasser schreibt Yazio in Apple Health, den Rest liefern iPhone und Apple Watch. Rechte änderst du in der Health-App: Profilbild, „Apps“, „CamiFit4U“. Den Kurzbefehl brauchst du hier nicht mehr.|Yazio writes food and water to Apple Health, iPhone and Apple Watch provide the rest. Change permissions in the Health app: profile picture, “Apps”, “CamiFit4U”. You no longer need the shortcut here.|Yazio guarda comida y agua en Apple Health, el iPhone y el Apple Watch aportan lo demás. Cambia los permisos en la app Salud: foto de perfil, “Apps”, “CamiFit4U”. Aquí ya no necesitas el atajo."))
                }
                Section {
                    schalter(tx("Training|Training|Entreno"), $training); if training { uhr(tx("Uhrzeit|Time|Hora"), $zTraining) }
                    schalter(tx("Wasser|Water|Agua"), $wasser)
                    schalter(tx("Supplements|Supplements|Suplementos"), $supp); if supp { uhr(tx("Uhrzeit|Time|Hora"), $zSupp) }
                    schalter(tx("Montags wiegen|Weigh in on Mondays|Pesarme los lunes"), $waage); if waage { uhr(tx("Uhrzeit|Time|Hora"), $zWaage) }
                } header: { Text(tx("Erinnerungen|Reminders|Recordatorios")) } footer: {
                    Text(verboten ? tx("Mitteilungen sind für CamiFit4U ausgeschaltet. Schalte sie in den iPhone-Einstellungen ein.|Notifications are off for CamiFit4U. Turn them on in iPhone Settings.|Las notificaciones de CamiFit4U están apagadas. Actívalas en Ajustes del iPhone.") : tx("Training kommt nur an deinen Trainingstagen, Wasser um 10, 13, 16 und 19 Uhr. Was geschafft ist, meldet sich nicht mehr.|Training comes only on your training days, water at 10 am, 1, 4 and 7 pm. What is done stays quiet.|Entreno solo llega en tus días de entreno, agua a las 10 a. m., 1, 4 y 7 p. m. Lo que ya hiciste no vuelve a avisar."))
                }
                Section(tx("Widget und Siri|Widget and Siri|Widget y Siri")) {
                    Text(tx("Widget: Home-Bildschirm gedrückt halten, „Bearbeiten“, „Widget hinzufügen“, „CamiFit4U“.|Widget: press and hold the Home Screen, “Edit”, “Add Widget”, “CamiFit4U”.|Widget: mantén presionada la pantalla de inicio, “Editar”, “Agregar widget”, “CamiFit4U”.")).font(.callout)
                    Text(tx("Siri: „Wasser eintragen in CamiFit4U“.|Siri (German only): “Wasser eintragen in CamiFit4U”.|Siri (solo en alemán): “Wasser eintragen in CamiFit4U”.")).font(.callout)
                    if Profil.gruppe == nil { Text(tx("Diese Installation hat keinen gemeinsamen Speicher mit dem Widget. Es kann deshalb nur leere Werte zeigen.|This installation has no shared storage with the widget, so it can only show empty values.|Esta instalación no comparte memoria con el widget, por eso solo puede mostrar valores vacíos.")).font(.callout).foregroundStyle(.secondary) }
                }
                if let d = Profil.ablauf {
                    Section(tx("Test-App|Test app|App de prueba")) { Text(tx("Läuft bis|Valid until|Válida hasta") + " " + d.formatted(.dateTime.weekday(.wide).day().month().hour().minute().locale(ort)) + ". " + tx("Vorher am Laptop mit Sideloadly (oder in Xcode) erneuern und die App nicht löschen, dann bleiben deine Daten.|Renew it before then on your laptop with Sideloadly (or Xcode) and don't delete the app, so your data stays.|Renuévala antes en el computador con Sideloadly (o Xcode) y no borres la app, así conservas tus datos.")).font(.callout) }
                }
            }
            .scrollContentBackground(.hidden)
            .background(RadialGradient(colors: [f.a.opacity(0.16), f.seite], center: .top, startRadius: 0, endRadius: 500).background(f.seite).ignoresSafeArea())
            .navigationTitle("iPhone").navigationBarTitleDisplayMode(.inline)
            .toolbar { ToolbarItem(placement: .confirmationAction) { Button(tx("Fertig|Done|Listo")) { zu() } } }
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
