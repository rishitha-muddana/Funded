# The film

`python3 film/make.py` renders `public/funded.mp4` at 1920 × 1080 and 60 frames a second. It needs FFmpeg with libx264, the packages in `film/requirements.txt` and a copy of [Cinetic](https://github.com/Leonxlnx/cinetic). Set `CINETIC` to its `skills/cinetic-studio/scripts` folder. `python3 film/film.py still 6.6 28` draws stills at those seconds instead.

- **Words.** `film/script.py` holds every line, the pause after it and how fast it's spoken. `film/narrate.py` records them and writes the captions, the timings and the written version on the site.
- **Voice.** A computer voice from [Kokoro](https://github.com/thewh1teagle/kokoro-onnx), an open model.
- **Picture.** `film/film.py` draws each scene from the narration's timings. The counts and quotes come from the project's own data files, and it stops if they no longer match what the narrator says.
- **Sound.** `film/score.py` makes the music and effects. Nothing is sampled or licensed.
- **Website shots.** `film/screens.mjs` photographs the real site.
