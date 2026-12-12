# RAVANA · Audio credits

The project snapshot at 8596dc7 contains the original eight-note Web Audio motif in `src/assets/audio/moonTheme.ts`. No Suno recording or previous AUDIO_CREDITS.md was present in that tree or available history. No commercial soundtrack was imported.

Story Mode uses that motif on the title screen. `src/path/sound.ts` adds original synthesized variations for the court, exile, forest, ashram, temple, cave, guardian and reunion. A single score timer drives a plucked harmonic voice and bass drone. Filtered noise, steps, bird calls and pitched chimes are synthesized. These are development mixes. Live instrumental recordings, dedicated river and foliage loops and recorded narration are outstanding.

To restore the original recording, place the user's file at `src/assets/audio/ravana-theme.mp3` and restart Vite or rebuild. The first file with ravana, suno or theme in its name and a lowercase mp3, ogg, wav or m4a extension is selected automatically. Only the title plays that recording. The synthesized motif is the fallback if playback fails. Check the recording's creator credit and distribution rights before release.

The optional narrator uses the browser’s Hindi speech synthesis. Opening subtitles are the supplied adaptation script. Core spoken lines use Devanagari, while incidental dialogue uses the displayed Hinglish as fallback text. Voice availability and pronunciation vary by machine. Music ducks during speech and resumes after end, cancellation or error.
