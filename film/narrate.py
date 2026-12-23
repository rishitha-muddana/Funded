"""Records the narration with Kokoro, an open voice model (Apache 2.0). Usage: python film/narrate.py MODEL.onnx VOICES.bin"""
import json, sys
from pathlib import Path
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from script import LEAD, SCRIPT, SECTIONS
k = Kokoro(sys.argv[1], sys.argv[2]); t = LEAD; parts, marks, SR = [np.zeros(int(LEAD * 24000))], {}, 24000
for key, line, gap, speed in SCRIPT:
    a, SR = k.create(line, voice="af_heart", speed=speed, lang="en-us")
    loud = np.where(np.abs(a) > .012)[0]; a = a[max(0, loud[0] - 500): loud[-1] + 1300]
    marks[key] = [round(t, 3), round(t + len(a) / SR, 3)]; parts += [a, np.zeros(int(gap * SR))]; t += len(a) / SR + int(gap * SR) / SR
v = np.concatenate(parts); D = Path(__file__).parent / "voice"
f = lambda s: f"{int(s // 60):02}:{s % 60:06.3f}"
(D.parent.parent / "public/funded.vtt").write_text("WEBVTT\n\n" + "\n".join(f"{f(marks[k][0])} --> {f(min([marks[k][1] + .2] + [v[0] for v in marks.values() if v[0] > marks[k][0]]))}\n{l}\n" for k, l, *_ in SCRIPT))
json.dump([" ".join(l for k, l, *_ in SCRIPT if k[0] in s) for s in SECTIONS], open(D.parent.parent / "data/narration.json", "w"), indent=1)
sf.write(D / "narration.flac", v, SR); json.dump(marks, open(D / "marks.json", "w"), indent=0); print(round(t, 2), "seconds", len(" ".join(s[1] for s in SCRIPT).split()), "words")
