# Fahrzeugzeichnungen · DRAG-002

## Herkunft und Nutzung

Die SVG-Seitenansichten sind eigens für diesen Prototyp mit Vektorpfaden, Verläufen und geometrischen Details in `drag-lab/cars.ts` erstellt. Dachlinien, Scheiben, Scheinwerfer, Schürzen, Spiegel, Flügel, Felgen und Bremsen sind dort als editierbare Formen definiert. Es wurden keine fremden Bilder, Herstellerfotos, Logos, Spieldaten oder 3D-Modelle als Grafikquellen verwendet. Die Vergleichstafel ist eine Browserdarstellung derselben Formen.

Fiktive Namen, Fahrzeug-IDs und Fahrzeugdaten stammen aus dem bestehenden KAGEHAMA-Projekt, insbesondere `src/data/starters.ts`. Die vorhandenen Rechte an diesen Projektinhalten bleiben beim jeweiligen Rechteinhaber. Für die neuen Fahrzeugzeichnungen sind keine externen Asset-Lizenzen oder Quellenhinweise erforderlich. Die editierbaren Quellen und SVG-Exporte werden für die Nutzung und Weiterbearbeitung im Projekt mitgeliefert. Diese Dokumentation legt keine Lizenz für das übrige Repository fest.

## Koordinaten und Ebenen

Die positive X-Richtung zeigt nach rechts. Der Ursprung liegt links oben in einer transparenten Zeichenfläche mit 1000 × 360 Einheiten. Alle Reifen berühren die lokale Bodenlinie bei Y = 354. Die Spur bestimmt nur Größe und Position. Beide Fahrzeuge bleiben in derselben Seitenperspektive.

| ID | Gestaltung | Hinterrad (X, Y) | Vorderrad (X, Y) | Radius | Radstand | Frontanker X |
|---|---|---|---|---:|---:|---:|
| pico-rs | Gelber Sporthatch, kurze Überhänge, Dachspoiler | 238, 286 | 773, 286 | 68 | 535 | 932 |
| tora-85 | Türkises Hecktriebler-Coupé, Klapplicht, schwarze Schweller | 209, 284 | 761, 284 | 70 | 552 | 969 |
| rz-t | Rotes Turbo-GT-Coupé, breiter Bug, hoher Flügel | 192, 280 | 787, 280 | 74 | 595 | 988 |

Pro ID gibt es eine transparente Karosserie `*-body.svg` mit Radkästen und Bremsen sowie eine separate Felge mit Reifen `*-wheel.svg`. Das Rad wird zweimal an den angegebenen Punkten platziert. Seine lokale Mitte ist (0, 0), der native Radius beträgt 75. Im Rennen rotiert nur die Radgrafik entsprechend Weg und Radius. Bei identischen Modellen fährt der Rivale in Silber.

Die Garage kombiniert die Ebenen über `parked()`. Im Rennen setzt `sprites.ts` die gleichen Ebenen über Canvas zusammen. `scene.ts` zeichnet Schatten und Licht auf der Strecke. `board.mjs` erzeugt die Tafel mit einem 259 px breiten Rahmen für die typische Desktop-Renngröße und einem 980 px breiten Rahmen für die Detailansicht. Die tatsächliche Größe im Rennen hängt von Display und Spur ab.

## Ein weiteres Auto ergänzen

1. Eine eindeutige ID mit definierten Fahrzeugdaten wählen. Bei abweichenden Antriebs- oder Leistungswerten ein lokales Lab-Profil in `game.ts` anlegen. Bestehende Katalog-IDs und Live-Daten unverändert lassen.
2. In `cars.ts` die Achsen, Front, Radius, Felgen und Farben in `profiles` eintragen. Im passenden Eintrag von `bodies` Karosserie, Fensterflächen, Türfugen, Säulen, Anbauteile, Spiegel und Griff zeichnen. Sämtliche Maße beziehen sich auf dieselbe Zeichenfläche.
3. In `game.ts` Modellzuordnung, Grundwerte und erlaubte Teile prüfen. Die Anzeige in `lab.ts` und die Bezeichnung in `board.mjs` ergänzen. Das Lab leitet die Fahrzeugliste aus den Profilen ab.
4. `npm run drag:build` ausführen. In der Vergleichstafel Radkästen, Bodenkontakt, Fenster, Konturen und Lesbarkeit beider Größen prüfen. Im Rennen beide Spuren und rollende Räder kontrollieren. Danach `npm run drag:test` und `npm run drag:e2e` ausführen.
