#!/bin/sh
# Backt alle Strecken parallel. Aufruf: tools/bake-all.sh <cache-ordner>
cd "$(dirname "$0")" || exit 1
for t in nuerburgring nordschleife lemans spa monaco norisring sachsenring; do node bake.mjs "$1" "$t" & done; wait
