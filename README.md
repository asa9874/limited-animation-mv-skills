# Limited Animation Skills

[한국어](README.ko.md)

Seven Agent Skills for making expressive character animation from a small set of drawings. Direct poses, transitions, camera, 2.5D sets, visual effects, typography, and cinematic compositing for character loops and anime or Vocaloid music videos.

| Skill | Use it for | Output |
|---|---|---|
| [`limited-animation`](skills/limited-animation/SKILL.md) | Art direction, reference consistency, pose planning, registration, and exposure timing | Transparent PNG drawings, GIF and APNG previews, and a render QA report |
| [`pose-transition-direction`](skills/pose-transition-direction/SKILL.md) | MV pose transitions, grounded bounce, anticipation, follow-through, graphics, and sound cues | A shot-by-shot transition plan and a local spring-curve sampler |
| [`camera-direction`](skills/camera-direction/SKILL.md) | Shot size, staging, dynamic camera, parallax, lens and focus, camera timing, and shot continuity | A framing and camera plan, with separate reproducible 16:9 studies |
| [`multiplane-animation`](skills/multiplane-animation/SKILL.md) | 2.5D set construction, projected art, 3D cards, occlusion, spatial type, depth maps, and lighting | A spatial layout and layer plan, with reproducible 16:9 studies |
| [`animation-vfx-direction`](skills/animation-vfx-direction/SKILL.md) | Animated impact frames, hand-drawn and manga effects, motion trails, graphics, light, distortion, and rhythmic compositing | A cue and effects-pass plan, with reproducible 16:9 studies |
| [`typography-direction`](skills/typography-direction/SKILL.md) | Japanese, Korean and English lettering, lyric motion, subtitles, karaoke, and spatial type with JIZURA | A typography and cue plan, with reproducible 16:9 studies |
| [`cinematic-compositing`](skills/cinematic-compositing/SKILL.md) | Anime photography, cel-preserving relighting, atmosphere, lens effects, color and final shot compositing | A pass and lighting plan, with reproducible 16:9 GIFs and matched PNG comparisons |

## Examples

### One set of five poses, nine MV techniques

| Soft Spring | Ribbon Reveal | Beat Pop |
|---|---|---|
| <img src="examples/pose-transitions/soft-spring.gif" width="210" alt="Soft Spring with a grounded bounce and delayed hair motion"> | <img src="examples/pose-transitions/ribbon-reveal.gif" width="210" alt="Ribbon Reveal with a graphic wipe over the pose change"> | <img src="examples/pose-transitions/beat-pop.gif" width="210" alt="Beat Pop with quick cuts and a strong final accent"> |
| Grounded compression, gentle recoil, and delayed hair movement. | A ribbon covers two pose swaps. The jump and landing stay visible. | Pose changes follow a beat grid, with the strongest accent on the final pose. |
| [60 fps MP4 with sound](examples/pose-transitions/soft-spring-60fps.mp4) | [60 fps MP4 with sound](examples/pose-transitions/ribbon-reveal-60fps.mp4) | [60 fps MP4 with sound](examples/pose-transitions/beat-pop-60fps.mp4) |

| Directional Smear | Panel Relay | 2.5D Multiplane |
|---|---|---|
| <img src="examples/pose-transitions/directional-smear.gif" width="210" alt="Directional Smear using short colored silhouette trails"> | <img src="examples/pose-transitions/panel-relay.gif" width="210" alt="Panel Relay with one illustrated panel sliding into the next"> | <img src="examples/pose-transitions/multiplane.gif" width="210" alt="2.5D Multiplane with foreground and background depth"> |
| Short colored trails carry the pose along its direction of travel. | Separate illustrated panels pass focus from one pose to the next. | Near and far layers move at different speeds around a grounded character. |

| Lighting Cue | Typography | Motif Morph |
|---|---|---|
| <img src="examples/pose-transitions/lighting-cue.gif" width="210" alt="A spotlight moves across the character and stage"> | <img src="examples/pose-transitions/typography.gif" width="210" alt="Animated Korean cue words accompany the changing poses"> | <img src="examples/pose-transitions/motif-morph.gif" width="210" alt="A recurring graphic changes between a cross, heart and star"> |
| A stage light changes how each pose reads. | Short authored words accent the gestures. | A cross changes to a heart, a star, and back to a cross. |

The GIFs are silent previews. The linked MP4s include stereo effects. [Technique recipes](skills/pose-transition-direction/references/transition-techniques.md) · [Example timings and verification](examples/README.md#mv-transitions)

### Combination examples

| 2.5D Multiplane + Lighting Cue |
|---|
| <img src="examples/pose-transitions/combinations/multiplane-lighting-cue.gif" width="210" alt="A camera moves through layered stage elements while the spotlight tracks the character"> |
| The camera opens up the stage while the light guides attention to each pose and its contact with the floor. |

### 16:9 camera studies

| Dolly vs. Zoom | Whip Follow + Directional Smear |
|---|---|
| <img src="examples/camera-direction/dolly-vs-zoom.gif" width="280" alt="Side-by-side dolly and zoom comparison with the same subject size"> | <img src="examples/camera-direction/combinations/whip-smear.gif" width="280" alt="A fast camera move and short directional smear combine around the jump"> |
| [MP4](examples/camera-direction/dolly-vs-zoom.mp4) | [MP4](examples/camera-direction/combinations/whip-smear.mp4) |

[All seven individual camera studies, two combination studies, and reproduction steps](examples/camera-direction/README.md)

### 16:9 multiplane animation studies

| Billboards and Cards | Fly-through + Lighting Cue |
|---|---|
| <img src="examples/multiplane-animation/billboard-cards.gif" width="280" alt="Front-readable Miku and independently rotating 3D cards"> | <img src="examples/multiplane-animation/combinations/fly-lighting.gif" width="280" alt="Purple arches give way to a warm spotlight on Miku"> |

[Seven individual GIFs, two combination GIFs, and render instructions](examples/multiplane-animation/README.md)

### 16:9 animation VFX studies

| Drawn Splash | Graphic Rhythm | Multiplane Camera + Orbital Trail |
|---|---|---|
| <img src="examples/animation-vfx-direction/drawn-splash.gif" width="220" alt="Miku lands into drawn splash shapes and droplets"> | <img src="examples/animation-vfx-direction/graphic-rhythm.gif" width="220" alt="JIZURA triangles and circular reveals mark the pose changes"> | <img src="examples/animation-vfx-direction/combinations/parallax-trail.gif" width="220" alt="A trail passes both behind and in front of Miku on a sliding multiplane stage"> |

[Eight individual GIFs, two combination GIFs, source code, and render instructions](examples/animation-vfx-direction/README.md)

### 16:9 typography studies

| Vertical Verse | Caption Karaoke | Multiplane Camera + Spatial Type |
|---|---|---|
| <img src="examples/typography-direction/vertical-verse.gif" width="220" alt="Vertical Japanese verse on a moonlit stage"> | <img src="examples/typography-direction/caption-karaoke.gif" width="220" alt="A Korean lyric highlights above its fixed English translation"> | <img src="examples/typography-direction/combinations/type-on-stage.gif" width="220" alt="A Japanese and English sign sits on the multiplane set behind Miku"> |

[Eight individual GIFs, two combination GIFs, source code, and render instructions](examples/typography-direction/README.md)

### 16:9 cinematic compositing studies

| Window Shafts | Dappled Courtyard | Multiplane Camera + Marine Mist |
|---|---|---|
| <img src="examples/cinematic-compositing/window-shafts/animation.gif" width="220" alt="Window shafts draw a warm pattern on the floor beside Miku"> | <img src="examples/cinematic-compositing/dappled-courtyard/animation.gif" width="220" alt="Canopy shadows move across a courtyard"> | <img src="examples/cinematic-compositing/mist-parallax/animation.gif" width="220" alt="A moving camera separates near reeds and misty ridges"> |

[Four individual studies, two combinations, before/after PNGs, and render instructions](examples/cinematic-compositing/README.md)

### Limited animation loops

| Dance loop | Felt moth wingbeat |
|---|---|
| <img src="examples/dance/animation.gif" width="190" alt="Transparent four-drawing anime dance loop"> | <img src="examples/moth/animation.gif" width="255" alt="Transparent four-drawing felt moth wingbeat"> |
| Four drawings, 780 ms. Alternating foot contacts and held accents. | Four drawings, 450 ms. A steady body and changing wing silhouettes. |

### Input reference images

| Zundamon | Hatsune Miku |
|---|---|
| <img src="examples/references/dance-reference.png" width="150" alt="Imagen-generated Zundamon reference with pod-shaped ears and a curled tail"> | <img src="examples/references/pose-transition-reference.png" width="180" alt="Imagen-generated Hatsune Miku reference with teal twin-tails on a pink background"> |
| Reference for the four dance poses. [Input PNG](examples/references/dance-reference.png) | Reference for the five poses shared across the individual and combination examples. [Input PNG](examples/references/pose-transition-reference.png) |

The repository owner generated both reference images with Google Imagen. The felt moth was generated from a text description. [Example notes](examples/README.md)

## Install in Codex

Copy the skill folders you need from `skills/` into the target project's `.agents/skills/` directory. Install all seven to combine drawing, pose transitions, camera direction, spatial staging, visual effects, typography, and shot compositing. Invoke a skill by name in a Codex chat opened from that project. [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

> Use $limited-animation to make a transparent character greeting from my reference. Hold the body during the blink and give the wave a clear accent. Deliver RGBA PNGs and an APNG.

> Use $pose-transition-direction to edit my five drawings for the chorus at 60 fps. Put the first pose change on frame 48, show the jump and landing clearly, and let the hair settle after contact.

> Use $pose-transition-direction with 2.5D Multiplane and Lighting Cue. Give the foreground and background separate depths and keep the floor pool and contact shadow aligned as the camera moves.

> Use $camera-direction to plan a 16:9 chorus reveal. Keep these cels front-facing, bring the camera back as the performer jumps, and preserve screen direction when cutting during the action.

> Use $multiplane-animation to build a 16:9 stage from these cels. Make the foreground arch pass around the performer, place the words behind her in the set, and time the floor light to the final pose.

> Use $animation-vfx-direction to draw a small splash on the chorus landing. Keep the face and lyric clear, then let droplets and the floor ripple settle on separate timing.

> Use $typography-direction to set the Japanese lyric vertically on the window behind the performer. Let the camera slide reveal it and keep the Korean translation steady at the bottom.

> Use $cinematic-compositing to light this cel in a late-afternoon room. Let the window cast warm shafts and shadows on the floor, and keep the face and original linework readable. Render a matched before and after.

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
| Render the typography studies | JIZURA v0.14.0 (MIT), Node.js 22+, `@napi-rs/canvas` 1.2.1, FFmpeg, and four pinned OFL fonts. [Reproduction steps](examples/typography-direction/README.md#reproduce-the-gifs) · [Dependencies and licenses](skills/typography-direction/references/jizura.md#what-the-local-experiments-validate) |
| Render the cinematic compositing studies | Blender 4.5.10 LTS with bundled bpy and OpenColorIO, EEVEE or Cycles CPU, and FFmpeg for GIFs. [Reproduction steps](examples/cinematic-compositing/README.md#reproduce-the-renders) · [Dependencies and licenses](skills/cinematic-compositing/references/blender.md#dependencies-and-licenses) |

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
| Anime photography, light, optics, grading, and Blender | [Cinematic Compositing skill and guides](skills/cinematic-compositing/SKILL.md) |
| Production research and sources | [Limited animation](skills/limited-animation/references/research.md) · [Pose transitions](skills/pose-transition-direction/references/research.md) · [Camera direction](skills/camera-direction/references/research.md) · [Multiplane animation](skills/multiplane-animation/references/research.md) · [Animation VFX](skills/animation-vfx-direction/references/research.md) · [Typography](skills/typography-direction/references/research.md) · [Cinematic compositing](skills/cinematic-compositing/references/research.md) |

## License

The original code and skill documentation are available under the [MIT License](LICENSE). The reference images and rendered media have a separate scope. [Example asset credits](examples/README.md#asset-credits)
