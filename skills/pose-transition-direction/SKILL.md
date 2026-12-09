---
name: pose-transition-direction
description: Direct and QA expressive pose swaps and light elastic motion for anime, Vocaloid and character-led MV edits. Use for awkward pose changes, cute bounce, squash and stretch, anticipation, settle, follow-through, spring easing, graphic wipes or beat-synced pop transitions in held drawings and isolated 2D character cels.
---

# Pose Transition Direction

Make pose changes read as a short performance. Choose where the body has support, what leads, precisely when the drawing changes, and what settles afterward. Use the five-stage workflow below with already drawn cels or before requesting additional art. For source generation or transparent frame assembly, use an available limited-animation workflow.

## 1. Diagnose at speed

Watch the previous clip with and without sound. Inspect the last outgoing drawing, the first incoming drawing, and the next grounded or settled moment. Identify each pose's main read at delivery size. Mark comparable face, hip, and contact landmarks. Check shape mismatch, wrong pivot, an oversized spatial offset, excess rebound, or an accent that arrives too early. Fix staging and contact before tuning a curve.

## 2. Score the transition

For each change record absolute cue time or frame; outgoing and incoming drawing IDs; lead action; pivot and contact state; swap frame; path or curve; trailing element; final hold; sound cue. Use the song's beat map, lyric onset, or pickup when supplied. A cue can belong to a sharp cut, a landing or a graphic reveal. Establish which event owns the cue. Preserve enough quiet time for the viewer to read the pose.

## 3. Pick the technique for the change

- For neighboring gestures, align a stable landmark and move the relevant channel. An eye, hand, collar or sole can carry the continuity.
- For large silhouette changes, use a clear accent cut or a short graphic occlusion. Align the visual focus across the transition. A front wipe needs to cover the changing region when the drawing swaps, across both silhouettes.
- For a jump, show load and launch on the supported drawing. Track the airborne drawing on an arc and switch to ground contact and compression on landing. Continue hair or fabric briefly afterward. Fit extra drawings or split layers where crossing, depth rotation or finger articulation needs explanation.
- Choose one dominant action and one small response for an ordinary accent. Save the largest motion and busiest graphic for a selected peak.

Read [the motion playbook](references/motion-playbook.md) for eight techniques, rig choices, curves and timing examples. Use `scripts/spring_curve.py` to sample a physical spring at an explicit frame rate. The curve helper uses the Python standard library and has no network dependency.

## 4. Separate the controls

- Key support or world translation first, torso deformation and rotation second, then localized hair, sleeve, or accessory lag. Use one transform hierarchy and deliberate anchors. For a flat cel, keep global deformation small and reserve extra deformation for regions that can take it.
- Use a fast join into a decaying response. Keep the remaining motion legible by choosing the path, the first peak, and the hold. Settle to a stable drawing. For moving spring targets carry velocity across the boundary when the intent requires it.
- Put sound effects, type, and graphics on their own tracks. Position them relative to the visible accent and keep the facial and gesture read clear. Use small or silent accents between larger ones.

## 5. Compare and deliver

Build a plain blocking pass and a styled pass. If the user requests alternate treatments, vary cue assignment, motion hierarchy, framing or transition mechanism while keeping the artwork comparable. At speed inspect first-read pose clarity, ground contact, spacing, and the quiet hold. Scrub for occlusion coverage, cropped extremities, and alpha trails. Verify video cadence, duration, and audio alignment after export. Report any art limitations visible in the resulting edit and decisions made in the absence of music.

Read [research and evaluation](references/research.md) for sources and their application.
