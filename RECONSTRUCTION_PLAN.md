# RAVANA — The Path of Dharma

## Audit and recovery
The pre-change working tree, including untracked illustrations and docs, is stored in local branch `backup/pre-path-of-dharma` at `8596dc7`. The main index and branch were left intact. Use a separate worktree to inspect this snapshot.

Vite and React mount a Phaser 3 Arcade Physics canvas with a 576 × 324 simulation. Zustand bridges menus and the scene. The previous ForestScene reads numbered routes from stages, search and janasthana. Its gate predicate, save snapshot, encounter spawns, stage-specific UI and advanceRun reset provide a repeated lamp-and-enemy loop. The old layers after Dandakaranya use reduced sprites and stone fills. The old prologue renders SVG people. None of these paths should drive Story Mode.

Keep the illustrated PNG sheets, transparent terrain atlas, painted valley, waterfall, foliage, PlayerMotion, soft lighting, input remapping and Web Audio motif. The initial working tree and Git history contain no Suno audio file or audio credits. Preserve any supplied recording separately from synthesized audio.

## Delivery order
1. Route the entry point to a connected graph, semantic discoveries, versioned snapshots, dialogue and quest events. Keep the old data for migration and reference only.
2. Replace the film with seven painted shots and timed Hinglish lines. Build a forest junction, ashram, temple, underground light puzzle, guardian and reunion.
3. Add companion orders, two independent optional adventures, a return route, journal, map, inventory and blessings.
4. Check artwork, audio transitions, persistence, collision, puzzles, cinematics and controls in Chrome. Record evidence and remaining work.
5. Continue beyond the forest only after this slice passes review. No placeholder campaign.

## Current build

`src/main.tsx` now mounts `src/path/App.tsx`. The title offers one continuous journey. The old ForestScene, stage catalogue, combat encounters and earlier story screens remain on disk for comparison and old save parsing. They never advance this world. The original low-level Player still reads the first legacy animation profile and the settings store. The new scene does not change that profile when switching regions.

| Responsibility | Files under src/path |
|---|---|
| Room graph, entry conditions, painted objects and proximity queries | world.ts |
| Story snapshot, safe landings, flags, subscriptions, panel transitions and persistence | state.ts |
| Dialogue choices, story consequences, gated sites, sacred lamps and rewards | director.ts |
| Objectives, prerequisites, optional tracking and lore | quests.ts |
| Paired dials, beam routing, reverse echoes, shares, bell timing, flowers and manuscript | Puzzles.tsx |
| Physics, traversal, camera, texture registration, companion orders and particles | WorldScene.ts |
| Cinematic time and narrative lines | Film.tsx |
| Contextual menus, remapping, map and HUD | App.tsx, Panels.tsx, Chart.tsx, keys.ts, path.css |
| Music, effects, cancellation and speech ducking | sound.ts |

The store provides a single event source for menus and Phaser. Grounded positions periodically persist alongside interaction and travel changes. Continue reads `ravana.path.v1`. A valid earlier forest save supplies the initial quiver while retaining its own key. Stage numbers do not map to any story decisions. Completed conversation outcomes persist. Interrupted dialogue starts over at the speaker. The guardian saves each completed round. Settings and key mappings are separate browser preferences.

## Playable scope

Ten named places form a network. Dandakaranya connects to the protected ashram, a playable memory, the high temple and the waterfall. The manuscript opens an optional route through the inner archive to the cistern. The hidden shrine lies behind the falls. The Hall of Echoes connects back to the ashram once the brothers reunite.

The Lost Companion leads into A lamp in the window. The five optional adventures cover the shrine, Sita’s plants, Atri’s spring, the keeper’s manuscript and Vishwamitra’s memory. The guardian is a fictional peacock whose attempt to keep visitors safe has imprisoned them. His echo is resolved by listening. No enemy kill, light arrow or optional quest gates the rescue.

## Verification and limits

- The production build and 22 Vitest checks passed. They cover the existing movement and save tests, all interaction surface registrations, story requirements, puzzle state spaces, migration, shot timings and mocked music ducking. The build warns about the 1.21 MB lazy Phaser chunk.
- A Chrome playback run recorded the seven cuts at about 0, 8, 17, 27, 37, 46 and 54 seconds and entered gameplay at 59.96 seconds. Pause, resume, replay and skip were exercised. The browser route uses muted narration. Voice availability, pronunciation and the final external music mix need listening tests.
- Chrome checked real A/D-style movement and jumps to the upper temple door and both temple climbs, a reload on a raised shelf, remapped interaction, the main and optional quests, the four companion orders, the cooperative bells, all ten places, journal, pouch, map, and save restoration. The regression harness repositions Ram between later landmarks to exercise proximity, dialogue and puzzle inputs. It is not a continuous human playthrough. Duration of 15–25 minutes and sustained 60 FPS on typical Windows laptops remain unverified.
- Several areas share painted plates. Character animation uses illustrated frame sequences, with camera motion and cutout animation in conversation and film. Individual facial performances and additional motion drawings remain open. See [art register](docs/PATH_ART.md) and [audio credits](AUDIO_CREDITS.md).
- Agastya, Panchavati and subsequent arcs remain outside this build. Keep them out of the playable map until their story interactions and art are ready.
- One rerun returned to the title while files were changing. The full film run and isolated final rerun passed without browser errors. Use a dedicated development server without file writes during regression runs.
