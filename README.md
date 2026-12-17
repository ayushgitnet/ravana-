# RAVANA — The Path of Dharma

An original Ramayana-inspired adventure through Dandakaranya. Shri Ram is searching for Lakshman, who vanished in an illusion. Sita is safe at a nearby ashram. This playable forest story, its puzzles, dialogue, guardian and relics are fictional adaptations.

## Run locally

Use Node.js 22.12 or later with npm.

```powershell
npm.cmd install
npm.cmd run dev -- --host localhost --strictPort
```

Open [the game](http://localhost:5173). Select **Begin Journey** to watch the opening (about one minute). The music starts with your first gesture. **Continue Journey** uses this browser's latest safe landing. **Replay opening** returns to the title without writing a save.

## On the trail

Head east past the spotted deer to speak with Rishi Aruna. Ask how you can help to discover an optional mystery. West of the starting tree is Sita’s ashram. Hold jump to reach the high shelves. Every gate needs an interaction, and approaching one never ends your journey.

| Action | Default |
|---|---|
| Move, walk slowly | A / D or arrow keys, hold V to walk |
| Jump, dash | Space, left Shift |
| Talk, inspect, advance dialogue | E |
| Dialogue choices | Click or use the number keys |
| Journal, map, pouch | J, M, I |
| Blessings | Q |
| Light arrow, use herb | K, F |
| Lakshman’s orders and conversation after rescue | C |
| Pause, dismiss panel | Esc |

Open Settings to reassign controls. The journal shows an optional hint and lets you track a side quest alongside the rescue. Light arrows point out nearby landmarks. Rest at the sacred tree to replenish your quiver, energy and health. No puzzle requires arrows. Assist restores energy, Wait leaves Lakshman in the current room, Follow recalls him, and Interact sends him to the second bell.

The five optional stories begin with Aruna, Sita, Atri, the temple pages and a stone under the eastern tree. After the reunion the forest remains open. The story beyond this region is deferred.

## Hindi voice acting

The 30-line V7 demo uses local AI-generated Hindi recordings. For development, run `npm.cmd run voice:studio` and open [Voice Studio](http://127.0.0.1:5188/). The [review reel](docs/voices/RAVANA-V7-review.ogg) has [timed captions](docs/voices/RAVANA-V7-review.vtt). Browser speech is opt-in. Dialogue autoplay is optional and waits at choices. The opening follows each take and keeps the original one-minute timing when muted. The temple sky stones give one proximity clue per journey and two extra hints on request. Inscriptions remain readable as puzzle objects even when subtitles are off.

See [voice credits](VOICE_CREDITS.md) and the [recording sheet](VOICE_ASSETS_REQUIRED.md). With Vite running, use `node scripts/voices.mjs` for the Chrome playback and recording checks.

## Check the build

Run `npm.cmd test` for logic and mocked audio tests and `npm.cmd run build` for the production bundle. With the Vite server running and Chrome installed, use `npm.cmd run test:story` for browser regression checks or `npm.cmd run test:story -- --film` for the complete opening as well. Optional environment variables are GAME_URL and CHROME_PATH. The test uses a new browser context. Its later interactions reposition the player between landmarks, so the elapsed time is unsuitable for measuring game length.

See [reconstruction notes](RECONSTRUCTION_PLAN.md), [art register](docs/PATH_ART.md) and [audio status](AUDIO_CREDITS.md). Earlier design and upgrade documents describe previous prototypes.
