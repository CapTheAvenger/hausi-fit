import XCTest

/// Läuft nur beim Prüfbau in der Cloud. Tippt sich durch die App und legt Bilder ab.
final class AppTest: XCTestCase {
    let app = XCUIApplication(), start = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    func bild(_ n: String) { try? XCUIScreen.main.screenshot().pngRepresentation.write(to: URL(fileURLWithPath: "/tmp/aus/\(n).png")) }
    func notiz(_ s: String) { let u = URL(fileURLWithPath: "/tmp/aus/test.txt"); let a = (try? String(contentsOf: u, encoding: .utf8)) ?? ""; try? (a + s + "\n").write(to: u, atomically: true, encoding: .utf8) }
    func tippe(_ e: XCUIElement, _ n: String, _ t: Double = 12) -> Bool { let da = e.waitForExistence(timeout: t); notiz("\(n): \(da ? "ok" : "FEHLT")"); if da { e.tap() }; return da }
    /// Tippt das Element der Ansicht an, die gerade zu sehen ist (zwei Webansichten liegen übereinander).
    func tippeWeb(_ p: String, _ n: String, _ t: Double = 15) {
        let q = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label \(p)")); let ende = Date().addingTimeInterval(t)
        while Date() < ende { for e in q.allElementsBoundByIndex.prefix(8) where e.isHittable && e.frame.height > 30 { e.tap(); notiz("\(n): ok"); return }; sleep(1) }
        notiz("\(n): FEHLT")
    }
    override func setUp() { continueAfterFailure = true; app.launchEnvironment["DEMO"] = ProcessInfo.processInfo.environment["DEMO"] ?? "" }

    func test1Health() {
        app.launchArguments = ["-probe", "YES"]; app.launch()
        sleep(50); bild("t1-dialog")
        app.coordinate(withNormalizedOffset: .init(dx: 0.2, dy: 0.517)).tap(); sleep(2); bild("t1-dialog2")
        app.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.856)).tap()
        sleep(16); bild("t1-health")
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
            if tippe(s, "Suche") { s.typeText("Cami"); sleep(3); bild("t2-suche")
                start.coordinate(withNormalizedOffset: .init(dx: 0.4, dy: 0.285)).tap(); sleep(3); start.swipeLeft(); sleep(2); bild("t2-galerie")
                _ = tippe(start.buttons.matching(NSPredicate(format: "label CONTAINS 'Add Widget'")).firstMatch, "Hinzufügen"); sleep(3); bild("t2-widget")
                start.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.75)).tap(); sleep(2)
                _ = tippe(start.buttons["Ein Glas Wasser eintragen"].firstMatch, "Wasser im Widget"); sleep(4); bild("t2-wasser")
                app.activate(); sleep(5); bild("t2-danach")
            }
        }
    }
    func test8Konto() {
        app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "ich-konto"]; app.launch(); sleep(10); bild("t3-konto")
        app.terminate()
        app.launchArguments = ["-healthGefragt", "YES", "-abgemeldet", "YES"]; app.launch(); sleep(9); bild("t3-login")
        let m = app.webViews.textFields.firstMatch
        if tippe(m, "E-Mail-Feld") {
            m.typeText("gibt-es-nicht@example.com")
            let p = app.webViews.secureTextFields.firstMatch
            if tippe(p, "Passwort-Feld") { p.typeText("falsch-1234\n") }
            _ = tippe(app.webViews.buttons["Sign in"].firstMatch, "Anmelden"); sleep(8); bild("t3-antwort"); sleep(28); bild("t3-antwort2")
        }
    }
    func test4Optionen() {
        app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "ich-konto"]; app.launch(); sleep(10)
        app.swipeUp(velocity: .slow); sleep(1)
        _ = tippe(app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'Erinnerungen'")).firstMatch, "iPhone-Einstellungen"); sleep(2); bild("t4-optionen")
        let w = app.switches["Wasser"].firstMatch
        if w.waitForExistence(timeout: 5) {
            w.coordinate(withNormalizedOffset: .init(dx: 0.93, dy: 0.5)).tap()
            sleep(2)
            let e = start.buttons["Allow"].firstMatch
            if e.waitForExistence(timeout: 5) { e.tap() }
            sleep(2); bild("t4-wasser"); notiz("Wasser-Schalter: \(w.value ?? "?")")
        }
    }
    /// Neuer Stand von außen: erster Start lädt, zweiter Start zeigt ihn.
    func test6Nachschub() {
        app.launchEnvironment["STANDQUELLE"] = "file:///tmp/neu/"
        app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(14); app.terminate()
        app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "ich-pakete"]; app.launch(); sleep(12)
        let t = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS 'NEUERSTAND'")).firstMatch
        notiz("Nachschub übernommen: \(t.waitForExistence(timeout: 10))"); bild("t6-nachschub")
    }
    /// Wie mit Sideloadly: ohne Rechte für Health und gemeinsamen Speicher, Werte kommen vom Kurzbefehl.
    func test7Ohne() {
        app.launchArguments = []; app.launch(); sleep(14)
        let f = DateFormatter(); f.locale = Locale(identifier: "de_DE"); f.dateFormat = "dd.MM.yyyy"
        let h = f.string(from: .now), text = "SchritteTage=\(h), 00:00\nSchritte=4.321\nSchlafVon=\(h), 01:00\n\(h), 02:00\nSchlafBis=\(h), 02:00\n\(h), 07:36\nSchlafArt=Kern\nTief"
        app.open(URL(string: "hausifit://health/#health=" + text.addingPercentEncoding(withAllowedCharacters: .alphanumerics)!)!)
        sleep(6); bild("t7-kurzbefehl")
        let t = app.webViews.descendants(matching: .any).matching(NSPredicate(format: "label CONTAINS '2 von 2 Werten'")).firstMatch
        notiz("Kurzbefehl in der App: \(t.exists)")
        app.terminate(); app.launchArguments = ["-ansicht", "optionen"]; app.launch(); sleep(14); bild("t7-optionen")
        notiz("Hinweis ohne Health: \(app.buttons["Anleitung für den Kurzbefehl"].exists)")
    }
    /// Gemeinsame App: Camilas Look, neue Bereiche, Weg zurück zu Heute, eigene Ansicht je Kundin.
    func test5Cami() {
        app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(12); bild("t5-heute")
        tippeWeb("== 'Community'", "Community"); sleep(5); bild("t5-community")
        app.swipeUp(); sleep(1); bild("t5-wisch")
        notiz("Chats da: \(app.webViews.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Motivation'")).firstMatch.waitForExistence(timeout: 8))")
        tippeWeb("== 'Training'", "Training"); sleep(5); bild("t5-training")
        tippeWeb("== 'Kurse'", "Kurse"); sleep(4); bild("t5-kurse")
        tippeWeb("== 'Heute'", "Heute"); sleep(3); bild("t5-zurueck")
        tippeWeb("== 'Ich'", "Ich"); sleep(6); bild("t5-ich")
    }
    /// Sprache: Flagge oben, Spanisch wählen, gilt auch auf der zweiten Seite und im Einstellungsblatt.
    func testX1Sprache() {
        app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(12)
        tippeWeb("BEGINSWITH 'Sprache wählen'", "Flagge"); sleep(2); bild("t5-flaggen")
        tippeWeb("== 'Español'", "Español"); sleep(3); bild("t5-hoy")
        tippeWeb("== 'Yo'", "Yo"); sleep(6); bild("t5-yo")
        app.terminate(); app.launchArguments = ["-healthGefragt", "YES", "-ansicht", "optionen"]; app.launch(); sleep(14); bild("t5-ajustes")
        app.terminate(); app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(12)   // für die übrigen Tests zurück auf Deutsch
        tippeWeb("BEGINSWITH 'Elige tu idioma'", "Flagge zurück"); sleep(2); tippeWeb("== 'Deutsch'", "Deutsch"); sleep(2)
    }
    /// Neuer Einstieg: ohne Konto starten, Begrüßung, erste Fragen, alles überspringen, landet auf Heute.
    func testX2Einstieg() {
        app.launchArguments = ["-healthGefragt", "YES", "-abgemeldet", "YES"]; app.launch(); sleep(10)
        app.swipeUp(); sleep(1)
        tippeWeb("== 'Start without an account'", "Ohne Konto"); sleep(7); bild("t5-hola")
        tippeWeb("== 'Start'", "Start"); sleep(2); bild("t5-zeit")
        tippeWeb("BEGINSWITH '10 minutes'", "10 Minuten"); sleep(2); bild("t5-geburt")
        tippeWeb("== 'Back'", "Zurück"); sleep(1); tippeWeb("== 'Back'", "Zurück 2"); sleep(1)
        app.swipeUp(); sleep(1); tippeWeb("== 'Skip everything'", "Überspringen"); sleep(9); bild("t5-neuheute")
    }
    /// Videos: Probe-Code öffnet ein verschlüsseltes Testbild, der Player muss es wirklich abspielen.
    func test3Video() {
        app.launchArguments = ["-healthGefragt", "YES"]; app.launch(); sleep(12)
        app.open(URL(string: "hausifit://health/#health=VIDEO.TESTB11DTESTB11DTEST")!); sleep(8); bild("t3-kurse")
        app.swipeUp(); sleep(1); bild("t3-wisch1")
        app.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.62)).press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.25))); sleep(1); bild("t3-wisch2"); sleep(6); bild("t3-wisch3")
        tippeWeb("CONTAINS 'Reconectar'", "Kurs Reconectar"); sleep(2)
        tippeWeb("BEGINSWITH 'Woche 1'", "Woche 1"); sleep(8); bild("t3-film")
        app.coordinate(withNormalizedOffset: .init(dx: 0.5, dy: 0.32)).tap(); sleep(7); bild("t3-spielt")
    }
    /// Google-Anmeldung läuft über den Browser: Knopf in der App, Seite in Safari, Fenster von Google.
    func test9Google() {
        app.launchArguments = ["-healthGefragt", "YES", "-abgemeldet", "YES"]; app.launch(); sleep(10)
        _ = tippe(app.webViews.buttons.matching(NSPredicate(format: "label CONTAINS 'Google'")).firstMatch, "Google-Knopf", 20); sleep(9); bild("t9-safari")
        let safari = XCUIApplication(bundleIdentifier: "com.apple.mobilesafari")
        if tippe(safari.webViews.buttons["Sign in with Google"].firstMatch, "Knopf im Browser", 40) { sleep(6); bild("t9-google"); sleep(14); bild("t9-google2") }
    }
}
