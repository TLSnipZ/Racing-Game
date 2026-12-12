# DRAG-005B · Fahrzeug- und Streckengrafik

## Herkunft

Die beiden freigegebenen PNGs des Akari RZ-T aus DRAG-005A liegen bytegleich in `drag-lab/art`. Die erste Datei ist die Dreiviertelansicht, die zweite das Seitenprofil.

| Original | Datei im Repo | SHA-256 |
|---|---|---|
| RZ-T-Garage.png | rz-t-bay.png | `c988aab8ad1226d65d9639ec3343f3bbde87bd9bf0b327d14181335df6bc733e` |
| RZ-T-Profil.png | rz-t.png | `ca7e8e03dbae479329a78a20944ea926e8bfd4ba5bb46d4712006b87475beae4` |

Pico und Tora sind eigens mit der OpenAI-Bildgenerierung entworfene, fiktive Autos. Als Referenz für Werkstatt, Licht, Kamerawinkel und Finish diente die Garagenansicht aus DRAG-005A. Die beiden neuen Garagenbilder dienten jeweils als Vorlage für das zugehörige freigestellte Seitenprofil. Skyline, Werkhallen und Asphalt sind drei getrennt generierte Motive. Die neuen Bilder wurden in Originalauflösung als WebP mit Qualität 95 kodiert. Es wurden keine fremden Spielmodelle, Herstelleraufnahmen oder realen Markenlogos als Assets eingesetzt. Die Bilder sind zweidimensionale Renderstudien. Einzelne Details und Reflexionen können zwischen den Perspektiven abweichen.

Die fiktiven Namen und Fahrzeugdaten stammen aus dem KAGEHAMA-Katalog. Dessen bestehende Rechte bleiben unberührt. Für die neu erzeugten Bilder gelten die Nutzungsbedingungen des verwendeten OpenAI-Dienstes. Es werden keine Exklusivrechte oder Markenfreigaben zugesichert. Die Schriftlizenz steht in FONT-LICENSE.txt.

## Anker

Alle Profile sind 2172 × 724 Pixel groß und zeigen nach rechts. Koordinaten ab links oben, X der Nase an der rechten Außenkante. Die Länge in der letzten Spalte gilt für die eigene Spur auf Foundry bei 1366 × 800 und 100 % Zoom.

| ID | Radmitten X | Nabe Y | Radius des Felgenausschnitts | Boden Y | Nase X | Länge |
|---|---|---:|---:|---:|---:|---:|
| rz-t | 502 / 1689 | 531 | 124 | 682 | 2090 | 248 px |
| pico-rs | 434 / 1604 | 560 | 123 | 709 | 2028 | 217 px |
| tora-85 | 479 / 1647 | 510 | 145 | 687 | 2126 | 231 px |

`cars.ts` hält nur Grafikdaten. `sprites.ts` verankert die Silhouette an Nase und Reifenkontakt, schneidet beide Felgen im Speicher aus und setzt sie drehbar über feste Bremsscheiben und Sättel. Die Karosserie enthält die äußeren Reifenflanken. Die Öffnungen zwischen den Speichen entstehen über eine Helligkeitsmaske. Die obere Spur bleibt perspektivisch kleiner. Bei gleichem Modell bekommt nur der Rivale eine entsättigte Karosserie.

## Foundry

`foundry.ts` zeichnet die Ebenen beim Laden in separate Canvas-Puffer. Jeder Versatz folgt der Kamera aus `project`. Die Differenz von ursprünglicher und aktueller X-Position der Startlinie ergibt die zurückgelegte Kamerastrecke in Bildkoordinaten. So gilt die gleiche Abbildung bei gestauchtem Rennabstand, beim Überqueren der Messlinie und im Ausrollen.

| Ebene | Faktor |
|---|---:|
| Himmel und Skyline | 0,018 |
| Hallen, Rohrbrücken und Türme | 0,28 |
| Zaun, Leuchten und hintere Planke | 0,64 |
| Asphalt und Fahrbahnmarkierungen | 1,00 |
| Vordere Leitplanke und Reflektoren | 1,36 |

Die Ränder von Himmel und Asphalt sind gespiegelt, die Hallen haben außen transparenten Abstand. Nur der gemeinsame Texturursprung wird auf physische Pixel gerundet. Die Messlinie bleibt auf der unveränderten Projektion. Bei reduzierter Bewegung ruhen die Texturen, Markierungen und Messlinien laufen weiterhin mit der Strecke. Mill Straight und Dockyard verwenden ihren bisherigen Streckenrenderer.

Weitere Autos benötigen eine Garagenansicht und ein Seitenprofil, einen Ankersatz in `cars.ts` und die Zuordnung in `sprites.ts`. Die Farben der Bremssättel und die Speichenmaske am Original prüfen. Tafel und Fuhrparktest ergänzen. Die Fahrwerte bleiben im Fahrzeugkatalog.
