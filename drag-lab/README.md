# DRAG-005B · Drei Starter und Foundry

**Windows** · ZIP vollständig entpacken, einen alten Testserver auf Port 4176 beenden, **Start.cmd** doppelklicken und das Fenster offen lassen. Alternativ im entpackten Ordner `node start.cjs` ausführen. [Industrie-Demo](http://127.0.0.1:4176/?demo=1) oder [Normalspiel](http://127.0.0.1:4176/) öffnen. Strg+C beendet den Server. Node 24 genügt, alternativ nutzt die Startdatei den Windows-Launcher für Python 3.

[Kurztest](START.txt) · [Fuhrpark in Spielgröße](Fuhrpark.png) · [A/B-Clip](Foundry-AB.mp4) · [Herkunft und Ankerpunkte](ART.md)

## Was sich geändert hat

Die drei Starter verwenden in der Garage je ein Dreiviertelbild und im Rennen je ein Seitenprofil mit rotierenden Felgen. Die RZ-T-Originalbilder aus dem freigegebenen DRAG-005A-Paket sind unverändert in der Spielseite enthalten. Die Fahrzeug-IDs, Werte, Teile und bestehenden Testprofile gelten weiter. Die Demo startet nach Rin mit drei Autos, allen Teilen, Serienabstimmung und ¥0.

Foundry verwendet fünf Ebenen, deren Bewegung aus derselben Projektion wie die Messlinie folgt. Die nahe Planke bewegt sich schneller als der Asphalt. Der Zaun und die Hallen laufen langsamer, die Skyline bewegt sich wenig. Das System übernimmt die Einstellung für reduzierte Bewegung. Über die Taste neben dem Ton lässt sie sich umschalten. An Startampel, Schaltfenstern, Auswertung und Ausrollen ändert sich dabei nichts. Mill Straight und Dockyard behalten ihre bisherigen Kulissen.

## Abnahme auf Foundry

Serien-RZ-T gegen Mei, 201 m. Leertaste bzw. Tap bei 0, 2600, 6380, 9085 und 12790 ms ab Countdown. Der gleiche Vergleich lief mit beiden ausgelieferten HTML-Dateien auf Desktop und bei 360 × 800 mit emuliertem Touch.

| Build | RZ-T | Mei | Sieger | Auszahlung |
|---|---:|---:|---|---:|
| DRAG-005 | 11,500 s | 11,980 s | Spieler mit 0,480 s Vorsprung | ¥15.000 |
| DRAG-005B | 11,500 s | 11,980 s | Spieler mit 0,480 s Vorsprung | ¥15.000 |

Im zusätzlichen Fuhrparktest erhielten auch Pico und Tora exakt die RZ-T-Eingaben. In beiden Browsergrößen gewann der Pico mit 11,710 s, der Tora mit 11,590 s. Der Referenztest weiter unten schaltet stattdessen für jedes Auto nach Drehzahl. Die Ergebnisse können daher um einige Millisekunden abweichen.

Der stumme A/B-Clip zeigt die echten Canvas-Bilder übereinander. Die Zeit läuft ab 2,3 s nach Beginn des Countdowns mit 30 Bildern pro Sekunde. Die Kopfzeilen zeigen Tempo und Uhr aus dem HUD. Beim Ausrollen bleibt der gewertete Zielwert stehen. Für den Clip werden die Bilder einzeln mit einer Testuhr aufgenommen. Die echte Bildrate wurde separat gemessen.

### Performance

Linux-Cloud-VM mit Intel Xeon Platinum 8370C, CPU-Kontingent entsprechend zwei Kernen. Chromium 156.0.8078.79 headless, 1366 × 800, Ton aus, normale Bewegung. Je drei Läufe pro Build in der Reihenfolge AB, BA, AB über jeweils 16,4 s, vom Countdown bis zur Ergebnisansicht. Die Eingaben hatten feste Zeitstempel. Während der Messung wurden keine Bilder aufgenommen.

| Build | FPS je Lauf | Mittelwert | 95. Perzentil der Bildintervalle | Intervalle über 25 ms |
|---|---|---:|---|---|
| DRAG-005 | 57,63 / 59,15 / 58,91 | 58,56 | je 16,8 ms | 25 / 12 / 13 |
| DRAG-005B | 59,45 / 58,24 / 58,42 | 58,70 | je 16,8 ms | 8 / 8 / 8 |

Die Differenz liegt innerhalb der Streuung. Gemessen wurden Browser-Callbacks über requestAnimationFrame. Die Zahlen erlauben keine Aussage über Nicos Hardware oder die Ladezeit. [Messwerte](Checks/performance.json) · [Vergleich](Checks/results.json) · [Fuhrparktest](Checks/fleet.json)

### Prüfungen und Grenzen

- 42 Lab-Tests, 13 Playwright-Tests und 807 Projekttests bestanden. Zusätzlich alle drei Wagen auf Desktop und bei 360 px mit Touch-Emulation von der Garage über das Ziel bis zum Rematch gefahren. Das Canvas-Bild im Countdown und nach dem Rematch entsprach jeweils pixelgenau der Startaufstellung.
- Geprüft wurden unter anderem die Kameraposition, beide Durchfahrten, Ausrollen, Skip, schneller Rematch, Reload, Unterbrechung, reduzierte Bewegung, gespeicherte Belege und einmalige Auszahlung. Die lokale Startprüfung unter Linux umfasste Normalspiel, Demo und compare.html.
- Die Fahrzeugbilder sind zweidimensional. Lackreflexe sind fest im Bild, die Speichenmasken vereinfachen kleine Details. Die Hallengruppe wiederholt sich auf der Strecke. Der Clip zeigt den Rennbereich ohne die darüberliegende Ergebniskarte. [Finish im Spiel](Checks/005B-Finish.png)
- Windows, physisches Handy und iGPU wurden nicht getestet. Nicos Einschätzung zum Speedgefühl bleibt offen. Kein Optik-Tuning in diesem Stand.

## Teststände und Rückfall

Ausgangspunkt ist der lokale Branch `drag-005-premium-hud` bei `3c721f0`. Normal verwendet `kagehama:drag-lab:v2`, die Demo ausschließlich `kagehama:drag-lab:demo:v2`. Das Speicherschema und der Erstimport des alten Lab-v1-Stands bleiben erhalten. Die Testprofile sind getrennt. Nur einen Spieltab pro Profil verwenden. Ein offener Beleg überlebt den Reload, ein laufendes Rennen wird abgebrochen.

Für den Rückfall den Server beenden und DRAG-005.zip separat starten. Beide Builds teilen sich pro Adresse und Browserprofil die bisherigen Teststände. Für getrennte Vergleiche ein zweites Browserprofil verwenden. Die SHA-256-Prüfsumme der unveränderten DRAG-005.zip lautet `4693426325f5d5bc86662b67dea879215fa4d3ed902b123a1226372ee1af39be`.

## Entwicklung

Im Repo mit installiertem Node 24, Projektabhängigkeiten und Playwright-Chromium ausführen. Für einen Systembrowser bei Bedarf CHROMIUM_PATH setzen. Zur Aufnahme des Clips wird FFmpeg mit libx264 benötigt.

```sh
npm run drag:build
npm run drag:test
npm run drag:e2e
npm test
node drag-lab/fleet.mjs /tmp/fleet
node drag-lab/review.mjs /tmp/review ../DRAG-005/index.html drag-lab/dist/index.html
node drag-lab/review.mjs /tmp/review ../DRAG-005/index.html drag-lab/dist/index.html --perf
node drag-lab/motion.mjs /tmp/clip ../DRAG-005/index.html drag-lab/dist/index.html
```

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
