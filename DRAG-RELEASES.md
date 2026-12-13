# Spielbare Meilensteine

Jeder spielbare Meilenstein braucht editierbaren Quellcode auf GitHub, einen eigenen verifizierten Pages-Link und einen Browser-Smoke-Test. Ein ZIP ist optional. Der Hauptpfad bleibt bis zum bestandenen Browser- und Speichercheck des Kandidaten auf dem bisherigen Stand.

## Veröffentlichung

1. Im Quellbranch den Test- und Browserlauf ausführen. Quellcommit auf GitHub sichern. Niemals das generierte HTML von Hand bearbeiten. Die Quelle liegt im Verzeichnis drag-lab des jeweiligen Branches.
2. Im Repo-Stamm mit Node 24, den Projektabhängigkeiten und sharp 0.35.5 bauen. Für feste Versionspfade muss VITE_DRAG_VERSION gesetzt sein. Die feste Kennung isoliert beide Profile und Referenzzeiten. Ohne Kennung entsteht der Live-Build. Beide Ausgaben vor einem weiteren Build getrennt sichern.

       VITE_DRAG_VERSION=drag-008a npm run drag:build
       node drag-lab/pages.cjs
       cp drag-lab/dist/pages/index.html /tmp/008a.html
       npm run drag:build
       node drag-lab/pages.cjs
       cp drag-lab/dist/pages/index.html /tmp/live.html

3. Im sauberen main-Checkout nur die generierte Datei nach pages-drag-005b/builds/drag-008a/index.html übernehmen. Vorhandene Versionen behalten. Der Workflow .github/workflows/deploy-pages.yml veröffentlicht den Ordner pages-drag-005b. Keine Rohdaten, Testprofile oder Schlüssel in das Artefakt übernehmen. Den nächsten Push auf main erst nach Ende des Workflows vornehmen.
4. Vor Freigabe mit einem frischen Chromium-Profil testen. Das Skript milestone.mjs prüft die exakte ausgelieferte Datei, Werkstatt, Setup-Wechsel und Training bis zum Ziel. Ab 008A prüft es außerdem Auftrag, Rückkehr, Zahlung und Reload mit kontrollierter Browserzeit. Ohne --public liefert der Test die lokale Datei unter dem Pages-Pfad aus. Mit --touch wird 360 px Touch emuliert. CHROMIUM_PATH kann auf das lokale Chromium zeigen.

       node drag-lab/milestone.mjs drag-007b /tmp/007b.html /tmp/screens --public
       node drag-lab/milestone.mjs drag-008a /tmp/008a.html /tmp/screens --public --touch
       node drag-lab/milestone.mjs live /tmp/live.html /tmp/screens
       node drag-lab/crew-check.mjs /tmp/006b.html /tmp/007b-original.html /tmp/live.html /tmp/008a.html

5. Nach den Checks die Live-Datei als pages-drag-005b/index.html in einem eigenen Commit ausliefern. Alle drei Links mit --public prüfen. Die Quell- und Deploy-Hashes, den Workflow und die Ergebnisse dokumentieren.

## Rückweg

Der ursprüngliche 006B-Einstieg liegt im main-Commit cc9c75810c2fdc9a6759c39462518522cdf0490b. Für ein Rollback ausschließlich die Startdatei zurückholen. Die Versionspfade bleiben erhalten.

    git switch main
    git pull --ff-only origin main
    git restore --source=cc9c758 -- pages-drag-005b/index.html
    git add pages-drag-005b/index.html
    git commit -m "Restore verified 006B entry and retain milestone builds"
    git push origin main

Nach Abschluss des Workflows die öffentliche Datei prüfen. Die 006B-Prüfsumme SHA-256 lautet b9f5b6e8688363d3fce4296ab73d37ae5c7d89a77e1ae0b32783a78763a87885.

## Speichergrenzen

Live übernimmt beim ersten Aufruf des jeweiligen Profils dessen v2-Schlüssel in einen eigenen v3-Schlüssel. Die Payload ist eine kompatible Erweiterung des Schemas 2. Der alte Schlüssel bleibt unangetastet. Ältere Aufträge behalten die bereits am letzten Speicherzeitpunkt abgeschlossenen und die damals begonnene Lieferung zum alten Tarif. Weil ältere Aufträge kein Auto speichern, wird das damals aktive Auto verwendet. Ein Reset hinterlegt bei vorhandenem Vorgänger einen Marker gegen erneuten Import.

Ein Rollback zeigt den letzten alten Stand. Fortschritt beider Generationen wird nicht zusammengeführt. Bei einer erneuten Freigabe erscheint der gespeicherte 008A-Stand wieder. Versionspfade haben getrennte Speicherpräfixe und importieren keine Live-Profile. Keine persönlichen Saves zur Reproduktion verwenden. Tests erzeugen ihre Zustände in temporären Browserprofilen.

## Crew in drei Schritten

1. Im Normalspiel Nori schlagen und den Gewinn abholen. Rin schaltet den Kurier frei. In der Demo sind beide verfügbar.
2. Crew öffnen, Auto und Auftrag auswählen und mit Confirm dispatch starten. Der Sprint läuft 30 Sekunden, der Kurier 20 Minuten. Das Auto bleibt fahrbar.
3. Über Crew zurückkehren, fertige Aufträge prüfen und Collect drücken. Nach einem Wechsel verfällt nur der angefangene Auftrag. Der Zeitspeicher fasst maximal acht Stunden.

Der Sprint nutzt das aktuelle Leistungsgewicht, der Kurier die Zuverlässigkeit. Der Tarif wird beim Start gebunden. Bei einem serienmäßigen RZ-T bringen 20 Minuten Sprint ¥520 und acht Stunden ¥12.480. Ein serienmäßiger Pico bringt beim Kurier ¥600 bzw. ¥14.400. Auch nach sieben Tagen gilt die Acht-Stunden-Grenze. Eine Balanced ECU kostet ¥8.000, das Close five ¥14.500 und der große Turbo ¥42.000. Crew-Aufträge vergeben keine Rennfreischaltungen.

Die Abrechnung braucht Web Locks in einem sicheren Browserkontext (HTTPS oder localhost). Die Zeitprüfung schützt bei zurückgestellter Uhr relativ zum zuletzt gespeicherten oder aktuell beobachteten Zeitpunkt. Eine lokale Uhr ist keine manipulationssichere Serverzeit.
