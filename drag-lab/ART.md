# DRAG-005E · Fahrzeug- und Streckengrafik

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

## DRAG-005E · Strecken

Die neuen Motive stammen aus der OpenAI-Bildgenerierung für diesen Build. Die WebP-Datei `sky.webp` enthält drei separate Nachtpanoramen. Die transparenten Objektbögen `dock.webp`, `steel.webp` und `mill.webp` liefern jeweils sechs freigestellte Strukturgruppen. Alle vier Bögen sind mit Qualität 91 kodiert. Das Straßenmaterial stammt aus DRAG-005B. Schienen, Leuchtkegel, Zäune, Reflektoren, Schilder und Markierungen entstehen im Canvas. Die früheren Bilder halls.webp und skyline.webp sind im neuen Build nicht enthalten.

`tracks.ts` verbindet Ausschnitte mit Positionen als Anteil der Messstrecke, Größe und Bodenhöhe. Die Sequenz hat einen Anfang und ein Ende. Ein kurzer Lauf im Dockyard verwendet weniger Zwischenobjekte als die lange Variante. Die Position eines Bauwerks ergibt sich aus seiner projizierten Streckenposition abzüglich des Kamerawegs, multipliziert mit dem Tiefenfaktor und verschoben um den Bezugspunkt im Bild.

| Ebene | Faktor |
|---|---:|
| Himmel und Skyline | 0,021 |
| Dockyard · Container, Kräne, Schiffe | 0,180 |
| Foundry · Hallen, Rohrbrücken und Öfen | 0,230 |
| Mill Straight · Silos und Förderbänder | 0,172 |
| Beleuchtung, Zaun und hintere Planke | 0,610 |
| Asphalt und Markierungen | 1,000 |
| Vordere Leitplanke und Reflektoren | 1,360 |

Die Panoramen haben Überstand. Die synchron wiederholten Puffer für Straße und Leitplanken haben ganzzahlige Abmessungen, einen gemeinsamen gerundeten Ursprung je Ebene und bündige Kanten. Das Asphaltmuster wechselt an der Naht die Richtung. Der Streckenname auf Höhe der hinteren Leitplanke bleibt im Bild und blendet vor dem Zielpfosten aus. Fahrzeuge und Messlinien folgen der unveränderten Projektion in `presentation.ts`. Die Einstellung für reduzierte Bewegung hält die dekorativen Ebenen an und dämpft die Textur des weiterhin weltfesten Asphalts.

## DRAG-006B / Style

The original 005E photos, cutouts, track imagery and wheel anchors stay
unchanged. No additional image files or third-party models are required.
The canvas compositor in finishers.ts derives paint coverage from the
model's hue and local exclusions. It keeps the neutral component of each
pixel and recolours the chromatic component so specular highlights survive.
The five independently selectable changes are generated at menu time.
Wheel ellipses and sill paths use half-resolution source coordinates. The
race projection uses cars.ts for both hubs and the contact plane, even
with the body lowered. Signature graphics use axle-relative coordinates
and each body's paint mask. The garage uses a separate projection of
the same pattern. These are 2D composites, not editable 3D geometry.
The player sprite is cached in sprites.ts, separate from rival liveries.

To verify from the repository root, run npm run drag:build, then
node drag-lab/pages.cjs, npm run drag:test and npm run drag:e2e.
Set CHROMIUM_PATH to a local Chromium executable if needed. Run
node drag-lab/practice-check.mjs and node drag-lab/style-check.mjs
against the packaged file. SHOTS can name an output directory for
the latter. Both accept --public after deployment.
