# DRAG-002 · KAGEHAMA Drag Lab

Lokaler Teststand auf DRAG-001, Commit `8a95389`. Die Menüs verwenden die englische Spielsprache. Alle Preise und Erträge gelten ausschließlich im Drag Lab.

## So startet Nico den Build

ZIP vollständig entpacken. Im Ordner mit `index.html` ein Terminal öffnen und folgenden Befehl ausführen.

```sh
python3 -m http.server 4176 --bind 127.0.0.1
```

Unter Windows mit Python Launcher funktioniert auch `py -m http.server 4176 --bind 127.0.0.1`. Danach [Drag Lab öffnen](http://127.0.0.1:4176/). Der Server läuft lokal und endet mit Strg+C. Für den nächsten Test dasselbe Browserprofil und dieselbe Adresse verwenden. Die einzelne HTML-Datei enthält das ganze Spiel. Beim Doppelklick hängt die Verfügbarkeit des lokalen Speichers vom Browser ab.

[Die Fahrzeugtafel](compare.html) zeigt die drei Seitenansichten klein und groß. Die SVG-Einzelteile liegen im Paket unter `art/`. [Grafikquellen und Erweiterung](ART.md).

## Spieltest vom leeren Save bis zum ersten Auftrag

1. **Akari RZ-T** wählen. Jedes der drei Autos ist als erster Wagen kostenlos. In **Tuning** die Street Sport Tires auswählen. Bei ¥0 muss der Kauf scheitern. Die Vorschau zeigt beide Referenzzeiten.
2. **Garage → 201 m → Enter strip** wählen. Leertaste drücken oder **Start run** antippen. Bei drei grünen Lampen nochmals drücken. Für einen absichtlich langsamen ersten Lauf im ersten Gang bleiben. Nach dem Zieleinlauf zeigt die Karte beide Zeiten, Reaktion, Zwischenzeit, Fahrzeit, Geschwindigkeit und Schaltqualität. Für die Platzierung zählt die Gesamtzeit ab Grün.
3. Vor **Collect** neu laden. Die Garage bietet das offene Ergebnis weiter an. Einmal abholen und neu laden. Erwartet werden ¥7.000 und kein zweiter Abholknopf.
4. **Tuning → Street Sport Tires → Buy & fit** für ¥6.500. Es bleiben ¥500. Mit **Stock → Fit free** zurückwechseln und die gekauften Reifen erneut kostenlos montieren.
5. **Garage → 402 m → Enter strip**. Bei Grün starten, im grünen Bereich zwischen 6.100 und 6.800 U/min viermal schalten. Vollgas ist automatisch. Nori fährt 16,115 s. Bei 0,200 s Reaktion und Schaltpunkten um 6.500 U/min schafft der RZ-T mit den Reifen 15,745 s. Der Nori-Sieg bringt insgesamt ¥10.000. **Collect** schaltet **Crew** und **Rin · Boss** frei. Bei Niederlage ist ein erneuter Versuch kostenlos.
6. **Garage → Crew → Start job**. East Ward Detail arbeitet für ¥300 pro 30 Sekunden. Währenddessen bleibt das Auto verfügbar. Nach gut 30 Sekunden neu laden. In der Garage erscheint die Rückkehrübersicht. Einmal abholen und unmittelbar neu laden. Erwartet werden ¥10.800, sofern kein weiterer Lauf oder Kauf dazwischenliegt.
7. **Rin · Boss** aktiv schlagen und das Ergebnis abholen. Erst dann erscheint **Dockyard champion**. Ein Sieg bringt ¥15.000. Die Crew kann nur Test-Yen verdienen. Weitere Autos lassen sich über die Fahrzeugreihe in der Garage kaufen und wechseln. Teile bleiben beim jeweiligen Fahrzeug.

**R** oder der Kreispfeil setzt einen Versuch zurück. **Rematch** startet nach dem Abholen einen neuen Countdown. Rotstart, vier Sekunden ohne Start nach Grün, Fokusverlust oder mehr als eine Sekunde ohne Aktualisierung beenden den Versuch ohne Anspruch. **Reset test save** mit Bestätigung löscht ausschließlich den lokalen Lab-Schlüssel.

## Zwei vergleichbare Abstimmungen

Akari RZ-T mit Serienreifen und Serienladedruck. Beide Getriebeoptionen kosten je ¥6.000. Die Vorschau fährt dieselbe Simulation mit 200 ms Reaktion und einem Schaltbefehl beim ersten 5-ms-Schritt ab 6.500 U/min.

| Übersetzung | 201 m gesamt | 402 m gesamt |
|---|---:|---:|
| Serie | 10,315 s | 15,865 s |
| Short final drive | **10,180 s** | 16,000 s |
| Long final drive | 10,335 s | **15,810 s** |

Die kurze Übersetzung gibt bei geringer Geschwindigkeit mehr Zugkraft und erreicht früher den Begrenzer. Die lange Variante gewinnt bei höherem Tempo. Diese Kennlinien sind Testdaten in `simulation.ts`. Die Startampel, Schaltfenster und Schaltsperren aus DRAG-001 bleiben gleich. Die beiden Reifenoptionen und beide Übersetzungen passen auf alle drei Modelle. Nur der RZ-T kann den Ladedruck erhöhen.

## Speicherung und Grenzen

- Schlüssel `kagehama:drag-lab:v1` in localStorage. Tests verwenden einen isolierten Browserkontext und einen künstlichen Kontrollwert. Die Spielseite lädt ausschließlich lokale Daten und hat keinen Backend-Zugriff.
- Ein beendeter Lauf speichert eine offene Ergebnisnummer. Abholen schreibt Zahlung, Freischaltung und Abholstatus zusammen. Nach einem Reload bleiben die Summenzeiten des offenen Laufs erhalten. Die detaillierte Zeitenkarte ist nur im aktuellen Lauf sichtbar.
- Ein wiederholter Auftrag nutzt KAGEHAMAs reine Produktionsfunktion `getBusinessProduction` und die Konditionen von `ward-detail`. Maximal 960 Aufträge bzw. ¥288.000 stehen zur Abholung bereit. Nach Abholung zählt nur die Restzeit des offenen Auftrags weiter. Bei vollem Speicher startet die Zeit ab Abholung neu.
- Bei einer Uhrzeit vor der gespeicherten Zeit ist die Crew-Abholung gesperrt. Dies ist ein lokaler Einzeltab-Prototyp mit Gerätezeit. Es gibt keinen Serverabgleich oder Schutz vor absichtlicher Save-Manipulation. Veraltete Schreibversuche werden gegen den zuletzt gelesenen Stand geprüft.
- Der Test importiert die Starter, Teilewerte und Auftragsregeln aus dem Repository. Die Testkonten, festen Rivalen und Übersetzungen bleiben im Lab. Die Fahrzeugtests vergleichen alle drei Serienprofile mit `getVehicleRaceBuild`. Die Live-App, ihr Save und ihre Auszahlungen sind unberührt.

## Aus dem Repository bauen und prüfen

Node 24 im Stammverzeichnis verwenden. Der Build erzeugt `drag-lab/dist/index.html`, `compare.html` und sechs transparente SVGs. Für Entwicklung ist `npm run drag:dev` verfügbar.

```sh
npm install --no-package-lock
npm run drag:build
npm run drag:test
npx playwright install chromium
npm run drag:e2e
npm test
npm run build
```

Mit vorhandenem Chromium lässt sich der Installationsschritt überspringen, hier mit `CHROMIUM_PATH=/usr/bin/chromium npm run drag:e2e`.

- 23 Lab-Tests prüfen die ursprünglichen Eingabefolgen bei 30, 60, 120 und 144 FPS sowie unregelmäßigen Abständen, Neustart, Unterbrechung, Fahrzeugwerte, Teile, Freischaltungen, Zahlungen und Uhrgrenzen.
- Vier Chromium-Tests prüfen Desktop und Touch-Emulation. Sie verwenden eine kontrollierte Uhr für reproduzierbare Eingaben, Reloads, zurückgestellte Zeit und mehrere simulierte Offline-Tage. Der Weg führt über den ersten Auftrag bis zum Boss, Fahrzeugwechsel und isolierten Reset.
- Die 807 bisherigen Unit-Tests und der reguläre Produktionsbuild wurden zusätzlich ausgeführt. Die Testversion bleibt außerhalb des normalen Build-Verzeichnisses.
