# Architecture

Story Mode now enters through `src/path/App.tsx`. See [the active module map and save contract](RECONSTRUCTION_PLAN.md#current-build). The remaining notes describe the earlier implementation retained for reference.

## Earlier prototype

React owns menus, settings, dialogue, pause and HUD. A lazy-loaded Phaser 3 scene owns Arcade Physics, camera, collision, frame updates and rendering. Zustand exposes semantic state changes between them. Scenes keep velocity and animation state local to avoid React renders every frame.

| Path | Responsibility |
|---|---|
| src/game/scenes | Phaser scene lifecycle |
| src/game/entities | Player input and movement, Rakshasa state machines |
| src/game/systems | Saves, input, audio and future quest systems |
| src/game/levels | Data-driven terrain, objectives and scene entry points |
| src/game/dialogues | Original dialogue and English/Hindi text |
| src/game/animations | Pixel atlas packing, pose mapping and distance-driven gait |
| src/game/config | Engine constants |
| src/game/abilities, src/game/bosses | Reserved for combat phases |
| src/components, src/hooks | React interface and Phaser mounting |
| src/store | Zustand runtime state |
| src/assets | Bundled artwork and replaceable runtime art |
| src/utils, src/tests | Shared helpers and regression verification |

Versioned local storage snapshots record the stage, shrine, lamps, motes, defeated enemies, supply chests, arrows, XP and completion. The selection screen starts or resumes an isolated run. Invalid or unavailable storage falls back safely. Restarting a scene reconstructs derived objects from its run state. Returning to the menu destroys Phaser and the scene's objects. Settings are stored separately from progress.

Phaser selects WebGL or Canvas automatically. The viewport fits the container using a fixed logical resolution. Graphics presets scale the number of ambient particles. The forest scene loads the character sheets, packs final-resolution frames, and releases the source textures. Combat reuses a fixed projectile pool. Bow release commits the shot and the arrow spend, while enemy defeat commits its reward and the stable encounter ID together.
