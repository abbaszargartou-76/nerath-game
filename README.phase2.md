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

## Phase 2.3 – Fronten und Bezirke

Basis ist der Commit `8e52167195320e6bfcc3506177f9d999c0f113f5`. Die neuen Regeln gelten im freien Spiel. Kampagne, klassische Fassung, Baurechte und Staatszugehörigkeit der Hauptstädte bleiben erhalten.

- [Grenzübung bei Solkar](./?spiel=frei&uebung=grenze) beginnt mit dem normalen Startbestand im Arbeitsspeicher. Sie liest und schreibt keinen der beiden Spielstände. Nach dem Neuladen beginnt die Übung wieder von vorne.
- [Solkar im regulären freien Spiel](./?spiel=frei#front=Solkar) zeigt die gleiche Bezirkskarte mit dem lokalen Spielstand. Das Öffnen der Karte löst keinen Einsatz aus.
- Über **Weltkarte → Land → Bezirke ansehen** wählst du ein Ziel, über **Einsatzleitung** erteilst du den Auftrag. Land und Truppen bleiben bis zum nächsten Rundenwechsel gebunden. Ein Rückzug vergütet die eingesetzte Versorgung nicht.
- Eine mögliche erste Übung ist ein Einsatz mit allen vier Starteinheiten bei den Ölfeldern von Solkar. Im Lagebericht öffnet **Bezirke ansehen** die veränderte Karte. Der Widerstand kann vor der Auswertung durch Investitionen der Regierung steigen. Bei weiteren Einsätzen helfen Verstärkungen oder Erholung.

### Militärische Kontrolle

Jedes der elf anderen Länder hat drei namentlich bezeichnete Ziele und eine geschützte Hauptstadtregion. Die Ziele auf der Westinsel liegen an der Grenze zu Veyra, auf der Ost- und Südinsel an der Küste. Wie bisher ist mindestens eine Bodeneinheit erforderlich. Marine und Luftwaffe unterstützen den strategischen Einsatz. Die taktische Auflösung einzelner Auslandseinsätze ist noch offen.

Ein Sieg bringt 25 Einfluss. Bei 25, 50 und 75 wechselt jeweils der ausgewählte Bezirk unter die Kontrolle Veyras. Mit allen drei Bezirken kann ein weiterer Sieg die Front bis auf 100 Einfluss sichern. Eine Niederlage kostet 15 Einfluss. Unterschreitet Veyra eine Schwelle, erhält die andere Regierung den zuletzt eroberten Bezirk zurück.

Ein Gegner mit mindestens 40 Sicherheit, 45 Geld und 8 Waren kann nach drei Runden ohne Sieg Veyras einen Gegenstoss unternehmen. Bei einer Sicherheit unter 60 zum Zeitpunkt des letzten Siegs beträgt die Frist vier Runden. Der Gegner verbraucht 45 Geld sowie 8 Waren und senkt Veyras Einfluss um 25. Ein Sieg bei Fälligkeit schützt die Front. Bei einem verlorenen Einsatz in der Fälligkeitsrunde entfällt der zusätzliche Gegenstoss. Der neue Termin steht in Karte und Einsatzleitung.

Die militärische Kontrollgrenze bewegt sich in der politischen Karte und im 3D-Gelände. Goldene Schraffur im Atlas kennzeichnet besetzte Flächen. Staatsgrenzen sind bei Konflikten gestrichelt. Es gibt keine dauerhafte Annexion. Die Auslandsregierungen beginnen keine neuen Kriege gegen Veyra.

### Wirtschaft und Rückgabe

| Ziel | Maximaler Zufluss pro Runde | Herkunft |
| --- | --- | --- |
| Bezirk 1 | 12 Geld | Staatskasse des Landes |
| Bezirk 2 | 4 Einheiten des Exportguts | Warenreserve des Landes |
| Bezirk 3 | 6 Nahrung | Warenreserve des Landes |
| Vorläufige Verwaltung ab 75 Einfluss | 35 Geld vor Unterhalt | Staatskasse des Landes |

Die Verwaltung kostet einmalig 150 Geld und je Runde 20 Geld. Dafür ist eine eigene Freigabe nötig. Bei fehlender Deckung oder unter 75 Einfluss endet die Verwaltung. Erträge gehen frühestens bei der Auswertung des Einsatzes ein. Sie sind auf die tatsächlichen Bestände begrenzt. Der Lagebericht und die Wirtschaft zeigen die tatsächlich abgerechneten Nettoflüsse pro Land.

Die Anfrage eines Waffenstillstands stoppt Zuflüsse und Gegenstösse. Verwaltungskosten laufen bis zur Bestätigung weiter. Die Bestätigung gibt alle Bezirke zurück und beendet den Konflikt. Der freiwillige Abzug gibt ebenfalls die Bezirke zurück, der Konflikt bleibt aktiv.

### Kompatibilität und Prüfung

Beide Speicherschlüssel bleiben erhalten. Beim Laden früherer freier Partien werden bestehende Einflusswerte für aktive Konflikte in der Reihenfolge 1, 2, 3 auf Bezirke abgebildet. Ein alter Einsatz ohne Ziel verwendet den nächsten freien Bezirk. Beim Laden wird nichts zurückgeschrieben. Der nächste reguläre Speichervorgang sichert Eroberungsreihenfolge, Gegenstossrunde, Auftragsziel und Rundenbilanz im bestehenden `commandState`.

```sh
git show 8e52167195320e6bfcc3506177f9d999c0f113f5:index.html > /tmp/nerath-phase22.html
NERATH_BASELINE=/tmp/nerath-phase22.html node tests/phase2-regression.cjs
NERATH_BASELINE=/tmp/nerath-phase22.html node tests/phase23-fronts.cjs
node tests/phase22-cities.cjs
```

Für die zusätzliche Prüfung der Geländefarben, Frontlinien und Geometriefreigabe kann wie in Phase 2.2 `NERATH_THREE` gesetzt werden.
