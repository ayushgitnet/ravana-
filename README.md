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
| Precision walk | Hold C while moving |
| Jump | Space |
| Dash | Left Shift |
| Interact | E |
| Shoot bow | J or left mouse button |
| Divine healing | Q |
| Defensive shield | F |
| Pause | Escape |

Talk to Lakshman, rest at the shrine, and cross the river using the stone platforms. Light every lamp and defeat every Rakshasa in the stage, then interact with the gate to advance. Click to aim or face a direction and hold J. An arrow leaves the bow after the draw. Watch for armoured shields, Maya doubles, diving enemies, and the guardian's ground wave.

Start with 15 arrows and carry up to 30. Defeated Rakshasas award arrows. A sacred supply chest grants up to 10, and each shrine can repeatedly top up an almost empty quiver to 8. Continue Journey preserves your arrow count. The Akshaya Tarkash reserve rule is implemented and will unlock when the Dushana chapter is added.

Green herbs restore health. The gold Sunfire pickup doubles arrow damage and increases the bow's fire rate for eight seconds. Divine healing uses 40 energy to recover 35 health, and the brief defensive shield uses 20 energy. Falls and defeat return Shri Ram to the shrine or stage start. Continue Journey restores the active stage, defeated enemies, lamp progress and XP from this browser. New Journey replaces the stored journey when it first records progress.

Settings offers English and Hindi, remappable controls, touch controls, music and effects volume, and three graphics presets. Graphics changes apply when the forest is entered again. Audio starts after user interaction.

The original environment artwork and generated character pose sheets are under `src/assets`. The game builds pixel-aligned sprite atlases in `src/game/animations`. Shri Ram has individual movement and archery keyframes. Some turning, recovery and enemy locomotion frames are procedural variants of those illustrations. Music and effects use synthesised Web Audio. All dialogue is original to this adaptation.

See [ARCHITECTURE.md](ARCHITECTURE.md) for module responsibilities and [DEVELOPMENT_ROADMAP.md](DEVELOPMENT_ROADMAP.md) for subsequent phases.
