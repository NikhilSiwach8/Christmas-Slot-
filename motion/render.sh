#!/usr/bin/env bash
# Render each scene of the showreel to its own transparent WebM for the game (game/assets/fx/).
set -euo pipefail
cd "$(dirname "$0")"
HF=${HF:-"npx hyperframes"}
OUT=../game/assets/fx
mkdir -p "$OUT"
render() { $HF render --format webm --crf "${CRF:-38}" --start "$2" --end "$3" -o "$OUT/$1.webm" --quiet --skill=hyperframes; }
render intro 0 4.5
render wipe 4.5 6.1
render blizzard 6.1 8.1
render burst 8.1 10.5
render loop 10.5 13.5
ls -la "$OUT"
