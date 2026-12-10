# Limited Animation MV Skills

[한국어](README.ko.md)

Seven Agent Skills for creating anime and Vocaloid music videos from a small set of drawings. Use them together to direct character acting, pose transitions, camera, layered sets, visual effects, and lyric typography.

## Featured MV

### Spring Through the Window

A 30-second silent MV. The camera tracks right as Hatsune Miku walks behind the windows. The window frames, character, and Japanese lyrics move on separate layers. A drifting leaf leads to a cat in a tree and their overhead encounter.

[<img src="examples/music-videos/spring-through-the-window/poster.jpg" alt="Play Spring Through the Window, with Miku and a cat exchanging glances under pink leaves" width="800">](examples/music-videos/spring-through-the-window/spring-through-the-window.mp4)

[Watch the MP4](examples/music-videos/spring-through-the-window/spring-through-the-window.mp4) · [Shot breakdown and reproduction](examples/music-videos/spring-through-the-window/README.md)

1920 × 1080 · 30 fps · 30 seconds · silent

| Input 1 · School corridor | Input 2 · Cat in a tree | Input 3 · Overhead encounter |
|---|---|---|
| [<img src="examples/music-videos/spring-through-the-window/assets/16623.png" width="250" alt="Miku behind the school corridor windows">](examples/music-videos/spring-through-the-window/assets/16623.png) | [<img src="examples/music-videos/spring-through-the-window/assets/16624.png" width="250" alt="A cat on a branch surrounded by pink leaves">](examples/music-videos/spring-through-the-window/assets/16624.png) | [<img src="examples/music-videos/spring-through-the-window/assets/16625.png" width="250" alt="Overhead view of Miku and the cat">](examples/music-videos/spring-through-the-window/assets/16625.png) |

## Paper Star · scene expression MV

[<img src="examples/scene-expression-direction/media/paper-star-preview.gif" width="480" alt="Miku folds and sends a paper star in a seven-shot music video">](examples/scene-expression-direction/media/paper-star.mp4)

A 50-second MV builds from a blue-hour portrait to a paper collage, a short chibi dance and a dawn rooftop release. The original 120 BPM instrumental, papercraft motif and character design connect the visual changes. [Full MP4](examples/scene-expression-direction/media/paper-star.mp4) · [Shot breakdown and 13-GIF gallery](examples/scene-expression-direction/README.md) · [Reproduction](examples/scene-expression-direction/README.md#reproduce)

<details>
<summary>All 13 scene expressions</summary>

| Expression | Purpose in the study | Individual preview |
|---|---|---|
| Single Hero Tableau | A small push and generous negative space give a quiet portrait time to read. | [GIF](examples/scene-expression-direction/media/single-hero-tableau.gif) |
| Layered Illustration Tableau | Blue-hour depth, a separately registered Miku, real desk occlusion, and a paper key reveal. | [GIF](examples/scene-expression-direction/media/layered-illustration-tableau.gif) |
| Cutout Performance | Independent sleeves, legs, hair and head support a precise arm gesture. | [GIF](examples/scene-expression-direction/media/cutout-performance.gif) |
| Chibi Interlude | A small SD performer, stepped smile and one supported hop respond to the refrain. | [GIF](examples/scene-expression-direction/media/chibi-interlude.gif) |
| Manga Panel Sequence | Read a character decision, then its object and consequence in three successive panels. | [GIF](examples/scene-expression-direction/media/manga-panel-sequence.gif) |
| Kinetic Poster | Apricot and ink blocks, a large 星 and a cropped pose reorganize an act break. | [GIF](examples/scene-expression-direction/media/kinetic-poster.gif) |
| Character Motion Graphics | A star and line leave the character gesture on the same cue. | [GIF](examples/scene-expression-direction/media/character-motion-graphics.gif) |
| Abstract Graphic Sequence | Miku stays off-screen while the paper star's crease and costume colors carry the phrase. | [GIF](examples/scene-expression-direction/media/abstract-graphic-sequence.gif) |
| Collage Montage | Prints, torn paper, tracing ink and an envelope carry the journey. | [GIF](examples/scene-expression-direction/media/collage-montage.gif) |
| Frame-by-frame Performance | Five source exposures with held contact, an airborne key and a separated landing. | [GIF](examples/scene-expression-direction/media/frame-by-frame-performance.gif) |
| Typography-led Scene | Two vertical lines enter glyph by glyph and outrank the illustration. | [GIF](examples/scene-expression-direction/media/typography-led-scene.gif) |
| Mixed Media Insert | A dim anime print and textured origami steps show the imagined making of the star. | [GIF](examples/scene-expression-direction/media/mixed-media-insert.gif) |
| Multiplane World Scene | Foreground rail, held Miku and coastal skyline travel at separate speeds while the star leaves. | [GIF](examples/scene-expression-direction/media/multiplane-world-scene.gif) |

</details>

## Skill galleries

| Agent Skill | Use it for | GIF examples |
|---|---|---|
| [`limited-animation`](skills/limited-animation/SKILL.md) | Character direction, posing, registration, held drawings and exposure timing | [Dance and felt moth loops](examples/limited-animation/README.md) |
| [`pose-transition-direction`](skills/pose-transition-direction/SKILL.md) | Soft Spring, Ribbon Reveal, Beat Pop, and other pose-change treatments | [Nine techniques](examples/pose-transitions/README.md#individual-examples) · [Combination](examples/pose-transitions/README.md#combination-examples) |
| [`camera-direction`](skills/camera-direction/SKILL.md) | Staging, shot size, camera paths, lens and focus, and continuity | [Camera studies](examples/camera-direction/README.md#individual-studies) · [Combinations](examples/camera-direction/README.md#combination-examples) |
| [`multiplane-animation`](skills/multiplane-animation/SKILL.md) | 2.5D set construction, parallax, occlusion, spatial type, and lighting | [Spatial studies](examples/multiplane-animation/README.md#individual-techniques) · [Combinations](examples/multiplane-animation/README.md#combination-techniques) |
| [`animation-vfx-direction`](skills/animation-vfx-direction/SKILL.md) | Drawn and generated effects, trails, glints, particles, shaders and layered compositing | [VFX gallery](examples/animation-vfx-direction/README.md) · [Before and after GIFs](examples/animation-vfx-direction/studio/README.md) |
| [`typography-direction`](skills/typography-direction/SKILL.md) | Japanese, Korean and English lyric animation, subtitles, karaoke and spatial type with JIZURA | [Typography studies](examples/typography-direction/README.md#individual-examples) · [Combinations](examples/typography-direction/README.md#combination-examples) |
| [`scene-expression-direction`](skills/scene-expression-direction/SKILL.md) | Choice of scene grammar, asset planning and visual continuity across a music-driven edit | [13 individual GIFs](examples/scene-expression-direction/README.md#individual-gif-gallery) · [Combined MV](examples/scene-expression-direction/README.md#paper-star) |

[Example index and artwork credits](examples/README.md)

## Install in Codex

Copy the skill folders you need from `skills/` into the target project's `.agents/skills/` directory. Install all seven for scene direction, drawing, pose transitions, camera direction, spatial staging, visual effects, and typography. Invoke a skill by name in a Codex chat opened from that project. [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

> Use $scene-expression-direction to connect my quiet verse and upbeat reply. Keep the paper star recognizable across the style change and choose the visual lead for each phrase.

> Use $limited-animation to make a transparent character greeting from my reference. Hold the body during the blink and give the wave a clear accent. Deliver RGBA PNGs and an APNG.

> Use $pose-transition-direction to edit my five drawings for the chorus at 60 fps. Put the first pose change on frame 48, show the jump and landing clearly, and let the hair settle after contact.

> Use $pose-transition-direction with 2.5D Multiplane and Lighting Cue. Give the foreground and background separate depths and keep the floor pool and contact shadow aligned as the camera moves.

> Use $camera-direction to plan a 16:9 chorus reveal. Keep these cels front-facing, bring the camera back as the performer jumps, and preserve screen direction when cutting during the action.

> Use $multiplane-animation to build a 16:9 stage from these cels. Make the foreground arch pass around the performer, place the words behind her in the set, and time the floor light to the final pose.

> Use $animation-vfx-direction to draw a small splash on the chorus landing. Keep the face and lyric clear, then let droplets and the floor ripple settle on separate timing.

> Use $typography-direction to set the Japanese lyric vertically on the window behind the performer. Let the camera slide reveal it and keep the Korean translation steady at the bottom.

## Run the local tools

Run these commands from the repository root. The exporter reads the supplied drawings and exposure sheet. Choose an unused render directory.

```sh
python -m pip install -r skills/limited-animation/scripts/requirements.txt
python skills/limited-animation/scripts/animate.py examples/dance/rebuild.json renders/dance
python skills/pose-transition-direction/scripts/spring_curve.py --fps 60 --duration 0.45
```

| Operation | Requirements |
|---|---|
| Generate drawings | The host's built-in image generator, your own local generator, or supplied drawings. |
| Register and export PNG, GIF, or APNG | Python 3.10+ and Pillow 12. The exporter runs offline with its inputs and dependency available locally. |
| Sample spring offsets | Python 3.10+ and its standard library. |
| Render the camera studies | Python 3.10+, Pillow 12, and FFmpeg. [Reproduction steps](examples/camera-direction/README.md) |
| Render the multiplane studies | Python 3.10+, Pillow, NumPy, and FFmpeg. [Reproduction steps](examples/multiplane-animation/README.md) |
| Render the VFX studies | Node.js 22+, `@napi-rs/canvas` 1.2.1, and FFmpeg. Manga Focus and Graphic Rhythm also use a pinned JIZURA checkout (MIT). [Reproduction steps](examples/animation-vfx-direction/README.md#reproduce-the-gifs) · [Dependency licenses](skills/animation-vfx-direction/references/implementation.md#license-and-dependency-record) |
| Render the illustrated VFX studies | PixiJS 8.21.0, PixiJS Filters 6.1.5, GLSL, GSAP 3.15.1, pinned JIZURA, local Chromium, Node.js 22+ and FFmpeg. PNG assets are included. [Reproduction and versions](examples/animation-vfx-direction/studio/README.md#tools-and-reproduction) · [Dependency licenses](skills/animation-vfx-direction/references/implementation.md#license-and-dependency-record) |
| Render the typography studies | JIZURA v0.14.0 (MIT), Node.js 22+, `@napi-rs/canvas` 1.2.1, FFmpeg, and four pinned OFL fonts. [Reproduction steps](examples/typography-direction/README.md#reproduce-the-gifs) · [Dependencies and licenses](skills/typography-direction/references/jizura.md#what-the-local-experiments-validate) |
| Render Spring Through the Window | Python, Pillow, NumPy, OpenCV, Node.js, pinned JIZURA, and FFmpeg. [Reproduction steps](examples/music-videos/spring-through-the-window/README.md#reproduce) |
| Render Paper Star and the scene-expression studies | Existing VFX Studio npm lockfile, pinned JIZURA, Chromium, Python with NumPy, and FFmpeg. [Reproduction and versions](examples/scene-expression-direction/README.md#reproduce) |

The packaged skills and scripts require no separate paid API, API key, or external MCP connection.

## Guides

| Topic | Guide |
|---|---|
| Pose direction and timing | [Motion direction](skills/limited-animation/references/motion.md) |
| Consistent character art and transparency | [Image direction](skills/limited-animation/references/image-direction.md) |
| Exposure sheet and encoding checks | [Export tool and JSON manifest](skills/limited-animation/references/tools.md) |
| Pose-transition treatments and combinations | [Technique recipes](skills/pose-transition-direction/references/transition-techniques.md) |
| Timing, deformation, and spring curves | [Motion playbook](skills/pose-transition-direction/references/motion-playbook.md) |
| Framing, camera movement, optics, and continuity | [Camera Direction skill and guides](skills/camera-direction/SKILL.md) |
| Spatial construction, depth and occlusion, and 2.5D effects | [Multiplane Animation skill and guides](skills/multiplane-animation/SKILL.md) |
| Drawn VFX, rhythm, alpha composites, and tool choice | [Animation VFX Direction skill and guides](skills/animation-vfx-direction/SKILL.md) |
| Lyric motion, subtitles, multilingual typesetting, and JIZURA | [Typography Direction skill and guides](skills/typography-direction/SKILL.md) |
| Production research and sources | [Limited animation](skills/limited-animation/references/research.md) · [Pose transitions](skills/pose-transition-direction/references/research.md) · [Camera direction](skills/camera-direction/references/research.md) · [Multiplane animation](skills/multiplane-animation/references/research.md) · [Animation VFX](skills/animation-vfx-direction/references/research.md) · [Typography](skills/typography-direction/references/research.md) |

## License

The original code and skill documentation are available under the [MIT License](LICENSE). The reference images and rendered media have a separate scope. [Example asset credits](examples/README.md#asset-credits)
