# DRAG-003 · Ironworks

**Windows** · ZIP entpacken, **Start.cmd** doppelklicken oder im entpackten Ordner `node start.cjs` ausführen. Im Browser [Normal](http://127.0.0.1:4176/) oder [Demo](http://127.0.0.1:4176/?demo=1) öffnen. [Der kurze Testzettel](START.txt) führt in fünf Minuten durch Start, Reifenvergleich und Crew.

Node.js 24 wurde unter Linux getestet. Ohne Node verwendet die Startdatei bei vorhandenem Python-Launcher `py -3 -m http.server 4176 --bind 127.0.0.1`. Beide Varianten laufen nur lokal. Strg+C beendet den Server. Zuvor den DRAG-002-Server auf demselben Port beenden.

## Gegenüber DRAG-002

- Nach einem abgeholten Sieg über Rin öffnet **Garage → Ironworks** beide neuen Events. Die Garage bietet weiterhin den kostenlosen Dockyard an. Nori, Rin, Fahrzeugdesigns, Ampel, Eingaben, Schaltfenster und Schaltsperren bleiben wie zuvor.
- **Foundry** führt 201 m auf losem Untergrund gegen Mei im Hoshino Pico RS. **Mill straight** führt 402 m auf trockenem Asphalt gegen Kai im Hoshino Tora 85. Die Kulisse zeigt Schmelzwerk, Kran, Förderbrücken und Spurbegrenzungen. Das Ergebnis zählt nach **Collect**. Jeder Zieleinlauf bringt mindestens ¥7.000, ein Sieg im Industrieviertel insgesamt ¥15.000.
- Die Tuning-Vorschau rechnet mit den Strecken des gewählten Viertels. Zurück in die Garage geht es über **Garage**. Ein aktiver Versuch wird beim Verlassen abgebrochen. Die Leertaste oder die farbige Schaltfläche steuert Countdown, Launch, Hochschalten, Abholung und Rematch. **R** startet den Versuch vor der Abrechnung neu, solange kein Preisgeld offen ist.
- **Mill freight** ist nach Rin der zweite Auftrag. Es gibt weiterhin einen Slot und Test-Yen als einzige Währung. Die Demo beginnt nach Rin mit freier Teilewahl, drei Autos und leerer Kasse. Sie ist über den Link im Spiel erreichbar.

## Referenzläufe

Die Zeit ab Grün enthält 0,200 s Reaktion. Der Test schaltet jeweils im ersten 5-ms-Schritt ab 6.500 U/min. Die KI reagiert wie bei DRAG-002 nach 0,480 s und schaltet bei 6.500 U/min. Ihre Werte sind fest. Meis Pico hat 105 PS, 890 kg und Grip 48. Kai verwendet das feste Tora-Rivalenprofil mit 122 PS, 980 kg und Grip 50. Keine Anpassung an Auto, Teile, Geld oder bisherigen Erfolg.

| Serienwagen | 201 m Foundry | 402 m Mill straight |
|---|---:|---:|
| Hoshino Pico RS | 11,700 s | 15,970 s |
| Hoshino Tora 85 | 11,585 s | 15,980 s |
| Akari RZ-T | 11,500 s | 15,865 s |
| Fester Gegner | Mei 11,980 s | Kai 16,050 s |

**Balance** · Alle drei Serienwagen können beide Events ohne weiteren Kauf gewinnen. Auf 402 m bleiben dem Serien-Tora im Referenzlauf nur 70 ms. Kai ist bei gleicher Distanz 225 ms langsamer als Rin. Die zweite Strecke soll einen Abstimmungsvergleich direkt nach dem Boss ermöglichen.

Für den RZ-T bleiben im folgenden Vergleich jeweils alle anderen Teile serienmäßig.

| Änderung | 201 m | 402 m |
|---|---:|---:|
| Track Semi-Slicks | 10,800 s | 15,630 s |
| Short final drive | 11,495 s | 16,000 s |
| Long final drive | 11,485 s | 15,810 s |

Die Semi-Slicks gewinnen 700 ms auf dem losen Belag und 235 ms auf dem trockenen. Bei 0,750 s Reaktion verfehlt der Serien-RZ-T den kurzen Sieg mit 12,050 s. Zwischen kurzer und langer Übersetzung liegen auf 201 m nur 10 ms, auf 402 m dagegen 190 ms. Diese Zeiten kommen aus derselben Simulation wie die spielbaren Läufe. Für beide Spuren gilt auf der Foundry dieselbe Traktionsgrenze von 65 % des trockenen Werts plus 0,02 pro Grip-Punkt über 50 bzw. entsprechend weniger unter 50. Die übrigen Strecken behalten die trockene Kennlinie.

## Crew

| Wiederholbarer Auftrag | Zyklus | Netto | Nach 90 s | Nach 1 h | Grenze bei 8 h |
|---|---:|---:|---:|---:|---:|
| East Ward Detail | 30 s | ¥300 | ¥900 | ¥36.000 | ¥288.000 |
| Mill freight | 120 s | ¥1.800 | ¥0 | ¥54.000 | ¥432.000 |

Eine Auswahl zeigt die Konditionen. Erst die Bestätigung wechselt den Auftrag. Wechsel rechnet fertige Zyklen zum bisherigen Satz ab und verwirft den angefangenen Zyklus. Normale Abholung erhält den Rest. Am Acht-Stunden-Limit startet die nächste Frist ab Abholung. Die Crew benötigt kein Auto und erringt keine Rennsiege. Eine Uhrzeit vor der gespeicherten Zeit sperrt die Abholung.

## Spielstände und Rückfall

DRAG-003 basiert auf dem lokalen DRAG-002-Commit `d5d34fb`. Der erste normale Aufruf kopiert den validierten Stand aus `kagehama:drag-lab:v1` nach `kagehama:drag-lab:v2`. Der alte Schlüssel bleibt unverändert. Geld, Besitz, Teile, aktives Auto, Ergebnisse und Freischaltungen bleiben erhalten. Ein laufender Auftrag wird mit derselben Startzeit als East Ward Detail fortgeführt. Ein offener Sieg über Rin wird erst durch Abholung wirksam.

**Reset test save** setzt den normalen v2-Stand zurück. Bei vorhandenem v1-Stand verhindert ein Leerwert den automatischen Wiederimport. Die Demo liest und schreibt nur `kagehama:drag-lab:demo:v2`. **Restart demo** stellt ihren Ausgangszustand wieder her. Der echte KAGEHAMA-Save wird von keiner der beiden Seiten benutzt.

Für den Rückfall den Server beenden und DRAG-002.zip wie bisher starten. Beide Fassungen entwickeln ihren Fortschritt nach der ersten Übernahme getrennt.

## Bekannte Grenzen

- Der Speicher hängt an Browserprofil und Adresse. `localhost`, `127.0.0.1`, andere Ports und direkt geöffnete Dateien haben getrennte Speicher. In einem privaten Fenster kann Fortschritt beim Schließen verloren gehen.
- Offene Resultate bleiben mit beiden Gesamtzeiten erhalten. Die vollständige Zeitenkarte und ein laufender Versuch werden nach Reload nicht rekonstruiert.
- Nur einen Spieltab pro Profil verwenden. Veraltete Schreibversuche werden abgewiesen. Die Gerätezeit ist die einzige Uhr für die Crew.
- Windows und ein physisches Mobilgerät standen nicht zur Verfügung. Die Startdatei wurde geprüft, der Node-Server mit Chromium unter Linux ausgeführt. Der Mobiltest verwendet Touch-Emulation.

## Entwicklung und Prüfnachweis

Im Repository mit Node 24 ausführen.

```sh
npm install --no-package-lock
npm run drag:build
npm run drag:test
npx playwright install chromium
npm run drag:e2e
node drag-lab/dist/start.cjs
```

Alternativ für vorhandenes Chromium unter Linux `CHROMIUM_PATH=/usr/bin/chromium npm run drag:e2e`. Die Tests verwenden kontrollierte Uhren. Die drei Dateien unter `drag-lab/fixtures/` sind Browser-Exporte aus der unveränderten DRAG-002-HTML-Datei mit SHA-256 `8898bcc15f6afd7dcbb151fc2ecd7c9b798a979b4a1f0a37bb48546ed77429e3`. Sie decken den Zustand vor Rin, die offene Boss-Auszahlung und den Champion mit drei Autos ab.

Die bisherigen Prüfungen für Bildrate, Eingaben, Reset, Unterbrechung, Altstrecken und Auszahlung bleiben erhalten. Der erwartete Speicherschlüssel und die absichtlich unbekannte Testversion folgen dem neuen Schema. Die zusätzlichen Tests prüfen Referenzzeiten, Freischaltung, Übernahme, Auftragswechsel, Reload und getrennte Profile. [Fahrzeugquellen](ART.md) und [Vergleichstafel](compare.html) bleiben im Paket.
