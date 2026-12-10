# Scene Expression Direction studies

[한국어](README.ko.md) · [Agent Skill](../../skills/scene-expression-direction/SKILL.md)

## Paper Star

[<img src="media/paper-star-preview.gif" width="580" alt="Paper Star highlights: Miku waits by the harbor window, folds a paper star and sends it into sunrise">](media/paper-star.mp4)

[Full 50-second MP4](media/paper-star.mp4) · [Poster](media/paper-star-poster.jpg) · [Art, prompts and rights](ASSETS.md)

An original instrumental edit with Japanese on-screen lines. At an observatory by the harbor, Miku folds a paper star and sends it into the dawn. The sound, prop, window geometry and palette connect seven consecutive shots. The silent GIF selects four excerpts from the finished film. The MP4 has the complete edit and stereo score.

| Time | Scene expression | What changes |
|---|---|---|
| 00–08 | Single Hero Tableau | A close drawing carries the quiet opening. The first piano and bell figure leaves time for the gaze and the on-screen line. |
| 08–16 | Layered Illustration Tableau | The star begins as paper. The same window geometry recurs at a wider scale and the painted desktop covers the placed cel. |
| 16–22 | Manga Panel Sequence | The edit gives the decision, the star and the envelope distinct regions. The panels resolve in reading order. |
| 22–26 | Collage Montage | The music drops back. Prints and the mail seal make a route across the sea. |
| 26–34 | Chibi Interlude | The full instrumental groove arrives. An articulated chibi answers in a short hop and held smile. |
| 34–44 | Multiplane World Scene | The receiver shifts from desktop to rooftop. The sky opens, the rail crosses at near depth, and the paper star leaves. |
| 44–50 | Single Hero Tableau | A matched dawn drawing reconnects the window and gaze. The star has left her hands. The instrumental strips back, then resolves. |

## Individual GIF gallery

Each study is four seconds in 16:9. The animated tests share the existing Miku cels or use new art matched to the same Miku design. The abstract study carries her palette and paper star without a visible actor.

| Expression | GIF | Purpose |
|---|---|---|
| [Single Hero Tableau](../../skills/scene-expression-direction/references/single-hero-tableau.md) | <img src="media/single-hero-tableau.gif" width="245" alt="Single Hero Tableau preview"> | Quiet portrait and negative space; a small push gives the promise room to read. |
| [Layered Illustration Tableau](../../skills/scene-expression-direction/references/layered-illustration-tableau.md) | <img src="media/layered-illustration-tableau.gif" width="245" alt="Layered Illustration Tableau preview"> | Blue-hour depth, a separately registered Miku, real desk occlusion, and a paper key reveal. |
| [Cutout Performance](../../skills/scene-expression-direction/references/cutout-performance.md) | <img src="media/cutout-performance.gif" width="245" alt="Cutout Performance preview"> | Independent sleeves, legs, hair and head support a precise arm gesture. |
| [Chibi Interlude](../../skills/scene-expression-direction/references/chibi-interlude.md) | <img src="media/chibi-interlude.gif" width="245" alt="Chibi Interlude preview"> | A small SD performer, stepped smile and one supported hop respond to the refrain. |
| [Manga Panel Sequence](../../skills/scene-expression-direction/references/manga-panel-sequence.md) | <img src="media/manga-panel-sequence.gif" width="245" alt="Manga Panel Sequence preview"> | Read a character decision, then its object and consequence in three successive panels. |
| [Kinetic Poster](../../skills/scene-expression-direction/references/kinetic-poster.md) | <img src="media/kinetic-poster.gif" width="245" alt="Kinetic Poster preview"> | Apricot and ink blocks, a large 星 and a cropped pose reorganize an act break. |
| [Character Motion Graphics](../../skills/scene-expression-direction/references/character-motion-graphics.md) | <img src="media/character-motion-graphics.gif" width="245" alt="Character Motion Graphics preview"> | A star and line leave the character gesture on the same cue. |
| [Abstract Graphic Sequence](../../skills/scene-expression-direction/references/abstract-graphic-sequence.md) | <img src="media/abstract-graphic-sequence.gif" width="245" alt="Abstract Graphic Sequence preview"> | Miku stays off-screen while the paper star's crease and costume colors carry the phrase. |
| [Collage Montage](../../skills/scene-expression-direction/references/collage-montage.md) | <img src="media/collage-montage.gif" width="245" alt="Collage Montage preview"> | Prints, torn paper, tracing ink and an envelope carry the journey. |
| [Frame-by-frame Performance](../../skills/scene-expression-direction/references/frame-by-frame-performance.md) | <img src="media/frame-by-frame-performance.gif" width="245" alt="Frame-by-frame Performance preview"> | Five source exposures with held contact, an airborne key and a separated landing. |
| [Typography-led Scene](../../skills/scene-expression-direction/references/typography-led-scene.md) | <img src="media/typography-led-scene.gif" width="245" alt="Typography-led Scene preview"> | Two vertical lines enter glyph by glyph and outrank the illustration. |
| [Mixed Media Insert](../../skills/scene-expression-direction/references/mixed-media-insert.md) | <img src="media/mixed-media-insert.gif" width="245" alt="Mixed Media Insert preview"> | A dim anime print and textured origami steps show the imagined making of the star. |
| [Multiplane World Scene](../../skills/scene-expression-direction/references/multiplane-world-scene.md) | <img src="media/multiplane-world-scene.gif" width="245" alt="Multiplane World Scene preview"> | Foreground rail, held Miku and coastal skyline travel at separate speeds while the star leaves. |

## Reproduce

Run from the repository root. Use the existing VFX Studio npm lockfile and an installed Chromium-family browser. FFmpeg with H.264/AAC support and Git must be on PATH. Use Python with NumPy for the score.

```sh
npm --prefix examples/animation-vfx-direction/studio ci
python -m pip install numpy==2.2.6
git clone https://github.com/852wa/JIZURA.git renders/jizura
git -C renders/jizura checkout --detach fc16bfe43ea4a6c25a21f1caf04d17326de14f00
node examples/scene-expression-direction/render.mjs --jizura renders/jizura --browser "/path/to/chromium" --out renders/paper-star
```

Use `--movie-only`, `--studies-only` or `--shot manga-panel-sequence` to limit a run. Add `--stills` for representative lossless frames from that selection. Choose a new output directory for reruns. The renderer uses local assets over loopback and streams a fixed-time PNG for each video sample. FFmpeg encodes the master and previews.

| Component | Role and verified environment |
|---|---|
| PixiJS 8.21.0 and GSAP 3.15.1 | Shared Studio lockfile. Layers, masks, sprites, piece hierarchy, typography surfaces and paused, time-seekable motion. |
| JIZURA pinned checkout | Direct `riseMask` glyph entrance and bounded `starGlint` effect. The cut and score share an authored 120 BPM cue plan. |
| Node.js 22.18.0, esbuild 0.28.2, Playwright Core 1.65.2, Chrome 158.0.8127.108 | Tested headlessly on Windows 11 using SwiftShader WebGL. Same input time maps to the same sampled animation state. |
| Python 3.13.6, NumPy 2.2.6, FFmpeg 9.1 | Original 48 kHz stereo synthesis, GIF palette optimization and H.264/AAC MP4. Master captures at 1280 × 720 and scales to 1920 × 1080 at 24 fps. GIFs are 384 × 216 at 12 fps. |

[Scene and cut source](scene.mjs) · [Capture code](render.mjs) · [Score source](score.py) · [Dependencies and asset rights](ASSETS.md) · [Production references](../../skills/scene-expression-direction/references/research.md)

## Review

The first layout's large manga panel cut Miku out of the frame. The revised crop restores her face, puts the balloon in adjacent open space, and keeps each reveal inside its own panel. The tabletop now uses a moving strip from the original painting and continues the painted edge over the cel. The release path clears the face and the headline sits above it. The ending uses a sunrise drawing with empty hands and keeps the closing line in the open part of the window. Review included full-size source frames, timed GIF samples and the cuts of the encoded MP4.
