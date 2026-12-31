import AppIntents

struct HausiShortcuts: AppShortcutsProvider {
    static var appShortcuts: [AppShortcut] {
        AppShortcut(intent: WasserIntent(), phrases: ["Wasser eintragen in \(.applicationName)", "Glas Wasser in \(.applicationName)"], shortTitle: "Wasser eintragen", systemImageName: "drop.fill")
    }
}
