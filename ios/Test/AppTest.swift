import XCTest

/// Läuft nur beim Prüfbau in der Cloud. Tippt sich durch die App und legt Bilder ab.
final class AppTest: XCTestCase {
    let app = XCUIApplication(), start = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    func bild(_ n: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/aus/\(n).png")) }
    func notiz(_ s: String) { let u = URL(fileURLWithPath: "/tmp/aus/test.txt"); let a = (try? String(contentsOf: u, encoding: .utf8)) ?? ""; try? (a + s + "\n").write(to: u, atomically: true, encoding: .utf8) }
    func tippe(_ e: XCUIElement, _ n: String, _ t: Double = 12) -> Bool { let da = e.waitForExistence(timeout: t); notiz("\(n): \(da ? "ok" : "FEHLT")"); if da { e.tap() }; return da }
    override func setUp() { continueAfterFailure = true; app.launchEnvironment["DEMO"] = ProcessInfo.processInfo.environment["DEMO"] ?? "" }

    func test1Health() {
        app.launchArguments = ["-probe", "YES", "-healthGefragt", "NO"]; app.launch()
        sleep(12)
        let h = XCUIApplication(bundleIdentifier: "com.apple.HealthPrivacyService")
        let alle = h.descendants(matching: .any).matching(NSPredicate(format: "label == 'Turn On All'")).firstMatch
        if tippe(alle, "Health-Dialog", 40) { sleep(1); _ = tippe(h.buttons["Allow"].firstMatch, "Erlauben") }
        sleep(14); bild("t1-health")
        for t in app.webViews.staticTexts.allElementsBoundByIndex.prefix(60) where t.label.contains("9.876") || t.label.contains("9876") { notiz("Schritte aus Health sichtbar: \(t.label)") }
        app.swipeUp(velocity: .slow); app.swipeUp(velocity: .slow); app.swipeUp(velocity: .slow); sleep(1); bild("t1-health2")
    }
    func test2Pause() {
        app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(6)
        _ = tippe(app.buttons["Training"].firstMatch, "Leiste Training", 30); sleep(2)
        app.swipeUp(velocity: .slow); sleep(1)
        _ = tippe(app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'espeichert'")).element(boundBy: 0), "Haken an Übung"); sleep(2); bild("t2-pause")
        XCUIDevice.shared.press(.home); sleep(3); bild("t2-insel")
        // Widget auf den Home-Bildschirm legen
        start.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.62)).press(forDuration: 2.5); sleep(1)
        if tippe(start.buttons["Edit"].firstMatch, "Bearbeiten"), tippe(start.buttons["Add Widget"].firstMatch, "Widget hinzufügen") {
            sleep(3); let s = start.searchFields.firstMatch
            if tippe(s, "Suche") { s.typeText("Hausi"); sleep(3); bild("t2-suche")
                start.coordinate(withNormalizedOffset: .init(dx: 0.4, dy: 0.285)).tap(); sleep(3); start.swipeLeft(); sleep(2); bild("t2-galerie")
                _ = tippe(start.buttons.matching(NSPredicate(format: "label CONTAINS 'Add Widget'")).firstMatch, "Hinzufügen"); sleep(3); bild("t2-widget")
                start.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.75)).tap(); sleep(2)
                _ = tippe(start.buttons["Ein Glas Wasser eintragen"].firstMatch, "Wasser im Widget"); sleep(4); bild("t2-wasser")
                app.activate(); sleep(5); bild("t2-danach")
            }
        }
    }
    func test5Konto() {
        app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "ich-konto"]; app.launch(); sleep(10); bild("t3-konto")
        app.terminate()
        app.launchArguments = ["-healthGefragt", "YES", "-abgemeldet", "YES"]; app.launch(); sleep(9); bild("t3-login")
        let m = app.webViews.textFields.firstMatch
        if tippe(m, "E-Mail-Feld") {
            m.typeText("gibt-es-nicht@example.com")
            let p = app.webViews.secureTextFields.firstMatch
            if tippe(p, "Passwort-Feld") { p.typeText("falsch-1234\n") }
            _ = tippe(app.webViews.buttons["Anmelden"].firstMatch, "Anmelden"); sleep(8); bild("t3-antwort"); sleep(28); bild("t3-antwort2")
        }
    }
    func test4Optionen() {
        app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "ich-konto"]; app.launch(); sleep(10)
        app.swipeUp(velocity: .slow); sleep(1)
        _ = tippe(app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'Erinnerungen'")).firstMatch, "iPhone-Einstellungen"); sleep(2); bild("t4-optionen")
        let w = app.switches["Wasser"].firstMatch
        if w.waitForExistence(timeout: 5) {
            if w.switches.firstMatch.exists { w.switches.firstMatch.tap() } else { w.tap() }
            sleep(2)
            let e = start.buttons["Allow"].firstMatch
            if e.waitForExistence(timeout: 5) { e.tap() }
            sleep(2); bild("t4-wasser"); notiz("Wasser-Schalter: \(w.value ?? "?")")
        }
    }
}
