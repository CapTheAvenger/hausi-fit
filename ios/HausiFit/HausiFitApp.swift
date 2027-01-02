import SwiftUI

@main struct HausiFitApp: App {
    @UIApplicationDelegateAdaptor(Start.self) var start
    @StateObject private var kern = Kern.shared
    @Environment(\.scenePhase) private var phase
    var body: some Scene {
        WindowGroup {
            Huelle().environmentObject(kern)
                .onChange(of: phase) { _, p in if p == .active { kern.wachWerden() } else if p == .background { kern.schlafen() } }
                .onOpenURL { u in kern.oeffnen(u) }
        }
    }
}

final class Start: NSObject, UIApplicationDelegate, UNUserNotificationCenterDelegate {
    func application(_ a: UIApplication, didFinishLaunchingWithOptions o: [UIApplication.LaunchOptionsKey: Any]? = nil) -> Bool {
        UNUserNotificationCenter.current().delegate = self
        return true
    }
    func userNotificationCenter(_ c: UNUserNotificationCenter, willPresent n: UNNotification) async -> UNNotificationPresentationOptions { [.banner, .sound] }
    func userNotificationCenter(_ c: UNUserNotificationCenter, didReceive r: UNNotificationResponse) async {
        let ziel = r.notification.request.content.userInfo["ziel"] as? String ?? "heute"
        await MainActor.run { Kern.shared.geh(ziel) }
    }
}

struct Huelle: View {
    @EnvironmentObject var kern: Kern
    var body: some View {
        let f = Farbwelt(kern.stand.look)
        ZStack(alignment: .bottom) {
            f.seite.ignoresSafeArea()
            WebAnsicht(web: kern.zentrale, sichtbar: kern.inZentrale).ignoresSafeArea().opacity(kern.inZentrale ? 1 : 0).allowsHitTesting(kern.inZentrale).accessibilityHidden(!kern.inZentrale)
            WebAnsicht(web: kern.app, sichtbar: !kern.inZentrale).ignoresSafeArea().opacity(kern.inZentrale ? 0 : 1).allowsHitTesting(!kern.inZentrale).accessibilityHidden(kern.inZentrale)
            GeometryReader { g in
                LinearGradient(stops: [.init(color: f.seite, location: 0.55), .init(color: f.seite.opacity(0), location: 1)], startPoint: .top, endPoint: .bottom)
                    .frame(height: g.safeAreaInsets.top + 14).ignoresSafeArea(edges: .top)
            }.allowsHitTesting(false)
            if kern.leisteAn { Leiste(f: f).transition(.move(edge: .bottom).combined(with: .opacity)) }
            if !kern.geladen {
                ZStack { f.seite; ProgressView().tint(f.a).scaleEffect(1.5) }.ignoresSafeArea().transition(.opacity)
            }
        }
        .preferredColorScheme(f.licht ? .light : .dark)
        .ignoresSafeArea(.keyboard)
        .animation(.easeOut(duration: 0.2), value: kern.leisteAn)
        .animation(.easeOut(duration: 0.35), value: kern.geladen)
        .sheet(isPresented: $kern.optionen) { Optionen().environmentObject(kern) }
        .sheet(item: $kern.teilen) { t in Teilen(url: t.url) }
    }
}

struct Leiste: View {
    @EnvironmentObject var kern: Kern
    let f: Farbwelt
    var body: some View {
        HStack(spacing: 0) {
            knopf("heute", tx("Heute|Today|Hoy"), "scope"); knopf("training", tx("Training|Training|Entreno"), "dumbbell.fill")
            Button { kern.geh("eintragen") } label: {
                Image(systemName: "plus").font(.system(size: 25, weight: .bold)).foregroundStyle(f.grund).frame(width: 56, height: 56)
                    .background(RadialGradient(colors: [f.hell, f.a], center: .init(x: 0.5, y: 0.3), startRadius: 2, endRadius: 40), in: Circle())
                    .shadow(color: f.a.opacity(0.6), radius: 14)
            }.accessibilityLabel(tx("Schnell eintragen|Quick add|Añadir rápido")).padding(.horizontal, 4)
            knopf("essen", tx("Essen|Food|Comida"), "fork.knife"); knopf("planen", tx("Planen|Plan|Plan"), "calendar")
        }
        .padding(.horizontal, 10).frame(height: 68).glas(f)
        .padding(.horizontal, 14).padding(.bottom, 2)
        .sensoryFeedback(.selection, trigger: kern.bereich)
    }
    func knopf(_ b: String, _ n: String, _ i: String) -> some View {
        let an = kern.bereich == b
        return Button { kern.geh(b) } label: {
            VStack(spacing: 4) { Image(systemName: i).font(.system(size: 20, weight: .semibold)); Text(n).font(.ox(13, fett: true)) }
                .foregroundStyle(an ? f.a : Color(white: 0.78)).shadow(color: an ? f.a.opacity(0.7) : .clear, radius: 9)
                .frame(maxWidth: .infinity, minHeight: 60).contentShape(Rectangle())
        }.buttonStyle(.plain).accessibilityAddTraits(an ? .isSelected : [])
    }
}

private extension View {
    @ViewBuilder func glas(_ f: Farbwelt) -> some View {
        if #available(iOS 26, *) { self.glassEffect(.regular.tint(f.grund.opacity(0.72)), in: .capsule) }
        else { self.background(.ultraThinMaterial, in: Capsule()).overlay(Capsule().stroke(f.a.opacity(0.35))) }
    }
}

struct Teilen: UIViewControllerRepresentable {
    let url: URL
    func makeUIViewController(context: Context) -> UIActivityViewController { UIActivityViewController(activityItems: [url], applicationActivities: nil) }
    func updateUIViewController(_ v: UIActivityViewController, context: Context) {}
}
