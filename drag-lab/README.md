# DRAG-004 · Speed & Finish

**Windows** · ZIP entpacken, **Start.cmd** doppelklicken oder im entpackten Ordner `node start.cjs` ausführen. Im Browser [Normal](http://127.0.0.1:4176/) oder [Demo](http://127.0.0.1:4176/?demo=1) öffnen. [Testzettel für Nico](START.txt).

Node.js 24 wurde unter Linux getestet. Ohne Node verwendet die Startdatei bei vorhandenem Python-Launcher `py -3 -m http.server 4176 --bind 127.0.0.1`. Zuvor den DRAG-003-Server auf demselben Port mit Strg+C beenden.

## Foundry im direkten Vergleich

Im ZIP liegt der [synchrone Vergleich](Vergleich/Foundry-AB.mp4). Beide Einzelclips zeigen die letzten 3,5 Sekunden vor dem Spielerziel und rund 2,5 Sekunden danach. Sie sind aus Chromium-Einzelbildern mit einer kontrollierten Uhr bei 30 Bildern pro Sekunde zusammengesetzt, ohne Ton. Die Spielzeit läuft in beiden Aufnahmen gleich schnell.

| Demo · RZ-T Serie · 201 m | Spieler | Mei | Sieger | Abrechnung |
|---|---:|---:|---|---:|
| [DRAG-003](Vergleich/Foundry-003.mp4) | 11,500 s | 11,980 s | Spieler | ¥15.000 |
| [DRAG-004](Vergleich/Foundry-004.mp4) | 11,500 s | 11,980 s | Spieler | ¥15.000 |

Zeitpunkte der Leertaste ab Countdown in Millisekunden. Start 0, Launch 2600, Hochschalten bei 6380, 9085 und 12790. Die Reaktion beträgt 0,200 s. Der RZ-T braucht 3,250 s ab Launch für 60 Fuß und erreicht 114 km/h im Ziel. Die Auszahlung wird nach der Aufnahme über die Leertaste geprüft. Die beiden JSON-Protokolle im Ordner Vergleich enthalten die tatsächlichen Ergebnisse. Bei manueller Eingabe variieren die Zeiten.

## Was sich geändert hat

- Die Straße, Leitplanken, Lichtmasten und die Skyline folgen der Fahrt mit abgestuften Geschwindigkeiten. Die Räder drehen sich nach der Fahrstrecke. Die sichtbare Drehung pro Bild bleibt unter einer halben Speichenperiode, um den Rückwärts- und Stillstandseffekt zu vermeiden.
- Der Pfeil neben dem Lautsprecher schaltet weniger Bewegung ein. Die Voreinstellung folgt der Systempräferenz. Die Umgebung steht dann still und die Karte erscheint ohne Einblendeffekt. Autos, Messlinie, Ampel und Schaltsignale bleiben sichtbar. Die Wahl gilt für diese Sitzung.
- Der Lautsprecher startet per Klick eine lokal synthetisierte Mischung aus drehzahl- und lastabhängigem Motor, Schaltimpuls und gefiltertem Fahrgeräusch. Er schaltet sie auch wieder aus. Keine Samples oder Downloads.
- In DRAG-003 endete die gezeichnete Strecke an der begrenzten Messdistanz. Das Schachbrett begann an der Nase und nach dem zweiten Zieleinlauf stoppte die Animation. Jetzt deckt sich die Mitte der Ziellinie mit der Messposition. Beide Nasen und die Linie verwenden dieselbe Projektion. Bei weiten Abständen bleiben beide Wagen im Bild.
- Der bisherige Lauf entscheidet allein über die Zeiten. Die 60-Fuß-Messung protokolliert den ersten 5-ms-Schritt ab 18,288 m und zieht die Reaktionszeit ab. Der Starthinweis erscheint nur, wenn der Spieler nach dem Launch schneller war und durch die längere Reaktion verloren hat.
- Sobald der Spieler im Ziel ist, fährt der vorhandene Simulator einen noch ausstehenden Gegnerlauf zu Ende. Die Kamera spielt diese Schritte ab und lässt beide Wagen nach der zweiten Zielzeit noch 1,45 s ausrollen. Liegt der Gegner vorn, kann der Spieler bis zum eigenen Ziel weiter schalten. Abbruch vor dem Spielerziel hinterlegt kein Ergebnis.
- Der Ergebnisbeleg wird einmal vor der Präsentation geschrieben. **Esc / Skip** überspringt den Rest. **R / Rematch** und **G / Garage** lösen einen offenen Beleg beim Verlassen ein. **Leertaste / Collect** löst ihn auf der Karte ein. Nach Reload lässt sich ein noch offener Beleg einmal in der Garage abholen.

## Teststände und Rückfall

Ausgangspunkt ist `drag-003-industrial` bei `44df022`. Das v2-Schema bleibt unverändert. Normal verwendet `kagehama:drag-lab:v2`, die Demo ausschließlich `kagehama:drag-lab:demo:v2`. Der bestehende Erstimport aus dem v1-Teststand bleibt erhalten. Der Live-Spielstand ist unbeteiligt.

Für den Rückfall den Server beenden und DRAG-003.zip separat entpacken und starten. Beide Builds teilen sich pro Adresse und Browserprofil dieselben Teststände. Für getrennte Vergleiche ein zweites Browserprofil verwenden. Die Demo beginnt nach Rin mit drei Autos, allen Teilen, Serienabstimmung und ¥0. **Restart demo** löscht nur den Demo-Fortschritt.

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

Alternativ für vorhandenes Chromium unter Linux `CHROMIUM_PATH=/usr/bin/chromium npm run drag:e2e`. Die Tests verwenden kontrollierte Uhren. Die drei DRAG-002-Fixtures prüfen weiterhin die v1-Übernahme. `fixtures/drag003-pending-demo.json` stammt aus dem unveränderten DRAG-003-Build und enthält den noch offenen Foundry-Beleg. Die Browserprüfungen verwenden frische Profile und sperren Fremdzugriffe auf Web Storage.

Zum Reproduzieren der Aufnahmen nach dem Build im Repository ausführen.

```sh
node drag-lab/capture.mjs ../DRAG-003/index.html /tmp/take003
node drag-lab/capture.mjs drag-lab/dist/index.html /tmp/take004
diff /tmp/take003/result.json /tmp/take004/result.json
```

Die Regression umfasst unterschiedliche Bildraten, Neustart und Unterbrechung, Sieger und Zeiten, 5 ms Differenz, Gleichstand, große Abstände, Skip, schnellen Rematch, Reload, Sichtbarkeitswechsel, reduzierte Bewegung, Auszahlung, Demo-Trennung und Audio-Signal. Zusätzlich wurde im lokalen Chromium ein echter zweiter Tab im selben Fenster geöffnet und der Wechsel von sichtbar zu verborgen und zurück geprüft. Klang über Lautsprecher und tatsächliche Touch-Hardware bleiben für den Spieltest offen.

[Fahrzeugquellen](ART.md) und [Vergleichstafel](compare.html) bleiben im Paket.

## Unveränderte Referenzdaten aus DRAG-003

### Referenzläufe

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

### Crew

| Wiederholbarer Auftrag | Zyklus | Netto | Nach 90 s | Nach 1 h | Grenze bei 8 h |
|---|---:|---:|---:|---:|---:|
| East Ward Detail | 30 s | ¥300 | ¥900 | ¥36.000 | ¥288.000 |
| Mill freight | 120 s | ¥1.800 | ¥0 | ¥54.000 | ¥432.000 |

Eine Auswahl zeigt die Konditionen. Erst die Bestätigung wechselt den Auftrag. Wechsel rechnet fertige Zyklen zum bisherigen Satz ab und verwirft den angefangenen Zyklus. Normale Abholung erhält den Rest. Am Acht-Stunden-Limit startet die nächste Frist ab Abholung. Die Crew benötigt kein Auto und erringt keine Rennsiege. Eine Uhrzeit vor der gespeicherten Zeit sperrt die Abholung.
