# DRAG-005 · Garage, Renn-HUD und Akari RZ-T

**Windows** · ZIP vollständig entpacken. Einen alten Server auf Port 4176 beenden, dann **Start.cmd** doppelklicken oder in PowerShell im entpackten Ordner `node start.cjs` ausführen. [Normal](http://127.0.0.1:4176/) oder [Industrie-Demo](http://127.0.0.1:4176/?demo=1) im Browser öffnen. [Kurztest für Nico](START.txt) · [Vorher und nachher](Vergleich.pdf)

Der Node-Server benötigt keine Pakete. Falls nur der Windows-Launcher für Python 3 vorhanden ist, verwendet die Startdatei `py -3 -m http.server 4176 --bind 127.0.0.1`. Das Serverfenster offen lassen. Strg+C beendet den Server.

## Nicos Abnahme

1. **Ist das HUD im Fahren sofort lesbar?** Auf Foundry eine Runde ohne Ton fahren. Das Startsignal zeigt „Launch!“. Die weißen Striche begrenzen den Schaltbereich. Pfeil und Text fordern zum Schalten auf. Häkchen und „Perfect“ bestätigen eine gute Schaltung.
2. **Bleibt die gewünschte Silhouette in Renngröße erkennbar?** Den Wagen in der [Garage](Vergleich/005-Garage.png), [neben Mei](Vergleich/005-Grid.png) und [beim Schalten auf 360 px](Vergleich/005-HUD-360.png) ansehen. Die letzten beiden Bilder stammen direkt aus dem Spiel. Die [Zeichnungen und Maße](ART.md) dokumentieren die Konstruktion.

## Änderungen gegenüber DRAG-004

- Die bestehende Werkstatt hat eine beleuchtete Seitenansicht. Die montierten Teile stehen direkt darunter. Die nächste Strecke, der Gegner und die Preisgelder stehen in einem eigenen Bereich. In der [Vorschau](Vergleich/005-Preview.png) bleibt das eingebaute Teil mit Häkchen markiert. Daneben stehen die neue Auswahl und die Zeitdifferenzen für beide Distanzen.
- In `style.css` teilen sich Garage, Fahrt und Ergebnis die Palette, das 4-px-Raster, den Fokusrahmen und die Schriftstile. Warmes Orange markiert Aktionen, kühles Blau den Gegner, Mint eine bestätigte Schaltung. Die eingebettete Schrift Open Sans Condensed Bold ist lokal verfügbar. [Quelle und Lizenz](FONT-LICENSE.txt).
- Nur der Akari RZ-T wurde neu gezeichnet. Die blaue Seitenansicht, die getrennten Räder und die silberne Variante für ein Rennen mit identischen Modellen verwenden dieselben Achsen. ID, Fahrzeugwerte, vorhandene Ausrüstung und Garage bleiben erhalten.
- [Zieleinlauf](Vergleich/005-Line.png) und [Ergebnis](Vergleich/005-Finish.png) verwenden den DRAG-004-Ablauf mit 1,45 s Ausrollen nach der zweiten Zielzeit. Die Ergebniskarte setzt den Tastaturfokus auf Rematch. Esc überspringt die Präsentation. R oder Rematch rechnet ab und startet den nächsten Countdown. G oder Garage rechnet ab und kehrt zurück. Die Leertaste löst einen offenen Beleg auf der Karte ein. Nach Reload ist ein offener Beleg einmal in der Garage abholbar.
- Die Änderungen betreffen das isolierte Drag Lab. Rennphysik, Schaltfenster, Kamera, Tempo, Rivalen, Teilepreise, Auszahlungen und Crew-Regeln sind unverändert. Kein neues Tuning-System.

## Foundry · gleicher Lauf in beiden Builds

Chromium mit frischem Demo-Profil, RZ-T in Serie, 201 m gegen Mei. Leertaste bei 0, 2600, 6380, 9085 und 12790 ms ab Countdown. Reaktion 0,200 s, 60 Fuß 3,250 s ab Launch, Zieltempo 114 km/h. Die Eingaben wurden für die mobilen Bilder per Tap wiederholt.

| Build | RZ-T | Mei | Sieg | Test-Yen nach Abholung |
|---|---:|---:|---|---:|
| DRAG-004 | 11,500 s | 11,980 s | Spieler +0,480 s Vorsprung | ¥15.000 |
| DRAG-005 | 11,500 s | 11,980 s | Spieler +0,480 s Vorsprung | ¥15.000 |

[Ergebnisprotokolle](Vergleich/results.json) · [Performance-Rohdaten](Vergleich/performance.json)

### Performance

Chromium 156.0.8078.79 unter Linux, headless bei 1366 × 800, Ton aus, normale Bewegung. Drei Läufe je Build, Reihenfolge AB, BA, AB. Jeweils 16,4 s vom Countdown bis zur Ergebnisansicht. Keine Screenshots während dieser Messung. Der Browser gibt die Bildintervalle über `requestAnimationFrame` vor. Die Uhr für die Spieleingaben setzt die Tastenereignisse auf ihre Referenzzeitpunkte.

| Build | FPS je Durchlauf | Mittelwert | 95. Perzentil der Bildintervalle je Lauf | Intervalle über 25 ms |
|---|---|---:|---|---|
| DRAG-004 | 57,08 / 58,36 / 58,60 | 58,01 | je 16,8 ms | 44 / 26 / 20 |
| DRAG-005 | 57,20 / 57,56 / 58,85 | 57,87 | je 16,8 ms | 44 / 31 / 11 |

Die Differenz von 0,14 FPS liegt innerhalb der Streuung dieser wenigen Läufe. Die Werte beschreiben die Taktung der Browser-Callbacks in dieser Umgebung. Sie erlauben keine Aussage über Nicos Hardware. Nach der Messung wurde ausschließlich die Mindesthöhe des Links zum Profilwechsel außerhalb des Rennens von 43,5 auf 44 px korrigiert.

## Teststände und Rückfall

Ausgangspunkt ist der lokale Branch `drag-004-speed-finish` bei `5997b51`. Normal verwendet `kagehama:drag-lab:v2`, die Demo ausschließlich `kagehama:drag-lab:demo:v2`. Das Speicherschema und der Erstimport des alten Lab-v1-Stands bleiben erhalten. Die Demo beginnt nach Rin mit drei Autos, allen Teilen, Serienabstimmung und ¥0. Das Zurücksetzen betrifft nur das jeweils gewählte Testprofil.

Für den Rückfall den Server beenden und DRAG-004.zip separat starten. Beide Builds teilen sich pro Adresse und Browserprofil die bisherigen Teststände. Für getrennte Vergleiche ein zweites Browserprofil verwenden. Die SHA-256-Prüfsumme der unveränderten DRAG-004.zip lautet `228e5a67cfdf94d8276220e124f2107a5794fe969b616e59f668291354607285`.

## Bekannte Grenzen

- Der Speicher hängt an Browserprofil und Adresse. `localhost`, `127.0.0.1`, andere Ports und direkt geöffnete Dateien haben getrennte Speicher. In einem privaten Fenster kann Fortschritt beim Schließen verloren gehen.
- Offene Resultate bleiben mit beiden Gesamtzeiten erhalten. Die vollständige Zeitenkarte und ein laufender Versuch werden nach Reload nicht rekonstruiert.
- Nur einen Spieltab pro Profil verwenden. Veraltete Schreibversuche werden abgewiesen. Die Gerätezeit ist die einzige Uhr für die Crew.
- Windows und ein physisches Mobilgerät standen nicht zur Verfügung. Die Startdatei wurde geprüft, der Node-Server mit Chromium unter Linux ausgeführt. Der Mobiltest verwendet Touch-Emulation.

- Speed-Feinschliff ist ausdrücklich offen. Optik-Tuning und die Überarbeitung der anderen Fahrzeuge sind für spätere Schritte vorgesehen. Keine Messung auf einer echten iGPU.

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

Alternativ mit lokalem Chromium unter Linux `CHROMIUM_PATH=/usr/bin/chromium npm run drag:e2e`. Die Tests prüfen unter anderem das Öffnen des originalen DRAG-004-Belegs in `fixtures/drag004-pending-demo.json`, die v1-Übernahme, Bildraten, Abbruch, Reload, Skip, schnellen Rematch, einmalige Auszahlung, stumme Fahrt, reduzierte Bewegung und die Bedienung mit Tab und Enter sowie Touch bei 360 × 800. In diesem Build bestanden 41 Lab-Tests, 13 Browserläufe und 807 Projekttests.

Für die Vorher/Nachher-Bilder und die separate Laufzeitmessung im Repository ausführen.

```sh
node drag-lab/review.mjs /tmp/drag-review ../DRAG-004/index.html drag-lab/dist/index.html
node drag-lab/review.mjs /tmp/drag-review ../DRAG-004/index.html drag-lab/dist/index.html --perf
```

[Vergleichstafel der Fahrzeugzeichnungen](compare.html) · [Asset-Quellen](ART.md)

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
