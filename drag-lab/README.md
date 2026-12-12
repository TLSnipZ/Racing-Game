# DRAG-001 · KAGEHAMA Drag Lab

Ein isolierter 402-m-Testlauf mit dem Akari RZ-T gegen Nori im Hoshino Tora 85. Die Oberfläche folgt der englischen Spielsprache. Basis ist `TLSnipZ/Racing-Game`, `main` bei `dffbf16`.

## Starten

Im fertigen Paket `index.html` in einem aktuellen Browser öffnen. Die Seite enthält alle Skripte, Stile und Grafiken. Falls der Browser lokale Dateien sperrt, im entpackten Ordner `python3 -m http.server 4174 --bind 127.0.0.1` starten und [das Lab](http://127.0.0.1:4174/) öffnen.

Aus dem Repository mit Node 24 im Stammverzeichnis ausführen.

```sh
npm install --no-package-lock
npm run drag:build
```

Der Build liegt unter `drag-lab/dist/index.html`. Für die Entwicklung startet `npm run drag:dev` das Lab mit Vite. Der normale Build bleibt in `dist/`.

## Manuell prüfen

1. **Start** · Leertaste drücken oder **Start run** antippen. Drei rote Lampen erscheinen nacheinander. Nach 2,4 Sekunden werden sie grün. Jetzt erneut drücken oder tippen. Das Auto beschleunigt selbstständig.
2. **Schalten** · Bei **Shift!** jeweils einmal dieselbe Taste oder **Shift up** drücken. Das grüne Fenster reicht von 6.100 bis 6.800 U/min. Bis Gang 5 schalten. Ein perfekter Wechsel unterbricht den Antrieb für 120 ms, ein zu früher oder später für 380 ms.
3. **Ziel** · Nach dem Zieleinlauf beider Wagen die Zeitenkarte vergleichen. Die 201-m-Zeit und die 402-m-Fahrzeit (ET) laufen ab dem Losfahren. Für den Sieg zählt die Gesamtzeit ab Grün inklusive Reaktion. Nori fährt immer 16,115 s. Bei Gleichstand erscheint **Dead heat**.
4. **Rematch** · Mit der Leertaste oder **Rematch** direkt in einen neuen Countdown wechseln. Strecke, Uhr, Schaltungen und beide Wagen starten wieder bei null bzw. im ersten Gang. Diesmal ohne Schalten fahren. Das Auto bleibt bei 52 km/h im Begrenzer und Nori gewinnt.
5. **Fehlstart** · Im Countdown noch bei Rot drücken. **False start** beendet den Versuch. Vier Sekunden ohne Eingabe ab Grün ergeben **Missed start**. Beide Fälle erlauben sofort ein Rematch.
6. **Neustart und Unterbrechung** · Während der Fahrt **R** oder den Pfeil oben rechts drücken. Der Startbildschirm bleibt stehen. Erneut starten und den Tab wechseln. Zurück im Tab muss **Run interrupted** erscheinen. Auch Fokusverlust und mehr als eine Sekunde ohne Aktualisierung brechen den Versuch ab. Es gibt keine nachgeholte Fahrzeit.
7. **Touch** · Dieselben Schritte auf einem Touchscreen oder mit Touch-Emulation im mobilen Browserformat wiederholen. Ein einzelner Tipp löst genau eine Aktion aus. Die Schaltfläche mit dem Lautsprecher schaltet den optionalen Motorton ein oder aus.

## Automatisierte Prüfungen

Im Stammverzeichnis nach dem Build ausführen.

```sh
npm run drag:test
npx playwright install chromium
npm run drag:e2e
npm test
npm run build
```

Ist Chromium bereits installiert, kann der Installationsschritt entfallen. Unter Linux beispielsweise `CHROMIUM_PATH=/usr/bin/chromium npm run drag:e2e` verwenden.

- Vitest spielt Eingaben bei 30, 60, 120 und 144 FPS sowie mit unregelmäßigen Abständen gegen eine 5-ms-Referenz ab. Es prüft auch den Gangwechsel während der Schaltsperre, Startgrenzen und Laufabbrüche.
- Der Referenzlauf beginnt bei 0 ms. Leertaste bei 2600, 5040, 7520, 11220 und 17940 ms ergibt vier perfekte Schaltungen und 15,865 s. Mit Eingaben bei 2600, 5330, 8595 und 13590 ms gewinnt Nori gegen 16,155 s.
- Playwright lädt ausschließlich die gebaute HTML-Datei in einen flüchtigen Chromium-Kontext. Tastatur und emulierte Touch-Eingaben durchlaufen denselben Referenzlauf, Rematch, Fehlstart, Neustart und Unterbrechung. Der Test blockiert zusätzliche HTTP-Anfragen, überwacht Storage-Zugriffe und prüft einen künstlichen Wert unter dem Save-Schlüssel.

## Abgrenzung

Die Simulation verwendet feste Schritte von 5 ms, ein vereinfachtes Leistungs- und Traktionsmodell und feste Schaltpunkte für Nori. Die Fahrzeugdaten sind lokale Testkopien vom Typ `RaceBuild`. Nur der Vertragstest vergleicht sie über `createPlayerVehicle`, `getVehicleRaceBuild` und `findRaceEvent` mit dem Serienfahrzeug und dem Rivalen aus Dockyard 402.

Der Browser importiert keine Laufzeitmodule des Hauptspiels. Es gibt keine Anmeldung zu einem Live-Rennen, keine Speicherung, keine Gebühren, keine Auszahlungen und keine Änderungen an Fahrzeugen oder Fortschritt.
