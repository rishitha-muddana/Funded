"""Render the picture, add the soundtrack, and write the web copy, poster and preview."""
import subprocess as sp, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import film as F, score
O, P = F.ROOT / "film/out", F.ROOT / "public"
for f in ("picture.mp4", "master.mp4", "cues.json"): (O / f).unlink(missing_ok=True)
F.st.render(F.scene, str(O / "picture.mp4"), F.SECONDS, fps=F.FPS, crf=17, threads=2)
F.st.finish(str(O / "picture.mp4"), str(O / "master.mp4"), F.SECONDS, F.FPS, bed=score.MIX, log=str(O / "cues.json"))
ff = ["ffmpeg", "-y", "-v", "error"]
sp.run(ff + ["-i", O / "master.mp4", "-c", "copy", "-movflags", "+faststart", P / "funded.mp4"], check=True)
sp.run(ff + ["-ss", str(F.A("d5") + .7), "-i", O / "master.mp4", "-frames:v", "1", "-q:v", "3", P / "poster.jpg"], check=True)
