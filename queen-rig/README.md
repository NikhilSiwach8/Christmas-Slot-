# Snow Queen rig

A Spine 4.1 cut-out rig of the Snow Queen, built from `game/assets/queen/idle.webp`.

```bash
python3 queen-rig/parts.py   # cut the painting into parts (writes queen-rig/out/)
python3 queen-rig/rig.py     # bones, attachments and animations -> game/assets/queen-rig/ and frostfall-queen.json
node game/build.mjs          # rebuild the game
```

To edit an animation, open `frostfall-queen.json` in the Spine animator (Import, then Load Snow Queen rig),
export, save the file here as `animations.json`, and run `rig.py` again. Animations in that file replace the
ones written in `rig.py`. Needs Python 3 with Pillow and NumPy.
