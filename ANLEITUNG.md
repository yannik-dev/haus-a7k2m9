# Anleitung: Vorher-Nachher-Seite pflegen

## Wie alles zusammenhängt

- **`galerie.yaml`** ist die einzige Datei, die du regelmäßig anfasst.
  Sie bestimmt Reihenfolge, Vorher/Nachher-Badge und den Text zu jedem Bild.
- **`bilder/`** enthält die web-optimierten Fotos (klein gerechnet).
- **`originale/`** ist dein lokaler Ablageordner für die Original-Fotos.
  Er wird **nicht** hochgeladen (steht in `.gitignore`).

## Neue Bilder hinzufügen

1. Fotos in `originale/` werfen — Unterordner (z. B. `originale/kueche/`) sind
   erlaubt und landen als Namenspräfix im Dateinamen. **Nichts umbenennen nötig.**
2. Im Terminal ausführen:
   ```
   ./tools/optimieren.sh
   ```
   Das verkleinert alle neuen Fotos nach `bilder/` und hängt sie — nach
   Aufnahmedatum sortiert — als fertige Einträge unten an `galerie.yaml` an.
3. Sortieren, Vorher/Nachher setzen und Texte schreiben — **ohne** von Hand in
   der YAML herumzueditieren:
   - `tools/sortieren.html` doppelklicken (öffnet lokal im Browser)
   - Unter „1." den Ordner `bilder/` auswählen
   - Unter „2." die Datei `galerie.yaml` auswählen (kein Copy-Paste nötig) —
     bekannte Bilder übernehmen automatisch Reihenfolge, Vorher/Nachher und
     Text; neu dazugekommene Bilder werden gelb mit **NEU** markiert und ans
     Ende gehängt
   - Über den Button „nächstes neues Bild ↓" oben direkt zu den neuen Bildern
     springen, dort VORHER/NACHHER anklicken und Text eintippen
   - Reihenfolge anpassen: Bild anklicken (Rahmen leuchtet auf), dann mit den
     Pfeiltasten verschieben — links/rechts um eine Position, hoch/runter um
     eine ganze Reihe (funktioniert dadurch auch diagonal). Per Ziehen mit der
     Maus geht das genauso, auch quer über mehrere Reihen. Bei großen Sprüngen
     (z. B. bei 60 Bildern) einfach die Zielposition ins kleine Zahlenfeld
     eintippen
   - Unten auf „galerie.yaml erzeugen" und dann „galerie.yaml herunterladen"
     klicken
   - Heruntergeladene Datei über die bestehende `galerie.yaml` im
     Projektordner kopieren (ersetzen)
4. Committen und pushen — die Seite aktualisiert sich automatisch:
   ```
   git add -A && git commit -m "Neue Bilder" && git push
   ```

Das Sortier-Tool lädt nichts hoch, alles läuft nur in deinem Browser lokal auf
deinem Rechner. Da neue Fotos laufend dazukommen: einfach jedes Mal wieder
`bilder/` + die aktuelle `galerie.yaml` auswählen — bereits einsortierte
Bilder bleiben unangetastet, nur die wirklich neuen werden markiert.

Ein Eintrag sieht so aus:

```yaml
- bild: kueche_IMG_1003.jpg
  typ: vorher
  text: "Die Küche im Originalzustand."
```

Es dürfen beliebig viele Vorher- oder Nachher-Bilder hintereinander stehen.

## Nur Texte oder Reihenfolge ändern (auch vom Handy)

Auf gitlab.com im Projekt `galerie.yaml` öffnen → **Edit** → ändern →
**Commit**. Nach ca. 1 Minute ist die Seite aktualisiert. Genauso kannst du
über die GitLab-Weboberfläche auch Bilder in `bilder/` hochladen (dann aber
vorher selbst verkleinern, sonst wird die Seite langsam).

## Startseite anpassen

Text und Überschrift stehen direkt in `index.html`. Das große Hausfoto ist
`bilder/hero.jpg` — einfach durch dein Foto ersetzen (gleicher Dateiname).

## PIN ändern

Die Seite ist mit einem Zahlencode geschützt (Numpad-Eingabe).
Aktueller Code: **1969** (das Baujahr).

In `assets/gate.js` steht nur ein SHA-256-Hash des Codes. Neuen Hash erzeugen
(Terminal):

```
printf '1234' | shasum -a 256
```

Den ausgegebenen Hash in `gate.js` bei `PIN_HASH` eintragen. Bei anderer
Code-Länge als 4 Ziffern zusätzlich `PIN_LAENGE` anpassen.

## Lokal ansehen (vor dem Hochladen)

```
python3 -m http.server 8734
```

Dann im Browser: http://localhost:8734

## Wichtig zu wissen

- Das PIN-Gate hält Zufallsbesucher und Google fern, ist aber **kein
  echter Schutz** — wer eine direkte Bild-URL kennt, kann das Bild laden.
- Suchmaschinen sind per `noindex` + `robots.txt` ausgesperrt.
- Die Testbilder (einfarbige Flächen) in `bilder/` und die Beispieleinträge in
  `galerie.yaml` kannst du löschen, sobald echte Fotos da sind.
