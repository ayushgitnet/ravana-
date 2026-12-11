# Architecture

React owns menus, settings, dialogue, pause and HUD. A lazy-loaded Phaser 3 scene owns Arcade Physics, camera, collision, frame updates and rendering. Zustand exposes semantic state changes between them. Scenes keep velocity and animation state local to avoid React renders every frame.

| Path | Responsibility |
|---|---|
| src/game/scenes | Phaser scene lifecycle |
| src/game/entities | Controller and future enemy state machines |
| src/game/systems | Saves, input, audio and future quest systems |
| src/game/levels | Data-driven terrain, objectives and scene entry points |
| src/game/dialogues | Original dialogue and English/Hindi text |
| src/game/animations | Temporary sprite frames and animation definitions |
| src/game/config | Engine constants |
| src/game/abilities, src/game/bosses | Reserved for combat phases |
| src/components, src/hooks | React interface and Phaser mounting |
| src/store | Zustand runtime state |
| src/assets | Bundled artwork and replaceable runtime art |
| src/utils, src/tests | Shared helpers and regression verification |

Versioned local storage snapshots record the shrine, activated lamps, collected motes, XP and completion. The selection screen starts or resumes an isolated run. Invalid or unavailable storage falls back safely. Restarting a scene reconstructs derived objects from its run state. Returning to the menu destroys Phaser and the scene's objects. Settings are stored separately from progress.

Phaser selects WebGL or Canvas automatically. The viewport fits the container using a fixed logical resolution. Graphics presets scale the number of ambient particles. Chapter art is loaded through the scene entry point. Final atlases, projectile pools, boss phases and wider campaign transitions come with their respective development phases.
