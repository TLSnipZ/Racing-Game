# DRAG-007A · Zwei Street-Setups für den Akari RZ-T

Beide Autos verwenden den Serien-Turbo ohne Response Boost. Optik spielt für die Messung keine Rolle. Im Spiel kostet das Training auf allen drei Strecken nichts. Die Demo hat beim ersten Start alle Leistungsteile im Besitz.

| Setup | Reifen | Achse | ECU | PS | Grip | kg | Kauf aus Serie |
|---|---|---|---|---:|---:|---:|---:|
| A · Start | Wide Street | Short final drive | Serie | 155 | 63 | 1.196 | ¥16.500 |
| B · Durchzug | Street Sport Tires | Long final drive | Balanced | 164 | 59 | 1.180 | ¥20.500 |

## Gleiche Tastendrücke

Zeit ab Beginn des Countdowns in Millisekunden. Start bei 0, Launch bei 2.600, Schalten bei 5.500, 8.000 und 11.000. Auf der langen Strecke zusätzlich bei 15.000. Der kurze Lauf ist zu diesem Zeitpunkt bereits beendet. Die Reaktion beträgt immer 0,200 s und ist in der Gesamtzeit enthalten. Die 60 Fuß beginnen beim Anfahren. Das Zieltempo ist wie im Spiel gerundet.

| Strecke | Setup | 60 Fuß | Gesamt | Zieltempo | Schaltungen |
|---|---|---:|---:|---:|---|
| Foundry 201 m | A | 3,005 s | **11,055 s** | 111 km/h | gut, spät, spät |
| Foundry 201 m | B | 3,085 s | 11,670 s | 109 km/h | dreimal früh |
| Mill Straight 402 m | A | 2,520 s | 16,820 s | 130 km/h | dreimal spät, gut |
| Mill Straight 402 m | B | 2,530 s | **16,000 s** | 141 km/h | spät, dreimal früh |

A gewinnt auf Foundry 0,080 s auf den ersten 60 Fuß. Die restliche Differenz entsteht unter anderem, weil der frühe erste Tastendruck zur kurzen Achse passt. Auf Mill bleiben davon nur 0,010 s Startvorsprung. Bei hohem Tempo begrenzt die kurze Achse den Durchzug. B hat zusätzlich neun PS und 16 kg weniger Masse. Die festen Eingaben lösen auf Mill bei beiden vier Schaltvorgänge aus.

## Kontrolllauf mit gleichem Schaltpunkt

Hier schaltet die Simulation jeweils bei 6.500 U/min. Diese Messung entspricht der Werkstattprognose. Der Schaltzeitpunkt unterscheidet sich jetzt zwischen den Setups.

| Strecke | A | B | Schaltungen A / B |
|---|---:|---:|---:|
| Foundry | **10,925 s** | 11,040 s | 3 / 2 |
| Mill Straight | 15,875 s | **15,455 s** | 4 / 3 |

Die kurze Achse braucht auf Mill den fünften Gang. Ein perfekter Gangwechsel unterbricht den Vortrieb für 120 ms. Der zusätzliche Wechsel erklärt nur einen Teil des Rückstands. Allein der Achswechsel von Short auf Long beim Serienwagen verbessert Mill von 16,000 auf 15,810 s. Die neue Zwischenstufe Street 0.94 erreicht mit Wide Street und Serien-ECU 10,940 s auf Foundry und 15,765 s auf Mill.

## Was die Teile bewirken

- Wide Street ist ein breiterer Radsatz im Reifenslot. Er bringt zwölf Grippunkte und 16 kg Zusatzgewicht. Die vorhandenen Street Sport Tires und Semi-Slicks behalten ihre Werte und Preise.
- Street 0.94 reduziert die Geschwindigkeit je Gang um sechs Prozent. Der Kraftfaktor sinkt von 1,06 bei niedrigem Tempo auf 0,88 bei hohem Tempo. Der Übergang nutzt dieselbe Geschwindigkeitskurve wie die vorhandenen Achsen. Es gibt keinen streckenabhängigen Teilebonus.
- Balanced ECU aus dem Teilekatalog kostet ¥8.000 und addiert sechs Prozent der Serienleistung. Pico und Tora sind Sauger, der RZ-T ist ein Turbo. Nur beim RZ-T bleibt der vorhandene Boost-Slot verfügbar. ECU und Boost addieren ihre Zuschläge auf die gleiche Serienbasis.

Beispiel für einen misslungenen ECU-Wechsel auf Foundry mit sonst serienmäßigem RZ-T. Bei Eingaben nach 0, 2.600, 6.380, 9.385 und 12.790 ms bleiben die ersten 60 Fuß bei 3,250 s. Mit ECU wird der zweite Wechsel spät. Die Gesamtzeit steigt von 11,495 auf 11,525 s. Bei passend gesetzten Wechseln kann die ECU auch auf Foundry helfen.

## Reproduktion

Die Vergleichstabelle im Trainingsziel zeigt You links und die gespeicherte Reference rechts. Die große Anzeige darüber vergleicht weiterhin mit dem Rivalen. Die beigefügten Bilder zeigen B gegen die gespeicherte Referenz A.

Im Quellrepo laufen die Messungen mit npm run drag:test. Für den Browservergleich aus dem Repo-Stamm npm run drag:build, node drag-lab/pages.cjs und node drag-lab/street-check.mjs ausführen. CHROMIUM_PATH kann auf ein lokal installiertes Chromium zeigen. SHOTS legt bei Bedarf den Ausgabeordner fest. Der Browser lädt ausschließlich die lokale Datei.
