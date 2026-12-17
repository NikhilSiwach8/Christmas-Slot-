# Installed skills: where they come from

Project-scoped Claude Code skills. They load in every session opened in this repo.

| Skills | Source | Commit |
|---|---|---|
| 34 skills (ai-game-designer … wasm-integration) | https://github.com/egorfedorov/Slot-Casino-Game-Developer-Skills-for-Stake-Engine | caf5de3 |
| stake-math-sdk, stake-web-sdk | https://github.com/ReSkin-Games/stake-engine-skills (see its LICENSE) | b49e401 |

To update, re-clone the source and copy the skill folders over these ones.

Libraries from the other two repos are installed as npm packages (see package.json):
- https://github.com/engineio/ts-client → `stake-engine` (RGS client)
- https://github.com/slot-engine/slot-engine → `@slot-engine/core`, `lgs`, `panel`, `optimizer`

Python: `pip install -r requirements.txt` (zstandard, used by book-generator for .zst books).
