#!/bin/bash
#
# Bereitet Fotos fürs Web auf und pflegt galerie.yaml.
#
#   1. Nimmt alle Fotos aus originale/ (auch Unterordner; JPG, PNG, HEIC)
#   2. Verkleinert sie auf max. 1600 px und legt sie als JPEG in bilder/ ab
#      (Dateiname bleibt erhalten; bei Unterordnern wird der Ordnername
#      vorangestellt, z. B. kueche/IMG_1.jpg -> kueche_IMG_1.jpg)
#   3. Hängt NEUE Bilder – sortiert nach Aufnahmedatum – als fertige
#      Einträge an galerie.yaml an. Bestehende Einträge werden nie geändert.
#
# Aufruf:  ./tools/optimieren.sh
# Braucht nur macOS-Bordmittel (sips), keine Installation.

set -euo pipefail

PROJEKT="$(cd "$(dirname "$0")/.." && pwd)"
ORIGINALE="$PROJEKT/originale"
BILDER="$PROJEKT/bilder"
YAML="$PROJEKT/galerie.yaml"
MAX_KANTE=1600

mkdir -p "$BILDER"
touch "$YAML"

neu=0
uebersprungen=0
liste="$(mktemp)"

# --- 1+2: verkleinern -------------------------------------------------------
while IFS= read -r -d '' original; do
  rel="${original#"$ORIGINALE"/}"

  # Zielname: Unterordner-Pfade in den Dateinamen falten, Endung -> .jpg
  ziel_name="$(echo "$rel" | tr '/' '_')"
  ziel_name="${ziel_name%.*}.jpg"
  ziel="$BILDER/$ziel_name"

  if [[ -f "$ziel" ]]; then
    uebersprungen=$((uebersprungen + 1))
  else
    sips --resampleHeightWidthMax "$MAX_KANTE" \
         --setProperty format jpeg \
         --setProperty formatOptions 80 \
         "$original" --out "$ziel" >/dev/null
    echo "✓ $rel  ->  bilder/$ziel_name"
    neu=$((neu + 1))
  fi

  # Aufnahmedatum aus EXIF, sonst Datei-Änderungsdatum
  datum="$(sips --getProperty creation "$original" 2>/dev/null | awk -F': ' '/creation/ {print $2}')"
  if [[ -z "$datum" || "$datum" == "<nil>" ]]; then
    datum="$(stat -f '%Sm' -t '%Y:%m:%d %H:%M:%S' "$original")"
  fi
  printf '%s\t%s\n' "$datum" "$ziel_name" >> "$liste"
done < <(find "$ORIGINALE" -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.heic' \) -print0)

# --- 3: neue Bilder an galerie.yaml anhängen --------------------------------
angehaengt=0
while IFS=$'\t' read -r datum name; do
  # schon in galerie.yaml erwähnt? Dann nicht noch mal eintragen.
  if grep -qF "$name" "$YAML"; then
    continue
  fi
  schoen_datum="$(echo "$datum" | awk '{split($1,d,":"); print d[3]"."d[2]"."d[1]}')"
  {
    echo "- bild: $name"
    echo "  typ: vorher        # oder: nachher"
    echo "  text: \"\"           # aufgenommen am $schoen_datum"
  } >> "$YAML"
  angehaengt=$((angehaengt + 1))
done < <(sort "$liste")

rm -f "$liste"

echo ""
echo "Fertig: $neu Bild(er) neu verkleinert, $uebersprungen schon vorhanden."
echo "In galerie.yaml angehängt: $angehaengt neue(r) Eintrag/Einträge."
if [[ "$angehaengt" -gt 0 ]]; then
  echo "Jetzt in galerie.yaml: Reihenfolge sortieren, typ prüfen, Texte schreiben."
fi
