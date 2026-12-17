# RAVANA voice quality audit

## V6 baseline

The active React entry point is `src/path/App.tsx`. The dialogue manager is split across `director.ts`, `state.ts`, `Panels.tsx` and `Puzzles.tsx`. The cinematic timeline lives in `Film.tsx`. The mixer is `sound.ts` and playback lives in `voices/VoiceManager.ts`. The older game components are outside this path.

* All 111 V6 files are local synthetic Kokoro takes. The browser is a recovery path on decode failure, missing audio or suspended Web Audio. The active game passes Devanagari to Hindi voices only. It does not send Roman subtitles to an English voice.
* The 25 presets use different combinations of a small set of base styles, including four Hindi presets. They share timbres. They have no independent dramatic performance model. In the cached renderer, emotion adjusts speed for a few states. Some retakes use interpolation that changes pitch and timing together.
* The renderer breaks sentences apart, normalizes each line by peak and RMS and inserts the same 5,200 samples of silence per sentence at 24 kHz. It maps most endings to a period. The runtime adds 410 ms between film cues and 550 ms for autoplay. This can flatten questions, hesitation and responses.
* The dialogue includes instructions and several long explanations. Room introductions repeat on re-entry. Every line appears in full. The cinematic already waits for audio completion, but subtitle and portrait behavior do not follow individual thoughts.
* The mixer uses a single delayed copy with a low-pass filter. This can sound detached in quiet scenes. Ducking resets after every line. No Suno audio file is present in this checkout. The existing loader and synthesized score remain available.
* The asset register records presence only. It lacks measured duration, input identity, take history, performance approval and a reproducible rendering tool.

These are observations about code and files. They do not establish how any performance sounds.

## V7 review gate

Compare the demo and prior recordings at matched perceived level. Listen for pronunciation of names, natural breath points, consistent age, phrasing in replies and sincerity in the exile scene. Check headphones and small speakers against the score. Reject a take if the meaning, vocal identity or timing is wrong. Check captions and silence around interruptions separately. A take requires explicit listener approval. Automated waveform, playback and gameplay checks cannot substitute for that review.

