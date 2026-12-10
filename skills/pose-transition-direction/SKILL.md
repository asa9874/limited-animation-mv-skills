---
name: pose-transition-direction
description: Direct and validate pose transitions for anime, Vocaloid and character-led MVs. Use for Soft Spring, Ribbon Reveal, Beat Pop, Directional Smear, Panel Relay, 2.5D Multiplane, Lighting Cue, Typography, Motif Morph, and combinations of these techniques on held drawings or isolated 2D character cels.
---

# Pose Transition Direction

Make pose changes read as a short performance. Choose where the body has support, what leads, precisely when the drawing changes, and what settles afterward. Use the five-stage workflow below with already drawn cels or before requesting additional art. For source generation or transparent frame assembly, use an available limited-animation workflow.

## 1. Diagnose at speed

Watch the previous clip with and without sound. Inspect the last outgoing drawing, the first incoming drawing, and the next grounded or settled moment. Identify each pose's main read at delivery size. Mark comparable face, hip, and contact landmarks. Check shape mismatch, wrong pivot, an oversized spatial offset, excess rebound, or an accent that arrives too early. Fix staging and contact before tuning a curve.

## 2. Score the transition

For each change record absolute cue time or frame; outgoing and incoming drawing IDs; lead action; pivot and contact state; swap frame; path or curve; trailing element; final hold; sound cue. Use the song's beat map, lyric onset, or pickup when supplied. A cue can belong to a sharp cut, a landing or a graphic reveal. Establish which event owns the cue. Preserve enough quiet time for the viewer to read the pose.

## 3. Pick the technique for the change

Use the named entry when the user specifies a technique. Treat each entry as an independently usable treatment. When the edit calls for a combination, assign a distinct role to each technique and share the same contact, camera, and cue references. Choose the compositor and delivery format from the project and available tools.

| Technique | What carries the change |
|---|---|
| [Soft Spring](references/transition-techniques.md#soft-spring) | Grounded compression, damped recoil, and delayed soft parts |
| [Ribbon Reveal](references/transition-techniques.md#ribbon-reveal) | A front ribbon that covers the pose swap |
| [Beat Pop](references/transition-techniques.md#beat-pop) | A cut at a musical cue with a concise graphic accent |
| [Directional Smear](references/transition-techniques.md#directional-smear) | A short silhouette trail or designed smear following the movement |
| [Panel Relay](references/transition-techniques.md#panel-relay) | Separate illustrated panels that exchange the viewer's focus |
| [2.5D Multiplane](references/transition-techniques.md#25d-multiplane) | Foreground and background parallax around a supported character |
| [Lighting Cue](references/transition-techniques.md#lighting-cue) | A change in light direction, character treatment, and floor shadows |
| [Typography](references/transition-techniques.md#typography) | Text placement and motion timed to speech, lyrics, or authored cues |
| [Motif Morph](references/transition-techniques.md#motif-morph) | A recurring graphic mark that changes shape with the action |

For the worked combination and the checks for layering the techniques, read [technique combinations](references/transition-techniques.md#technique-combinations).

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

When working with `camera-direction`, hand over the pose-swap frames, subject path, contact timing, and any wipe or smear direction. Check those effects against the projected motion and framing from the shared camera.

When working with `multiplane-animation`, keep pose swaps, the lead accent, and the graphic handoff on the transition timeline. Hand off the subject path, contact events, and coverage windows for stage placement, depth-sorted cards, foreground occlusion, and lighting on set surfaces.

When working with `animation-vfx-direction`, keep contact, pose swaps and read windows on the transition timeline. Hand off those events and coverage bounds so the visual effects pass can shape ink, impact, light or an optical accent around them.

When working with `typography-direction`, give it the swap and contact cues, reading holds and intended graphic coverage. It decides how the word remains legible or acts as the transition matte over both drawings.

When working with `cinematic-compositing`, provide the contact and recovery timings, pose changes and approved intent of any light cue. Share a floor anchor for the moving shadow and the light receiver.
