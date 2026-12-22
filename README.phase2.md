# NERATH – Phase 2 / Regierungsstrategien

Stand: 22.12.2026 · Basis: `2a029b3c42803ff786b8785a72642f58c4d87873`

## Neuerungen

- Freies Spiel: Elf eigenständige Regierungsprofile mit langfristigen Zielen und rundenbasiertem, deterministischem Prioritätensystem. Haushalt, Warenreserve, Stabilität, Industrie, Sicherheit, Beziehungen, Verträge, Konflikte, Gebietseinfluss und internationale Spannungen wirken auf Entscheidungen.
- Regierungen investieren in Versorgung, soziale Stabilität, Verteidigung und Industrie, verbessern Beziehungen oder schonen ihren Haushalt. Bei Handelsbeschränkungen und Konflikten ändern sich ihre Versorgung und Einnahmen. Die Entscheidungen werden im Auslandsstaat gespeichert und im Bereich **Staat → Diplomatie → Regierungsstrategie** erläutert; der Rundenbericht führt sie ebenfalls auf.
- Verhandlungsangebote im freien Spiel werden anhand von Länderinteressen und Beziehungen ausgewählt. Maximal ein neues automatisches Angebot je dritter Runde. Verträge sind weiterhin erst nach ausdrücklicher Ratifikation aktiv. Keine automatischen Militäreinsätze oder Gebietseroberungen.
- Die Kampagnenregeln, die Karten- und 3D-Geometrie sowie die bestehenden Speicherschlüssel bleiben unverändert. Keine Änderung an `classic.html`. Das optionale Feld `foreignState.countries[name].strategy` entsteht erst nach der nächsten Runde im freien Spiel.

## Tests

Ohne Abhängigkeiten mit Node.js ausführbar:

```sh
node tests/phase2-regression.cjs
```

Für den Vergleich mit dem exakten bisherigen Spielstand (Git-Quellcode, keine persönlichen Spielstände):

```sh
git show 2a029b3c42803ff786b8785a72642f58c4d87873:index.html > /tmp/nerath-baseline.html
NERATH_BASELINE=/tmp/nerath-baseline.html node tests/phase2-regression.cjs
```

Der Test führt die tatsächliche Spielsprache in einer Node-VM mit minimalem DOM aus, ohne Grafik-Rendering. Geprüft: Kampagnenzustände gegen die Basis (inkl. sieben Wirtschaftsrundenübergängen in Normal und Schwer), alte Speicherstruktur, zwei unabhängige Speicherplätze, zwölf Länder, Krisenentscheidungen, freiwillige Vertragsratifikation, unveränderte Ressourcen des Spielers im Vergleichsszenario, doppelte Rundenverarbeitung, 60 zusätzliche Runden und erneutes Laden. Alle sechs Entscheidungsarten werden erreicht.

Bei Phase 2.1 war der lokale Browserlauf in der Entwicklungsumgebung nicht möglich, da das Chromium-Programm fehlte. 3D-Rendering, Darstellung auf realen Geräten und Balancing im Praxistest sind daher separat zu prüfen. Nächster Schwerpunkt nach Karten-Praxistest: Städte/Landschaft und ein kontrolliertes militärisches Gebietssystem mit dynamischer Kartenvisualisierung. Die taktische Verknüpfung und tiefere internationale Wirtschaft folgen in getrennten Entwicklungsstufen.

## Phase 2.2 – Städte und Landschaften

Grundlage ist der Commit `a624f5b9a6ddbe25f4a57b34af252040ef12ec38` vom 22.12.2026.

Unter **Weltkarte → Land → Stadtansicht** lassen sich die zwölf Hauptstädte in acht Richtungen drehen, in vier Stufen zoomen und bei Tag oder Nacht betrachten. Die Pfeile wechseln die Stadt. Der Link [Marovia im freien Spiel](./?spiel=frei#stadt=Marovia) öffnet direkt die Stadtansicht. Über **In 3D ansehen** wechselt man in die frei bewegliche Welt, wenn WebGL zur Verfügung steht.

Die Stadtansicht rendert ein statisches Modell im Browser ohne WebGL. Sie verwendet dieselben neu angelegten Viertel und Geländehöhen wie die 3D-Welt. Das Hauptquartier, bestehende Bauwerke und Strassen der Westinsel sind vereinfacht dargestellt. Spielobjekte wie bewegliche Einheiten und Transportmittel bleiben in der 3D-Welt. Die Ansicht bietet keine zusätzlichen Bau- oder Militärbefehle.

- Die Viertel entstehen aus Einwohnerzahl, Wohnungsbau in Veyra und ausländischer Industrie. Grössere Veränderungen werden stufenweise sichtbar. Die Stadtmodelle sind rein grafisch und werden beim Laden aus dem bestehenden Zustand abgeleitet.
- Neue Gebäude respektieren Staatsgrenzen, Meereshöhe, Steigungen, wichtige Verkehrswege und Bauflächen. Die Landschaft enthält Felder, Waldgruppen, Felsformationen sowie Flachwasser und Brandung an den Küsten.
- Die 3D-Welt fasst Gebäude, Fenster, Fassadendetails, Strassen und Vegetation in wenige Geometrien pro Stadt zusammen. Bei einem Ausbau werden überholte Geometrien freigegeben. In grösserer Entfernung entfallen kleine Details.
- Die vorhandene Weltkarte, die Regeln und die beiden Speicherplätze bleiben erhalten. Der Link zur Stadtansicht ändert keinen Spielstand.

### Prüfungen der Stadtmodelle

```sh
node tests/phase22-cities.cjs
git show a624f5b9a6ddbe25f4a57b34af252040ef12ec38:index.html > /tmp/nerath-phase21.html
NERATH_BASELINE=/tmp/nerath-phase21.html node tests/phase2-regression.cjs
```

Für die optionale zusätzliche Prüfung der vollständigen Three.js-Szene kann `NERATH_THREE` auf eine lokale ES-Modul-Datei von Three.js r169 gesetzt werden. Dabei werden die echten Geometrien und Transformationen geprüft. Ein Test-Renderer ersetzt die GPU-Ausgabe. Grafikkarte und Bildrate sind damit nicht geprüft.
