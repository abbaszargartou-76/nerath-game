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

Der lokale Browserlauf war in der Entwicklungsumgebung nicht möglich, da das Chromium-Programm fehlte. 3D-Rendering, Darstellung auf realen Geräten und Balancing im Praxistest sind daher separat zu prüfen. Nächster Schwerpunkt nach Karten-Praxistest: Städte/Landschaft und ein kontrolliertes militärisches Gebietssystem mit dynamischer Kartenvisualisierung. Die taktische Verknüpfung und tiefere internationale Wirtschaft folgen in getrennten Entwicklungsstufen.
