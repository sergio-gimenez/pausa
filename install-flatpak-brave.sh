#!/bin/sh
# Brave from Flatpak can only read its own data folder, so load the extension from a copy there.
# After running this again, press the reload icon on Pausa's card in brave://extensions.
set -eu
src=$(dirname "$(readlink -f "$0")")/extension/
dest=$HOME/.var/app/com.brave.Browser/data/pausa/
mkdir -p "$dest"
rsync -a --delete "$src" "$dest"
echo "Load this folder in brave://extensions: $dest"
