#!/usr/bin/env bash
# Render each reel effect as PNG frames and pack them into sprite strips (game/assets/reel-fx/).
set -euo pipefail
cd "$(dirname "$0")"
HF=${HF:-"npx hyperframes"}
OUT=../game/assets/reel-fx
mkdir -p "$OUT" frames
render() {
  rm -rf "frames/$1"
  $HF render --format png-sequence --start "$2" --end "$3" -o "frames/$1" --quiet --skill=hyperframes
  python3 pack.py "frames/$1" "$OUT/$1.webp" 160
}
render shatter 0 0.6
render land 0.6 1.1
render sparkle 1.1 2.1
render orb 2.1 2.8
ls -la "$OUT"
