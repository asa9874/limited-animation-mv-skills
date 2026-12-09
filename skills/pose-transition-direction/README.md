# Pose Transition Direction

An Agent Skill for directing pose changes in anime, Vocaloid and character-led MV edits. It covers contact and registration, anticipation, elastic motion, editorial masks, cue timing, and validation.

[한국어 README](README.ko.md) · [Skill](SKILL.md) · [Motion playbook](references/motion-playbook.md) · [Research](references/research.md)

| Task | Use |
|---|---|
| Install | Copy the `pose-transition-direction` directory into the project's `.agents/skills/`. |
| Invoke | Mention `$pose-transition-direction` with the cels, output frame rate, desired feeling, and song or cue timings. |
| Diagnose | Inspect what supports the character, what the audience should see on the cut, and which part arrives last. |
| Compute a spring | Run `python scripts/spring_curve.py` to sample offsets by video frame. The helper uses Python 3.10+ and the standard library. |
| Review | Play the shot on mute and with sound, step around swaps and contact, and check the delivered cadence. |

[Worked example and validation notes in Korean](references/worked-example.md)

> Use $pose-transition-direction to edit these five drawings for an MV chorus. Give the smaller gestures a light touch, show the jump and landing clearly, and place the strongest graphic on the last pose. The first accent is frame 48 at 60 fps.
