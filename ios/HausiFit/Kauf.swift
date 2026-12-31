import StoreKit

/// Käufe über Apple. Die Produkte stehen in oeko/pakete.js, zum Testen in Konfig/Pakete.storekit.
@MainActor final class Kauf {
    static let shared = Kauf()
    static let ids = ["komplett.jahr", "komplett.monat", "ernaehrung.monat", "zentrale.monat", "plaene.alle", "plan.split2", "plan.split3", "plan.split4", "plan.split5", "rechner", "wissen"].map { "io.github.captheavenger.hausifit." + $0 }
    private var produkte: [Product] = [], hoeren: Task<Void, Never>?

    func laden() async {
        if hoeren == nil { hoeren = Task { for await r in Transaction.updates { if case .verified(let t) = r { await t.finish(); await melden() } } } }
        if produkte.isEmpty { produkte = (try? await Product.products(for: Self.ids)) ?? [] }
        await melden()   // auch ohne Netz: vorhandene Käufe kennt das iPhone selbst
    }
    private func melden() async {
        var hab: [String] = []
        for await r in Transaction.currentEntitlements { if case .verified(let t) = r, t.revocationDate == nil { hab.append(t.productID) } }
        if hab.isEmpty && produkte.isEmpty { return }
        let preise = Dictionary(uniqueKeysWithValues: produkte.map { ($0.id, $0.displayPrice) })
        guard let a = try? JSONSerialization.data(withJSONObject: hab), let b = try? JSONSerialization.data(withJSONObject: preise) else { return }
        Kern.shared.js(Kern.shared.app, "window.kaeufeDa&&kaeufeDa(\(String(decoding: a, as: UTF8.self)),\(String(decoding: b, as: UTF8.self)))")
        Kern.shared.js(Kern.shared.zentrale, "window.KAEUFE=\(String(decoding: a, as: UTF8.self))")
    }
    func kaufen(_ id: String) async {
        guard let p = produkte.first(where: { $0.id == id }), let r = try? await p.purchase() else { return }
        if case .success(.verified(let t)) = r { await t.finish(); await melden() }
    }
    func wiederherstellen() async { try? await AppStore.sync(); await laden() }
}
