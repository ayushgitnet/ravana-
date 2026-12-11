# RAVANA — The Rise of Dharma

A single-player browser action-adventure inspired by the Ramayana. The Dandakaranya preview has three connected stages with combat, shrine checkpoints, lamp puzzles, and persistent progress. The larger story is outlined in [GAME_DESIGN.md](GAME_DESIGN.md).

## Run locally

Install Node.js 22.12 or later and use a terminal with npm registry access.

```powershell
npm.cmd install
npm.cmd run dev
```

Open the local URL Vite prints. Use `npm.cmd test` for logic tests, `npm.cmd run build` for a type-checked static bundle, and `npm.cmd run preview` to preview the bundle.

## Play

| Action | Default controls |
|---|---|
| Move | A/D or left/right arrows |
| Jump | Space |
| Dash | Left Shift |
| Interact | E |
| Shoot bow | J or left mouse button |
| Divine healing | Q |
| Pause | Escape |

Talk to Lakshman, rest at the shrine, and cross the river using the stone platforms. Light every lamp and defeat every Rakshasa in the stage, then interact with the gate to advance. Aim left or right with the mouse or face a direction and hold J. Jump over spectral bolts and watch for glowing attack cues. Veil of the Falls adds ranged foes, and The Sealed Sanctum ends with a guardian.

Green herbs restore health. The gold Sunfire pickup doubles arrow damage and increases the bow's fire rate for eight seconds. Divine healing uses 40 energy to recover 35 health. Falls and defeat return Shri Ram to the shrine or stage start. Continue Journey restores the active stage, defeated enemies, lamp progress and XP from this browser. New Journey replaces the stored journey when it first records progress.

Settings offers English and Hindi, remappable controls, touch controls, music and effects volume, and three graphics presets. Graphics changes apply when the forest is entered again. Audio starts after user interaction.

The original menu and forest paintings and the pixel character sheet are under `src/assets`. The game builds pixel-aligned sprite frames from the character sheet in `src/game/animations`. Music and effects use synthesised Web Audio. All dialogue is original to this adaptation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities and [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for subsequent phases.
