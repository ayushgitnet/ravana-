# RAVANA V4 · Dandakaranya visual pilot

## Findings

Phaser renders 576 × 324 with nearest-neighbour filtering. The pose packer discards translucent edges and reduces the hero to 68 × 61. A single background, rectangular stone fills and a rigid follow camera flatten the forest. HUD panels and keyboard hints compete with the play area. Preserve the existing simulation scale, combat, quest order, keyboard mappings and save key.

## Sequence and release gate

1. Produce original painted forest, transparent terrain, actors and vegetation. Record art gaps and replacement contracts in ASSET_REQUIREMENTS.md.
2. Separate simulation coordinates from output pixels. Render detailed frames with alpha, anchored feet, distance-based gait and timed actions. Keep other chapters playable on the existing scene.
3. Compose depth planes, ambience, camera easing and an optional returnable sanctuary. Record discoveries independently of story gates.
4. Integrate the forest title screen, lotus HUD, journal, map, accessibility and dialogue treatment.
5. Check screenshots, browser controls, room return, saves, tests and build. Measure frame delivery and record limitations. Defer regional rollout pending visual and performance review.

## Implemented pilot

[Menu](docs/forest/menu.jpg) · [Dandakaranya](docs/forest/dandakaranya.jpg) · [Lotus Hollow](docs/forest/lotus-hollow.jpg)

- The existing Phaser scene preloads the pilot art only on stage one. Low, medium and high select 1152 × 648, 1728 × 972 and 2304 × 1296 output over the original 576 × 324 simulation. The browser still scales the canvas to fit the available window. The title uses the valley plate and the first sage portrait shares the cast atlas.
- PlayerMotion drives a separate high-resolution PaintedActor. Travel distance selects the contact sequence, elapsed time selects idle cloth and interaction drawings. The hidden Arcade body retains its dimensions. CompanionController follows the trail and settles beside Ram on narrow terraces.
- MoonForest combines a continuous moonlit valley plate, atmospheric fog, middle-distance banyans, undergrowth, moss and rock terrain, near foliage and an emissive overlay. The horizon already contains sky, temple and mountains. Independent speeds range from 0.08 through 1.13. Soft light textures and looping particles avoid full-screen shader passes. Camera anticipation, dead zone, conversation zoom and room bounds share the gameplay camera.
- Rest at the first shrine to unlock Varuna and the passage. Press E at the arch just beyond the supply chest. Climb the two ledges and interact with the blue lamp for a one-time refill. The western arch returns to the trail. The map records discovery and the version-three save carries the offering flag. The chamber is optional. Continue resumes at the shrine.
- Title, map, journal, pause settings, first-region HUD and the first sage dialogue use the new presentation. The campaign remains on its existing quest sequence. Other stages retain their older terrain and actors.

## Verification on Windows

- npm test passed 15 tests. npm run build passed TypeScript and Vite. Vite flags the 1.21 MB Phaser chunk, loaded on game start. Nine new PNG sheets and plates total about 21.5 MB before GPU upload. Web delivery still needs compression and slower-network profiling.
- In a separate headless Chrome profile, opened the menu and skipped the introduction. Used movement, E, dialogue and jumps to reach the offering. Verified both characters settled at Y 118 on the upper terrace and the quiver reached 30. Verified return via the western arch, map discovery and all three resolution changes. Inspected the combat pose and east gate by repositioning the player. Verified entry into stage two with a cleared-objectives fixture.
- A 5.5 second steady forest sample at 1280 × 720, medium, Chrome WebGL with software rendering enabled, recorded 327 animation callbacks, averaging 59.3 per second. Three intervals exceeded 25 ms. Phaser readings dipped to about 38–48 during rapid live mode switches. These are short local measurements, not a guarantee for other hardware.

## Outstanding before wider adoption

Review frame continuity, foot contact during direction changes, the shared bow release pose, enemy in-betweens and sky separation. The map charts the first region only. Reduced motion limits the camera and environmental motion but some magical and cinematic effects remain. Validate mobile controls, a full unassisted campaign run and sustained laptop performance. See [asset requirements](ASSET_REQUIREMENTS.md) for the remaining artwork.
