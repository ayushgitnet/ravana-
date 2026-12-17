"""Export a dry listening copy of the current demo in story order, plus timed captions."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy.signal import resample_poly
from math import gcd

base = Path("src/path/voices")
active = json.loads((base/"active.json").read_text(encoding="utf8"))
script = json.loads((base/"demo.json").read_text(encoding="utf8"))
dest = Path("docs/voices")
dest.mkdir(exist_ok=True)
rate = 44100
track = []
captions = ["WEBVTT", "", "NOTE AI-generated Hindi performance demo for review", ""]
context = ""


def stamp(t):
    ms = round(t)
    return f"{ms//3600000:02d}:{ms//60000%60:02d}:{ms//1000%60:02d}.{ms%1000:03d}"


for name in script["lines"]:
    line = active[name]
    if context and context != line["context"] and not name.startswith("film_"):
        track.append(np.zeros(rate))
    context = line["context"]
    start = 1000 * sum(map(len,track)) / rate
    audio, sr = sf.read(Path("public/assets/audio/voices")/line["audioFile"])
    if sr != rate:
        divisor = gcd(sr, rate)
        audio = resample_poly(audio, rate//divisor, sr//divisor)
    track.extend([audio, np.zeros(round(rate*line["gapMs"]/1000))])
    for i,b in enumerate(line["beats"]):
        end = line["beats"][i+1]["startMs"] if i+1 < len(line["beats"]) else line["durationMs"]
        captions.extend([stamp(start+b["startMs"])+" --> "+stamp(start+end),
                         line["speakerName"]+" · "+b["subtitle"],""])
wave = np.concatenate(track)
with sf.SoundFile(dest/"RAVANA-V7-review.ogg", "w", rate, 1, subtype="VORBIS",compression_level=.2) as out:
    for start in range(0,len(wave),8192):
        out.write(wave[start:start+8192])
assert sf.info(dest/"RAVANA-V7-review.ogg").frames == len(wave)
(dest/"RAVANA-V7-review.vtt").write_text("\n".join(captions),encoding="utf8")
print(len(script["lines"]),"lines,",round(len(wave)/rate,1),"seconds")

