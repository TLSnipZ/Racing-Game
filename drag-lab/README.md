DRAG-008A · [Crew, Builds und Veröffentlichungsregeln](RELEASES.md)

# DRAG-005E · Dockyard, Foundry und Mill Straight

[Normalstart](https://tlsnipz.github.io/Racing-Game/) · [Dockyard](https://tlsnipz.github.io/Racing-Game/?demo=1&track=dockyard) · [Foundry](https://tlsnipz.github.io/Racing-Game/?demo=1&track=foundry) · [Mill Straight](https://tlsnipz.github.io/Racing-Game/?demo=1&track=mill)

Die drei Direktlinks wählen ein vorhandenes Event im selben Demo-Profil vor. „Enter strip“ öffnet die Strecke. Einen offenen Beleg zuerst abholen. Die Demo beginnt nach Rin mit drei Autos und allen Teilen. Normal verwendet weiterhin `kagehama:drag-lab:v2`, die Demo ausschließlich `kagehama:drag-lab:demo:v2`. Der Parameter track hat im Normalspiel keine Wirkung.

## Strecken

- Dockyard bietet 201 und 402 m. Auf den rot-weißen Portalkran folgen der Lotsenturm und zwei Auslegerkräne am Ziel.
- Foundry führt über 201 m an Sägezahnhallen, dem offenen Stahlabguss und einem Hochofen vorbei.
- Mill Straight führt über 402 m von den Betonsilos über die Förderbrücke zu den blau-weiß-roten Zielsilos.

[Herkunft und Renderer](ART.md) · [Bedienung](START.txt)

## Tests und Pages-Build

Quelle ist der lokale DRAG-005B-Commit `36021e1`. Für die Pages-Datei sind Node 24, die Projektabhängigkeiten und zusätzlich sharp 0.35.5 erforderlich. Die Vergleichsläufe brauchen Chromium und FFmpeg mit libx264. CHROMIUM_PATH kann auf einen Systembrowser zeigen. Die Messung separat ohne laufende Aufnahme ausführen.

```sh
npm run drag:build
node drag-lab/pages.cjs
npm run drag:test
npm run drag:e2e
git show 71d22af:pages-drag-005b/index.html > /tmp/previous.html
node drag-lab/track-check.cjs /tmp/track
node drag-lab/track-check.cjs /tmp/track --touch
node drag-lab/track-review.mjs /tmp/clips /tmp/previous.html drag-lab/dist/pages/index.html
node drag-lab/track-review.mjs /tmp/perf /tmp/previous.html drag-lab/dist/pages/index.html perf
```

Der bestehende Pages-Workflow auf main veröffentlicht nur den Ordner pages-drag-005b. Sein Name bleibt für den Workflow erhalten. Die einzige dort benötigte Datei kommt aus drag-lab/dist/pages/index.html. Nach der Veröffentlichung prüft `node drag-lab/track-check.cjs /tmp/live --public` die öffentliche Seite mit einem temporären Browserprofil und gleicht die ausgelieferten Bytes mit der lokalen Datei ab.

Die Clips zeigen dieselben Eingaben im Serien-RZ-T mit 30 Bildern pro Sekunde ab 2,3 s nach Countdown-Start. Die Kopfzeilen übernehmen Tempo und Zeit aus dem Spiel. Die Aufnahmen zeigen das Canvas ohne die darüberliegenden HTML-Elemente. Die separate Prüfung der vollständigen Seite umfasst die Ergebnisanzeige und den Rematch.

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
