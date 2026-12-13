# DRAG-007B · Akari RZ-T

Die zwei Leistungs-Setups nutzen dieselbe Serien-ECU und dasselbe erleichterte Interieur. Die Simulation verwendet weder Streckenboni für Teile noch abweichende Gegnerwerte. Die bewährte 007A-Achsübersetzung und die neue Gangabstufung sind voneinander unabhängig.

| Merkmal | A · 201 m Grip | B · 402 m Top End |
|---|---|---|
| Reifen | Drag slicks | Track Semi-Slicks |
| Achse | Stock | Long final drive |
| ECU | Stock | Stock |
| Turbo | Response boost | Big-Frame Turbo |
| Gangabstufung | Close five | Drag five |
| Gewichtsteil | Lightweight Interior Kit | Lightweight Interior Kit |
| PS / Grip / kg | 189 / 75 / 1.135 | 217 / 68 / 1.130 |
| Kauf aus Serie | ¥83.000 | ¥112.500 |

Beide zusammen kosten im Normalspiel ¥182.000, weil das Interieur nur einmal gekauft wird. In der frischen Demo sind die Teile vorhanden.

## Individuelle Schaltpunkte

Die Reaktion beträgt 0,200 s und ist in der Gesamtzeit enthalten. Die 60 Fuß laufen ab dem Losfahren. Je Kombination wurden Schaltschwellen von 6.100 bis 6.800 U/min in 50er-Schritten verglichen. Gezeigt ist der schnellste gemessene Versuch mit ausschließlich guten Schaltungen. Das ist keine Garantie für einen manuellen Lauf.

| Strecke | Setup | 60 Fuß | Gesamt | Zieltempo | Schaltschwelle |
|---|---|---:|---:|---:|---:|
| Foundry 201 m | A | 2,805 s | **10,245 s** | 123,60 km/h | 6.750 |
| Foundry 201 m | B | 2,920 s | 10,490 s | 127,99 km/h | 6.750 |
| Mill Straight 402 m | A | 2,395 s | 14,650 s | 154,58 km/h | 6.700 |
| Mill Straight 402 m | B | 2,455 s | **14,305 s** | 165,08 km/h | 6.750 |

Auf Foundry nimmt A dem zweiten Wagen schon auf den ersten 60 Fuß 0,115 s ab. Der größere Turbo von B baut die Leistung später auf. Wenn im ersten Gang mehr Radkraft anliegt, als der Reifen übertragen kann, entsteht Schlupf. Das hängt vom verfügbaren Grip und der tatsächlichen Leistungsabgabe ab. B ist beim Überqueren der Linie schneller, holt den Rückstand aber erst auf der langen Strecke auf.

Auf Mill schaltet A viermal, B nur zweimal. Mit den längeren Gängen kann B den dritten Gang bis zum Ziel nutzen. Bei exakt 6.500 U/min wie in der Werkstatt bleibt der Gewinnerwechsel bestehen. Auf Foundry lauten die Zeiten A 10,260 s und B 10,535 s, auf Mill A 14,660 s und B 14,395 s.

## Identische Tastendrücke

Alle Zeiten für die Tastendrücke sind Millisekunden seit dem Start des Countdowns. Die feste Folge beginnt bei 0 und 2600. Geschaltet wird bei 5500, 8000 und 11000, auf Mill zusätzlich bei 15000.

| Strecke | Setup | 60 Fuß | Gesamt | Zieltempo |
|---|---|---:|---:|---:|
| Foundry | A | 2,805 s | **10,660 s** | 115,42 km/h |
| Foundry | B | 2,920 s | 12,415 s | 90,96 km/h |
| Mill | A | 2,385 s | 15,970 s | 146,67 km/h |
| Mill | B | 2,455 s | **15,640 s** | 135,81 km/h |

Die feste Folge schaltet B auf Foundry dreimal zu früh. Auf Mill verliert A Zeit am Begrenzer und B schaltet zuletzt unnötig hoch. Deshalb unterscheiden sich die Abstände und Zielgeschwindigkeiten vom Versuch mit angepassten Schaltpunkten.

## Eingaben für die angepassten Läufe

Nach 0 und 2600 folgen die jeweiligen Schaltungen.

| Strecke | A | B |
|---|---|---|
| Foundry | 5525, 7100, 9045, 12260 | 7080, 11450 |
| Mill Straight | 4690, 6115, 8030, 11190 | 5675, 10045 |

Zur Reproduktion aus dem Quellrepo npm run drag:build und node drag-lab/pages.cjs ausführen. Danach node drag-lab/sport-check.mjs für die feste Folge ausführen und für die angepassten Läufe --timed anhängen. CHROMIUM_PATH kann auf ein lokal installiertes Chromium zeigen. Die Screenshots zeigen B neben dem Referenzlauf A. Die Zeitkarte rundet das Zieltempo auf ganze km/h.
