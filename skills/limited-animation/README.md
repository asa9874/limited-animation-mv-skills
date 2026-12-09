# Limited Animation

An Agent Skill for directing expressive 2D character animation with image-generated or supplied drawings. It combines pose direction, timing, registration, and visual review with a local exporter for transparent PNG, GIF, and APNG.

[한국어 README](README.ko.md) · [Skill](SKILL.md) · [Research](references/research.md)

## Use the skill

| Step | What to do |
|---|---|
| Install | Copy the `limited-animation` directory into the workspace's `.agents/skills/`. To share it across local Codex projects, use your user-level `.agents/skills/` instead. |
| Invoke | In Codex, mention `$limited-animation` and describe the performance, reference, output, and any timing constraints. |
| Generate | Use the host's built-in image generator, a local generator you already have, or supplied poses. Built-in generation availability depends on the host. |
| Assemble | Optional Python 3.10+ and Pillow 12. Run the local tool for placement, timing, encodes, and decoded-file checks. |
| Review | Watch the loop at delivery speed, inspect the transparent edge on contrasting backgrounds, and check the seam against adjacent poses. |

The skill and local exporter require no separate paid API, API key, or external MCP connection. With Pillow already installed and drawings available, the exporter runs offline.

> Use $limited-animation to turn this character into a two-beat greeting. Hold the body through the blink, give the wave a clear accent, and deliver isolated RGBA PNGs and a looping GIF.

## Choose an approach

| Shot need | Starting point |
|---|---|
| Clear full-body motion | Design the extremes and support transfer. A compact pose plate can share a reference and finish. |
| Difficult overlap or larger drawings | Use individual redraws with the master and a pose guide. Lock camera and art scale. |
| Blink, lip sync, or one moving feature | Preserve the body and replace the affected part on a common canvas. |
| Deliberate stepped timing | Assign durations in an exposure list. Reuse a drawing for a hold or return, and adjust the seam in playback. |

## Rebuild examples

From the repository root, run the exporter against the included PNGs and exposure list. Use an unused destination path.

```sh
python -m pip install -r skills/limited-animation/scripts/requirements.txt
python skills/limited-animation/scripts/animate.py examples/dance/rebuild.json dance-render
python skills/limited-animation/scripts/animate.py examples/moth/rebuild.json moth-render
```

| Example | Drawings | Cycle | Key production choice |
|---|---:|---:|---|
| [Reference character dance](../../examples/dance/animation.gif) | 4 | 780 ms | Maintain two alternating foot contacts. Hold left and right accents longer than the passing poses. |
| [Felt moth wingbeat](../../examples/moth/animation.gif) | 4 | 450 ms | Register the core at the eye line. Put the narrow fold and broad downstroke on either side of the strongest silhouette change. |

[Production and validation notes](../../examples/PRODUCTION.md) · [Tool and manifest reference](references/tools.md) · [Codex skill discovery](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

## File formats

| File | Use |
|---|---|
| `frames/pose-*.png` | Registered RGBA source drawings for an editor or compositor. |
| `animation.png` | APNG with the authored millisecond timings and soft alpha. |
| `animation.gif` | Loop or one-shot preview with a shared palette, binary alpha, and 10 ms timing steps. |
| `qa.json` | Decoded frame counts and timings, pose bounds, edge clearance, and silhouette changes. |

Use one exposure timeline with the drawing PNGs when assembling at the editor's own frame rate.
