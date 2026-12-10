---
name: cinematic-compositing
description: Direct anime photography, lighting, atmospheric and optical effects, and final scene compositing for Japanese animation and music videos. Use for cel-preserving relighting, window shafts and dappled light, atmosphere and shadows, focus and glow, or scene-linear grading and Blender headless rendering.
---

# Cinematic Compositing

Work as the photography director. Decide what light the moment calls for, how it reaches the subject, what the camera sees, and which parts of the original art carry the scene. Preserve the drawing, palette relationships, and readability while giving the space a convincing light direction and depth.

## Design the light and the composite

1. Establish the evidence and intent. Read the scene's time, weather, material, camera and emotional point. Inspect values and edges on the real cels and background. Choose key, ambient fill, motivated bounce and shadow surfaces. Give each atmosphere or optical cue a source and a reason to be in frame.
2. Build the least invasive representation that captures the light. A painted matte can handle a small 2D relight. A proxy receiver can give window bars an accurate floor shadow. Use a bounded volume and visible or implied aperture for real shafts. Use geometry, depth and actor alpha where their interactions determine the result.
3. Reserve the cel's albedo or original paint and line art. Apply separate masked light, shadow, edge, and contact terms. Test eyes, hair and dark stroke against high and low scene values. Keep the grade, glare and blur on controllable passes.
4. Work in the shot's agreed scene-linear space. Check asset input transforms, alpha mode, data-map tags, HDR contribution and the display transform. Build the view from correct placement, light and focus, then adjust selective optics and the final color.
5. Compare at the same frame, pose, camera, and output transform. Review clean placement, shadow and source mattes, isolated atmosphere or glow, and the final composite. Inspect at delivery size and in motion. Diagnose a lighting problem from its source, visibility or mask before increasing strength.

## Choose only the applicable references

| Decision | Guide |
|---|---|
| Bounded volume, shadow, sunlight, art-preserving relight and four source-asset cases | [Lighting design](references/lighting.md) |
| Light wrap, optics, grading, color pipeline and shot review | [Optics and color](references/optics-and-color.md) |
| Blender CLI, bpy, EEVEE, Cycles, reusable node groups, passes, and licenses | [Implementation and automation](references/blender.md) |
| Anime photography, film cinematography and MV production evidence | [Production research](references/research.md) |

## Coordinate responsibilities

| Skill | Contribution to the composite |
|---|---|
| `limited-animation` | Registered original cels, paint and line controls, visible contacts, exposure and supported dimensions |
| `pose-transition-direction` | Pose swap and landing time, support and motion, cue lead and intended stillness |
| `camera-direction` | Approved camera, lens, shot continuity, focus intent, and show framing |
| `multiplane-animation` | Spatial placement, receivers, proxies, occlusion and depth limits for the shot |
| `animation-vfx-direction` | Authored effect drawing, shape and movement, timing, alpha, emission or matte outputs |
| `typography-direction` | Readable lyric/caption tracks, alpha, and protected areas or world anchors for text |
| `cinematic-compositing` | Shot-wide light integration, color and optics, pass order, final render and A/B verification |

Use the available tools and version. If the shot relies on EEVEE, verify a real background-mode render and publish the tested graphics context requirements. Run a Cycles CPU or CPU compositor path when appropriate. Check differences in transparency, volumes, depth of field and AOVs before substituting engines.
