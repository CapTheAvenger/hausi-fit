import HealthKit

/// Liest Apple Health. iPhone und Apple Watch zählt Apple dabei selbst zusammen, ohne doppelte Schritte.
final class Health {
    static let shared = Health()
    static var moeglich: Bool { HKHealthStore.isHealthDataAvailable() }
    private let s = HKHealthStore()
    private var laeuft = false
    /// Mit Sideloadly fehlt der App meist das Recht für Apple Health. Dann übernimmt der Kurzbefehl.
    private(set) var fehlt = false
    func pruefen() async { do { _ = try await s.statusForAuthorizationRequest(toShare: [], read: typen); fehlt = false } catch { fehlt = true } }

    private let summen: [(String, HKQuantityTypeIdentifier, HKUnit)] = [
        ("kcal", .dietaryEnergyConsumed, .kilocalorie()), ("p", .dietaryProtein, .gram()), ("f", .dietaryFatTotal, .gram()), ("c", .dietaryCarbohydrates, .gram()),
        ("water", .dietaryWater, .liter()), ("burn", .activeEnergyBurned, .kilocalorie()), ("steps", .stepCount, .count())]
    private let staende: [(String, HKQuantityTypeIdentifier, HKUnit, Double)] = [("kg", .bodyMass, .gramUnit(with: .kilo), 1), ("kfa", .bodyFatPercentage, .percent(), 100)]
    private var typen: Set<HKObjectType> {
        Set(summen.map { HKQuantityType($0.1) as HKObjectType } + staende.map { HKQuantityType($0.1) } + [HKCategoryType(.sleepAnalysis), HKObjectType.workoutType(), HKQuantityType(.distanceWalkingRunning)])
    }

    func fragen() async {
        #if PROBE
        // Nur im Prüfbau: Beispielwerte schreiben, um das Lesen zu testen
        if UserDefaults.standard.bool(forKey: "probe") {
            let a = HKQuantityType(.stepCount), b = HKQuantityType(.dietaryProtein), c = HKCategoryType(.sleepAnalysis), t = Calendar.current.startOfDay(for: .now)
            try? await s.requestAuthorization(toShare: [a, b, c], read: typen)
            let bis = Date.now.addingTimeInterval(-60)
            try? await s.save([HKQuantitySample(type: a, quantity: .init(unit: .count(), doubleValue: 9876), start: bis.addingTimeInterval(-600), end: bis),
                               HKQuantitySample(type: b, quantity: .init(unit: .gram(), doubleValue: 151), start: bis, end: bis),
                               HKCategorySample(type: c, value: HKCategoryValueSleepAnalysis.asleepCore.rawValue, start: t.addingTimeInterval(-3600), end: t.addingTimeInterval(5 * 3600)),
                               HKCategorySample(type: c, value: HKCategoryValueSleepAnalysis.asleepUnspecified.rawValue, start: t, end: t.addingTimeInterval(5.5 * 3600))])
            return
        }
        #endif
        try? await s.requestAuthorization(toShare: [], read: typen)
    }

    func beobachten(_ neu: @escaping () -> Void) {
        guard !laeuft else { return }
        laeuft = true
        var letzte = Date.distantPast
        for t in summen.map({ HKQuantityType($0.1) as HKSampleType }) + staende.map({ HKQuantityType($0.1) }) {
            s.execute(HKObserverQuery(sampleType: t, predicate: nil) { _, fertig, _ in
                DispatchQueue.main.async { if Date.now.timeIntervalSince(letzte) > 20 { letzte = .now; neu() } }
                fertig()
            })
        }
    }

    /// Werte je Kalendertag, zum Beispiel ["2026-12-30": ["steps": 14795, …]]
    func lesen(tage n: Int) async -> [String: [String: Double]] {
        let k = Calendar.current, heute = k.startOfDay(for: .now), ab = k.date(byAdding: .day, value: 1 - n, to: heute)!
        var o: [String: [String: Double]] = [:]
        for (name, id, einheit) in summen {
            for (d, st) in await statistik(id, .cumulativeSum, ab) { if let v = st.sumQuantity()?.doubleValue(for: einheit), v > 0 { o[d, default: [:]][name] = v } }
        }
        for (name, id, einheit, mal) in staende {
            for (d, st) in await statistik(id, .mostRecent, ab) { if let v = st.mostRecentQuantity()?.doubleValue(for: einheit), v > 0 { o[d, default: [:]][name] = v * mal } }
        }
        for (d, v) in await schlaf(ab, n) { o[d, default: [:]]["sleep"] = v }
        for (d, v) in await laufen(ab) { o[d, default: [:]]["km", default: 0] += v }
        return o
    }

    private func statistik(_ id: HKQuantityTypeIdentifier, _ art: HKStatisticsOptions, _ ab: Date) async -> [(String, HKStatistics)] {
        let p = HKSamplePredicate.quantitySample(type: HKQuantityType(id), predicate: HKQuery.predicateForSamples(withStart: ab, end: nil))
        let q = HKStatisticsCollectionQueryDescriptor(predicate: p, options: art, anchorDate: ab, intervalComponents: DateComponents(day: 1))
        guard let r = try? await q.result(for: s) else { return [] }
        return r.statistics().filter { $0.startDate >= ab }.map { (Stand.heute($0.startDate), $0) }
    }

    /// Schlaf zählt zum Tag des Aufwachens. Überlappende Einträge mehrerer Geräte zählen nur einmal.
    private func schlaf(_ ab: Date, _ n: Int) async -> [(String, Double)] {
        let vor = ab.addingTimeInterval(-86400)
        let q = HKSampleQueryDescriptor(predicates: [.categorySample(type: HKCategoryType(.sleepAnalysis), predicate: HKQuery.predicateForSamples(withStart: vor, end: nil))], sortDescriptors: [SortDescriptor(\.startDate)])
        guard let r = try? await q.result(for: s) else { return [] }
        let wach = r.filter { x in HKCategoryValueSleepAnalysis(rawValue: x.value).map { HKCategoryValueSleepAnalysis.allAsleepValues.contains($0) } ?? false }
        return Self.schlafJeTag(wach.map { ($0.startDate, $0.endDate) }, ab: ab, tage: n)
    }
    static func schlafJeTag(_ x: [(Date, Date)], ab: Date, tage n: Int) -> [(String, Double)] {
        let k = Calendar.current
        return (0..<n).compactMap { i in
            let tag = k.date(byAdding: .day, value: i, to: ab)!, von = tag.addingTimeInterval(-6 * 3600), bis = tag.addingTimeInterval(18 * 3600)
            var summe = 0.0, stand = von
            for (a, b) in x.sorted(by: { $0.0 < $1.0 }) { let s = max(a, stand), e = min(b, bis); if e > s { summe += e.timeIntervalSince(s); stand = e } }
            return summe > 600 ? (Stand.heute(tag), summe / 3600) : nil
        }
    }

    /// Cardio sind nur aufgezeichnete Läufe, Spaziergänge zählen als Schritte.
    private func laufen(_ ab: Date) async -> [(String, Double)] {
        let p = NSCompoundPredicate(andPredicateWithSubpredicates: [HKQuery.predicateForWorkouts(with: .running), HKQuery.predicateForSamples(withStart: ab, end: nil)])
        let q = HKSampleQueryDescriptor(predicates: [.workout(p)], sortDescriptors: [SortDescriptor(\.startDate)])
        guard let r = try? await q.result(for: s) else { return [] }
        return r.compactMap { w in w.statistics(for: HKQuantityType(.distanceWalkingRunning))?.sumQuantity().map { (Stand.heute(w.startDate), $0.doubleValue(for: .meterUnit(with: .kilo))) } }
    }
}
