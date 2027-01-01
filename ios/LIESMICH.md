# Hausi Fit als iPhone-App

## Mit Sideloadly (Windows, derselbe Weg wie The Dipidis)

1. Datei laden: https://github.com/CapTheAvenger/hausi-fit/releases/download/app/Hausi-Fit-iPhone.ipa
2. iPhone per Kabel anschließen, Sideloadly öffnen, Datei hineinziehen, **dieselbe Apple-ID** wie bei The Dipidis, „Start“.
3. Beim ersten Mal Apple-ID unter „Einstellungen“, „Allgemein“, „VPN & Geräteverwaltung“ vertrauen, Entwicklermodus einschalten.

Gilt 7 Tage, dann erneuern (Sideloadly kann das selbst, solange der Laptop das iPhone sieht). Kostenlos sind höchstens 3 solcher Apps gleichzeitig.
Neue Stände der Seiten holt sich die App selbst, eine neue IPA braucht es nur, wenn sich unter `ios/` etwas ändert.

Das Recht für Apple Health geht bei Sideloadly wahrscheinlich verloren. Die App merkt das und nutzt den Kurzbefehl: letzte Zeile dort `hausifit://health/#health=`. Direkter Zugriff auf Health geht über Xcode, siehe unten.

# Mit Xcode (Mac)

## Einmal einrichten (Mac)

1. Xcode aus dem Mac App Store laden. Die Xcode-Version muss zum iPhone passen: iOS 27 braucht Xcode 27.
2. Diesen Ordner laden: https://github.com/CapTheAvenger/hausi-fit/archive/refs/heads/main.zip und entpacken.
3. `ios/HausiFit.xcodeproj` öffnen.
4. Xcode, „Settings“, „Accounts“: mit der normalen Apple-ID anmelden (kostenlos).
5. Links oben auf „HausiFit“ (blaues Symbol), dann „Signing & Capabilities“. Bei den Zielen **HausiFit** und **HausiWidget** unter „Team“ den eigenen Namen mit „(Personal Team)“ wählen.
6. iPhone per Kabel anschließen, entsperren, „Vertrauen“ tippen. Auf dem iPhone unter „Einstellungen“, „Datenschutz & Sicherheit“ den **Entwicklermodus** einschalten (Neustart).
7. In Xcode oben das iPhone als Ziel wählen und auf Play drücken.
8. Beim ersten Mal auf dem iPhone: „Einstellungen“, „Allgemein“, „VPN & Geräteverwaltung“, Apple-ID antippen, „Vertrauen“.

Nach 7 Tagen läuft die Installation ab. Dann iPhone anschließen und wieder auf Play. Nicht vorher löschen, dann bleiben alle Daten auch ohne Konto erhalten.

## Aufbau

- `HausiFit/` App: `Kern.swift` verbindet Seiten und iPhone, `Web.swift` liefert die Seiten unter `hausifit://app/` aus, `Health.swift` liest Apple Health, `Erinnerungen.swift`, `Kauf.swift` (StoreKit 2), `Optionen.swift`.
- `Gemeinsam/` Kurzstand, Farben, Wasser-Aktion und Satzpause für App und Widget.
- `Widget/` Tagesstand (Home- und Sperrbildschirm) und Satzpause (Sperrbildschirm, Dynamic Island).
- `Test/` Bedientest, läuft nur beim Prüfbau.
- Die Seiten selbst (`index.html`, `oeko/`, `zentrale/`) kopiert Xcode bei jedem Bau aus dem Ordner darüber. Es gibt keine zweite Fassung.

## Prüfbau ohne Mac

Ein Push auf den Zweig `app` baut die App auf einem Mac bei GitHub, tippt sich durch und legt Bilder in den Zweig `app-bilder`.

## Pakete und Käufe

`oeko/pakete.js` ist die einzige Stelle, an der Bereiche und Angebote stehen. Kennungen müssen zu `HausiFit/Kauf.swift` und `Konfig/Pakete.storekit` passen. Aus Xcode gestartet laufen Käufe gegen die Testdatei, es fließt kein Geld. Echte Käufe brauchen das Apple Developer Program und angelegte Produkte in App Store Connect.
