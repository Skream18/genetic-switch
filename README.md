# The Genetic Switch

An interactive 3D presentation on prokaryotic gene regulation: the *lac* and *trp* operons, in 14 scenes.

## Run it

Open `dist/index.html` in Chrome. It is one self-contained file and needs no internet, server or install.

To present: click **Enter the cell**, then press **F** for full screen. To start at a given scene, add its number to the address, for example `index.html#5`.

## Controls

| Action | Input |
|---|---|
| Next card | Space, Enter, or click the deck |
| Previous card | Backspace or Shift+Space |
| Cards first, then next scene | → (← does the reverse) |
| Jump a whole scene | Page Down / Page Up, or the dots |
| First / last scene | Home / End |
| Open or close the deck | K |
| Close panel, hide deck, reset view | Esc |
| Replay / pause / notes / full screen | R / P / N / F |
| Reset camera | 0, or double-click empty space |
| Rotate / zoom / pan | Drag / scroll / right-drag or Shift-drag |
| Touch | One finger rotates, two fingers zoom and pan, swipe the deck |
| Scene 7 chambers | A, B, C, D |
| Quiz answers | 1 to 4 |

In full screen, Chrome uses the first Esc to leave full screen. Use K or 0 instead.

## Change it

Requires Node 18 or newer.

```
npm install
npm run dev      # http://localhost:5178, rebuilds on save (refresh the page)
npm run build    # writes dist/index.html
```

## Files

```
build.mjs             bundles everything into dist/index.html
src/main.js           scene flow, keyboard, deck rules
src/core/engine.js    renderer, camera, picking, automatic quality
src/core/env.js       cytoplasm, nucleoid, whole bacterium
src/core/shaders.js   the shared molecular-illustration look
src/core/geo.js       double helix and protein surface generators
src/core/molecules.js LacI, CAP, RNA polymerase, TrpR, sugars, DNA layouts
src/core/actor.js     animated molecules and flexible strands
src/core/stage.js     an operon and its transcription loop
src/core/leader.js    the folding trp leader RNA
src/core/kit.js       hotspots, labels, timelines, cleanup for one scene
src/core/fx.js        particles
src/data/cards.js     card text, presenter notes, quiz
src/data/panels.js    information panel text
src/scenes/           the 14 scenes
src/ui/               title, deck, panel, notes, control bar, styles
```

Edit wording in `src/data`, then run `npm run build`.

## Scientific simplifications

- Gene lengths and molecule sizes are not to scale.
- The operators are drawn beside the promoters. In the real operons they overlap the promoter or start region.
- CAP bends its DNA site by about 80 to 90 degrees. The model keeps it straight.
- Expression levels in scene 7 are conceptual, not measured.
- Auxiliary *lac* operators and inducer exclusion appear only in the notes.

Built with Three.js, GSAP and the Bricolage Grotesque typeface.
