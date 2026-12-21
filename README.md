# Christmas Slot: Frostfall

A snowy cluster-pays slot game. See [docs/GAME_DESIGN.md](docs/GAME_DESIGN.md).

```bash
pnpm install
pnpm dev      # build, then play at http://localhost:5173/frostfall.html
pnpm build    # one self-contained file: dist/frostfall.html
pnpm sim      # RTP simulation (1M rounds)
pnpm animator # AI Spine animator at http://localhost:5174 (uses your Claude Code login)
```

See [spine-animator/README.md](spine-animator/README.md) for the skeletal animation editor.

Claude Code skills for Stake Engine development are in `.claude/skills` (see `SOURCES.md` there).
