"""Local Hindi sessions. Run from the project root. Never contacts a speech service."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

import numpy as np
import pyloudnorm as pyln
import soundfile as sf
from scipy.signal import resample_poly
from math import gcd

BASE = Path("src/path/voices")
AUDIO = Path("public/assets/audio/voices")
INDEX = BASE / "takes.json"
SCRIPT = json.loads((BASE / "demo.json").read_text(encoding="utf8"))
MODEL = Path(os.environ.get("SUPERTONIC_DIR", ".npm-cache/vo/supertonic-3"))
SR = 44100
REVISION = "3cadd1ee6394adea1bd021217a0e650ede09a323"
meter = pyln.Meter(SR)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def prepare(samples, rate):
    if rate != SR:
        factor = gcd(rate, SR)
        samples = resample_poly(samples, SR // factor, rate // factor)
    if not np.isfinite(samples).all():
        raise ValueError("Non-finite audio")
    # Retain soft attacks, final consonants and room tone. Do not gate internal breaths.
    active = np.flatnonzero(np.abs(samples) > .002)
    if not active.size or active[-1] - active[0] < SR * .18:
        raise ValueError("Empty or truncated beat")
    audio = samples[max(0, active[0]-int(.045*SR)):active[-1]+int(.095*SR)].copy()
    ramp = np.linspace(0, 1, int(.006 * SR))
    audio[:len(ramp)] *= ramp
    audio[-len(ramp):] *= ramp[::-1]
    return audio


def master(beats, line):
    parts, starts = [], []
    for audio, beat in zip(beats, line["beats"], strict=True):
        starts.append(round(sum(map(len, parts)) * 1000 / SR))
        parts.extend([audio, np.zeros(round(SR * beat["pauseMs"] / 1000))])
    y = np.concatenate(parts)
    loudness = meter.integrated_loudness(y)
    if not np.isfinite(loudness):
        raise ValueError("Invalid loudness")
    # One gain for the entire performance. Keep the dynamics between thoughts.
    y *= min(10 ** ((-19 - loudness) / 20), .81 / np.max(abs(y)))
    return y, starts


def run(args):
    records = json.loads(INDEX.read_text(encoding="utf8")) if INDEX.exists() else {}
    engine = None
    selected = [args.line] if args.line else SCRIPT["lines"]
    for key in selected:
        line = SCRIPT["lines"][key]
        role = line["speakerId"]
        voice = SCRIPT["cast"][role]
        source = args.source
        paths = []
        if source != "supertonic":
            if not args.folder or not args.credit:
                raise ValueError("Supply --folder and --credit for licensed imports")
            paths = [Path(args.folder) / f"{key}.{i+1}.wav" for i in range(len(line["beats"]))]
        inputs = [line, source, args.credit, voice, REVISION, digest(Path(__file__).read_bytes()),
                  [digest(p.read_bytes()) for p in paths]]
        signature = digest(json.dumps(inputs, sort_keys=True).encode())
        takes = records.setdefault(key, [])
        if not args.force and any(t["signature"] == signature and (AUDIO/t["file"]).is_file()
                                  and digest((AUDIO/t["file"]).read_bytes()) == t["sha256"] for t in takes):
            continue
        seed = int.from_bytes(os.urandom(4))
        np.random.seed(seed)
        audio = []
        if paths:
            for file in paths:
                y, rate = sf.read(file, always_2d=True)
                audio.append(prepare(y.mean(axis=1), rate))
        else:
            if engine is None:
                from supertonic import TTS
                engine = TTS(model="supertonic-3", model_dir=MODEL, auto_download=False, intra_op_num_threads=4)
            style = engine.get_voice_style(voice_name=voice)
            for beat in line["beats"]:
                # The preset model accepts text, language and pace. No emotion tags or pitch shifts.
                text = beat["spokenText"].replace("।", ".")
                y, _ = engine.synthesize(text, voice_style=style, lang="hi", total_steps=12, speed=beat["pace"])
                audio.append(prepare(y.flatten(), engine.sample_rate))
        y, starts = master(audio, line)
        rel = f"{role}/{key}.v7-{len(takes)+1:02}.ogg"
        target = AUDIO / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        sf.write(target, y, SR, format="OGG", subtype="VORBIS", compression_level=.25)
        decoded, rate = sf.read(target)
        if np.max(abs(decoded)) >= 1:
            raise ValueError(f"Clipped take {key}")
        take = dict(file=rel, source=source, voice=voice if not paths else args.credit,
                    durationMs=round(len(decoded)*1000/rate), starts=starts, review="pending",
                    seed=seed, signature=signature, sha256=digest(target.read_bytes()),
                    lufs=round(meter.integrated_loudness(decoded),1),
                    peakDb=round(20*np.log10(np.max(abs(decoded))),1), script=line)
        takes.append(take)
        tmp = INDEX.with_suffix(".tmp")
        tmp.write_text(json.dumps(records, ensure_ascii=False, indent=2)+"\n", encoding="utf8")
        tmp.replace(INDEX)
        print(key, take["durationMs"], take["lufs"], flush=True)
    if not args.render_only:
        subprocess.run(["node","--experimental-strip-types","scripts/voice-assets.mjs"],check=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--line", choices=list(SCRIPT["lines"]))
    parser.add_argument("--source", choices=["supertonic","human","neural"], default="supertonic")
    parser.add_argument("--credit")
    parser.add_argument("--folder")
    parser.add_argument("--force", action="store_true")
    parser.add_argument("--render-only",action="store_true")
    args = parser.parse_args()
    if args.force and not args.line:
        parser.error("Regenerate one line at a time with --line")
    run(args)

