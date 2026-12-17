"""Optional offline batch adapter for one V7 cue. Dry run unless explicitly authorized."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import re
import subprocess
import sys
from urllib.request import Request, urlopen

import soundfile as sf

script = json.loads(Path("src/path/voices/demo.json").read_text(encoding="utf8"))
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("line", choices=list(script["lines"]))
parser.add_argument("--authorize-paid-line", metavar="SAME_LINE_ID")
parser.add_argument("--take",type=int,default=1)
args = parser.parse_args()
line = script["lines"][args.line]
speaker = line["speakerId"]
voice = os.getenv("ELEVEN_VOICE_" + speaker.upper(), "")
key = os.getenv("ELEVENLABS_API_KEY")
# v3 accepts inline direction. Performance and language quality vary by preset.
directions = {
    "sorrowful":"sorrowful", "determined":"firmly", "compassionate":"warmly",
    "reflective":"thoughtfully", "authoritative":"confidently", "mysterious":"curious",
    "reassuring":"reassuringly", "calm":"calmly", "joyful":"happily",
    "surprised":"surprised", "concerned":"concerned", "devotional":"softly",
}
prompt = directions[line["emotion"]]
if line["intensity"] < 3:
    prompt = "gently, " + prompt
bodies = [json.dumps({"model_id":"eleven_v3", "language_code":"hi",
                      "text":f"[{prompt}] {b['spokenText']}"}, ensure_ascii=False).encode()
          for b in line["beats"]]
print(args.line, speaker, prompt, len(bodies), "beats")
if args.authorize_paid_line != args.line:
    sys.exit("Dry run completed. No requests sent." if args.authorize_paid_line else 0)
if not key or not re.fullmatch(r"[a-zA-Z0-9_-]+",voice):
    sys.exit("Set the server-side key and a licensed voice ID for this speaker.")
folder = Path(".npm-cache/vo/eleven")
folder.mkdir(parents=True,exist_ok=True)
for i,body in enumerate(bodies,1):
    cache = folder / (hashlib.sha256(body+voice.encode()+str(args.take).encode()).hexdigest()+".mp3")
    if not cache.exists():
        req = Request("https://api.elevenlabs.io/v1/text-to-speech/"+voice+"?output_format=mp3_44100_128",
                      data=body,headers={"xi-api-key":key,"Content-Type":"application/json"})
        with urlopen(req,timeout=90) as response:
            data = response.read()
        sf.info(io.BytesIO(data))
        cache.write_bytes(data)
    samples,sr = sf.read(cache)
    sf.write(folder / f"{args.line}.{i}.wav",samples,sr,subtype="PCM_24")
subprocess.run([sys.executable,"scripts/generate-voices.py","--line",args.line,"--source","neural",
                "--folder",str(folder),"--credit","Eleven v3 / "+speaker],check=True)

