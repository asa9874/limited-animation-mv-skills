# Limited Animation Skills

[한국어](README.ko.md)

Two Agent Skills for making expressive 2D character animation from a small set of drawings. Direct the poses, decide how long each drawing holds, and turn the changes into readable movement for character loops and anime or Vocaloid music videos.

| Skill | Use it for | Output |
|---|---|---|
| [`limited-animation`](skills/limited-animation/SKILL.md) | Art direction, reference consistency, pose planning, registration, and exposure timing | Transparent PNG drawings, GIF and APNG previews, and a render QA report |
| [`pose-transition-direction`](skills/pose-transition-direction/SKILL.md) | MV pose transitions, grounded bounce, anticipation, follow-through, graphics, and sound cues | A shot-by-shot transition plan and a local spring-curve sampler |

## Examples

| Dance loop | Felt moth wingbeat |
|---|---|
| <img src="examples/dance/animation.gif" width="190" alt="Transparent four-drawing anime dance loop"> | <img src="examples/moth/animation.gif" width="255" alt="Transparent four-drawing felt moth wingbeat"> |
| Four drawings, 780 ms. Alternating foot contacts and held accents. | Four drawings, 450 ms. A steady body and changing wing silhouettes. |

| Test | Preview | What to watch |
|---|---|---|
| Body turn | [5-drawing GIF](examples/body-turn/animation.gif) · [APNG](examples/body-turn/animation.png) | Gaze leads the shoulder turn, followed by the hair. |
| Soft Spring | [60 fps MP4](examples/pose-transitions/soft-spring-60fps.mp4) | Grounded compression, gentle recoil, and delayed hair movement. |
| Ribbon Reveal | [60 fps MP4](examples/pose-transitions/ribbon-reveal-60fps.mp4) | The ribbon covers two pose swaps. The jump and landing stay visible. |
| Beat Pop | [60 fps MP4](examples/pose-transitions/beat-pop-60fps.mp4) | The same five poses cut to a beat grid, with the strongest accent on the final pose. |

The three MP4s are finished comparison renders with stereo effects. They reuse the same five character drawings. [Production notes and visual checks](examples/PRODUCTION.md) · [Transition timing and verification](skills/pose-transition-direction/references/worked-example.md)

## Install in Codex

Copy either skill folder from `skills/` into the target project's `.agents/skills/` directory. Copy both to use the illustration and editing workflows together. Invoke a skill by name in a Codex chat opened from that project. [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

> Use $limited-animation to make a transparent character greeting from my reference. Hold the body during the blink and give the wave a clear accent. Deliver RGBA PNGs and an APNG.

> Use $pose-transition-direction to edit my five drawings for the chorus at 60 fps. Put the first pose change on frame 48, show the jump and landing clearly, and let the hair settle after contact.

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

The packaged skills and scripts require no separate paid API, API key, or external MCP connection.

## Reference

| Topic | Guide |
|---|---|
| Pose direction and timing | [Motion direction](skills/limited-animation/references/motion.md) |
| Consistent character art and transparency | [Image direction](skills/limited-animation/references/image-direction.md) |
| Exposure sheet and encoding checks | [Export tool and JSON manifest](skills/limited-animation/references/tools.md) |
| Eight MV transition techniques | [Motion playbook](skills/pose-transition-direction/references/motion-playbook.md) |
| Production research and sources | [Limited animation](skills/limited-animation/references/research.md) · [Pose transitions](skills/pose-transition-direction/references/research.md) |
