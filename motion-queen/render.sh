#!/usr/bin/env bash
# Render every Snow Queen action to a transparent WebM for the game (game/assets/queen-fx/).
set -euo pipefail
cd "$(dirname "$0")"
HF=${HF:-"npx hyperframes"}
OUT=../game/assets/queen-fx
mkdir -p "$OUT"
declare -A DUR=( [idle]=4 [wave]=2.2 [lookAround]=2.4 [twirlStaff]=2 [catchSnowflake]=2.8 [blowFrost]=2.2 [hum]=3 [staffTap]=1.8
  [win]=1.4 [cast]=1.3 [frostTouch]=1.6 [blizzard]=2.4 [bigWin]=2.4 [cheer]=1.3 [epic]=5 [bonus]=4 [bow]=3.6 )
for a in "${@:-${!DUR[@]}}"; do
  $HF render --format webm --crf "${CRF:-40}" --end "${DUR[$a]}" --variables "{\"action\":\"$a\"}" -o "$OUT/$a.webm" --quiet --skill=hyperframes
done
ls -la "$OUT"
