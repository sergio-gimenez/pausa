#!/bin/sh
# Builds the zip for the Chrome Web Store.
set -eu
cd "$(dirname "$(readlink -f "$0")")"
version=$(python3 -c 'import json; print(json.load(open("extension/manifest.json"))["version"])')
mkdir -p dist
rm -f "dist/pausa-$version.zip"
(cd extension && zip -qrX "../dist/pausa-$version.zip" .)
echo "dist/pausa-$version.zip"
