# Spine Animator

A 2D skeletal animation editor that reads and writes **Spine JSON** (4.1). Type a motion in the prompt box and your local **Claude Code** keys the bones; then refine it by hand and save it straight into this repo.

```bash
pnpm animator        # http://localhost:5174
```

Requirements: Node 18+ and Claude Code installed and signed in (run `claude` once). No other dependencies.

## How it works

- `server.mjs` serves the editor on `127.0.0.1` only. The prompt box sends your request to `/api/generate`, which runs `claude -p` in this repo with tools disabled (`--tools ""`), so Claude can only return animation JSON. It can't read or change files.
- The editor gives Claude the full rig (bone names, parents, setup pose, which way each joint bends) and the exact Spine timeline rules. That's why the result plays the same way after export.
- Your work autosaves to `spine-animator/project.json` (commit it to keep animations in git).
- **Export → Save to project** writes Spine JSON to `spine-animator/export/skeleton.json`. In Spine: **File → Import Data**.

## Settings (environment variables)

| Variable | Default | What it does |
| --- | --- | --- |
| `ANIMATOR_PORT` | `5174` | Port for the editor |
| `ANIMATOR_MODEL` | Claude Code's default | Any `claude --model` value, e.g. `opus` or `sonnet` |
| `ANIMATOR_EXPORT` | `spine-animator/export/skeleton.json` | Where **Save to project** writes, relative to the repo root, e.g. `game/assets/spine/queen.json` |
| `ANIMATOR_TIMEOUT_MS` | `240000` | Give up on a generation after this long |
| `CLAUDE_BIN` | `claude` | Path to the Claude Code CLI if it isn't on `PATH` |

## Using it

- **Generate:** type a motion (Enter) or click an idea. *New* makes a new animation; *Edit current* asks Claude to change the open one.
- **Pose:** click a body part and drag it. A key is set at the playhead automatically. Tools: Pose `V`, Rotate `R`, Translate `T`, Scale `S`.
- **Timeline:** drag keys to retime, Shift-click to select several, set Smooth / Linear / Stepped easing.
- **Import:** load an existing Spine 3.8 / 4.x export and Claude will animate that rig instead.
- Press `?` in the editor for all shortcuts.

Limits: bone timelines only (rotate / translate / scale), no meshes or IK. Imported bezier curves load as ease in-out. The placeholder body shapes only exist in the editor; in Spine, add PNGs named after each slot (e.g. `head.png`) in an `images` folder.
