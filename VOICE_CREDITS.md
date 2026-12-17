# RAVANA V7 voice production

## Sources and review status

All current spoken performances are AI-generated. No actors were cloned, no human recordings were supplied and no paid synthesis was requested. All 30 V7 cues need Hindi listening review. The remaining 81 entries use V6 synthetic takes, including audition clips and room or quest descriptions that now appear silently. Characters may change timbre between the demo and older dialogue. Keep campaign replacement on hold until casting is reviewed.

The demo uses eight fixed presets from [Supertone Supertonic 3](https://huggingface.co/Supertone/supertonic-3/tree/3cadd1ee6394adea1bd021217a0e650ede09a323) under the model's [OpenRAIL-M terms](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE). The downloadable game contains rendered audio. The generation models and Python dependencies stay in the development cache. The local model receives Hindi text, preset, synthesis pace and punctuation. It has no explicit acting or emotional intensity parameter. The director notes guide performance review and replacement recording. No fabricated breaths, pitch shifting or actor reference audio were used for V7.

| Role | Preset | Direction |
|---|---|---|
| Narrator | M2 | Measured storyteller |
| Dasharath | M5 | Private grief under royal restraint |
| Kaikeyi | F3 | Resolve building through the two requests |
| Shri Ram | M4 | Quiet confidence and reassurance |
| Sita | F1 | Warm and firm |
| Lakshman | M1 | Youthful, quick to respond |
| Rishi Aruna / Sant Maharaj | M3 | Patient, thoughtful guide |
| Puzzle narrator | F2 | An invitation to notice details |

V6 used [Kokoro-82M](https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX/tree/1939ad2a8e416c0acfeecc08a694d14ef25f2231), listed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0), with eSpeak NG for Hindi phonemization. Catalog voice IDs record the two legacy presets and the second preset's weight. Browser fallback is optional and off by default. Its voices remain subject to device and service terms.

## Review

Run `npm.cmd run voice:studio` and open [Voice Studio](http://127.0.0.1:5188/). This separate loopback server is absent from production. Select a role or listen in scene order. Compare versions using the take selector. Earlier scripts can have different wording. The panel plays dry audio. Use the game for the final mix.

* **Approve voice** and **Recast** log casting decisions in `src/path/voices/casting.json`. No bulk generation follows.
* **Approve take** selects an individual performance. **Reject** excludes it. **Reset review** returns it to pending. **New local take** creates another Supertonic rendition of one demo line without deleting earlier files.
* The manifest uses matching scripts and intact files. Explicitly approved versions come first. Within each review group the order is human, imported neural, then local Supertonic. Newest wins a tie. An unavailable demo falls back to the paired V6 script and recording. If playback fails, compatible alternate takes precede optional Hindi browser speech. Otherwise the game continues silently.
* The [recording sheet](VOICE_ASSETS_REQUIRED.md) and [JSON manifest](public/assets/audio/voices/manifest.json) describe current selections. The [session log](src/path/voices/takes.json) retains hashes, measured duration, beat starts, levels, preset, seed and script for each take. Archive files can remain on disk after rejection. Remove unlicensed material before distribution.

## Development workflow

Node 22.12+ runs the manifest and Studio. Only local rendering and WAV import need Python. The environment and model are already cached on the development machine. For another machine use the following PowerShell commands from the project root.

```powershell
py -m venv .npm-cache/vo/env
$python = '.\.npm-cache\vo\env\Scripts\python.exe'
& $python -m pip install -r scripts/voice-requirements.txt
& $python scripts/setup-voices.py
& $python scripts/generate-voices.py
npm.cmd run voice:validate
```

Edit [demo.json](src/path/voices/demo.json) to change the directed script. Generation only visits those 30 IDs. Matching inputs and hashes reuse existing audio. Use `--line film_grief --force` for another rendition of one cue. Run `npm.cmd run voice:manifest` to rebuild indexes after manual asset changes. `scripts/voice-reel.py` rebuilds the dry review reel and WebVTT file in docs/voices. The exported reel is a snapshot.

Supply one licensed WAV per thought, named `film_grief.1.wav`, `film_grief.2.wav` and so on. Import using `scripts/generate-voices.py --line film_grief --source human --folder PATH --credit "Performer and release reference"`. Use `--source neural` for expressive provider exports. Imports preserve internal dynamics, trim excess silence and apply short boundary fades. Integrated loudness targets −19 LUFS, constrained by peak headroom. Inspect actual levels in Studio.

The optional [ElevenLabs speech adapter](scripts/eleven-take.py) follows the [speech endpoint](https://elevenlabs.io/docs/api-reference/text-to-speech/convert) and [v3 audio tags](https://elevenlabs.io/docs/help-center/product/core-capabilities/text-to-speech/how-do-audio-tags-work-with-eleven-v3-and-v4). It is dry-run by default and has only been tested offline. A paid run requires explicit authorization for the same single line, a licensed provider voice ID in ELEVEN_VOICE_ followed by the uppercase character ID, and ELEVENLABS_API_KEY in the private process environment. Keep credentials outside the project and Vite environment. The studio and game never call paid services.

