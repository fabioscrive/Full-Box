#!/bin/bash
# Installa Full-Box! per l'utente corrente. Non serve la password di amministratore.
# L'app viene copiata gia' estratta: nessun montaggio, nessun FUSE.
set -e
cd "$(dirname "$(readlink -f "$0")")"
case "$(uname -m)" in
  x86_64) ARCH=x86_64 ;;
  aarch64) ARCH=arm64 ;;
  *) echo "Processore non supportato: $(uname -m)"; exit 1 ;;
esac
[ -d "app-$ARCH" ] || { echo "Questo pacchetto non è per il tuo processore ($(uname -m)): scarica l'altro."; exit 1; }
DIR="$HOME/Applications/Full-Box"; DESK="$HOME/.local/share/applications"
mkdir -p "$DIR" "$DESK"
cp -r --remove-destination "app-$ARCH/." "$DIR/"
cp full-box.png "$DIR/full-box.png"
chmod +x "$DIR/full-box" "$DIR/full-box-bin"
cat > "$DESK/full-box.desktop" <<D
[Desktop Entry]
Type=Application
Name=Full-Box
Comment=Client non ufficiale per Xbox Cloud Gaming
Exec=$DIR/full-box
Path=$DIR
Icon=$DIR/full-box.png
Terminal=false
Categories=Game;
StartupWMClass=full-box
D
chmod +x "$DESK/full-box.desktop"
echo "Installato in $DIR"
if command -v steamos-add-to-steam >/dev/null; then steamos-add-to-steam "$DIR/full-box" || true; fi
echo "Se non compare in Steam: Giochi > Aggiungi un gioco non di Steam > Sfoglia,"
echo "e scegli il file: $DIR/full-box"
