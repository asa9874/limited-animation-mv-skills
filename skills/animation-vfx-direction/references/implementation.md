# Implementation routes

Choose the stack already available to the production and the representation the effect needs. Use exposure drawings for authored silhouette changes, standard masks and blends for pass order, and shaders when a pixel field or performance budget justifies them. Preserve the playable timing in seconds or explicit frames across previews and export.

| Tool | Choose when | Reuse and constraints |
|---|---|---|
| **Drawn raster cels, Clip Studio Paint, or node compositor** | The shot needs brush texture, held silhouette changes, precise edge shapes, or final-grade passes | Use the editor's exposure, masks, onion skin, and standard matte nodes. Keep a lossless alpha master or keyed vector source when detailed edges matter. |
| **JIZURA** | The cut needs editable, beat-phased graphic decor or stylized transitions | Pin the source. Inspect named `decor`, `fx`, and `trans` entries separately. Use only selected hooks. Test their bounds, alpha, input surfaces and blend settings. |
| **Canvas 2D / SVG** | You want editable geometry, clipping, layered alpha, and deterministic 2D compositions without a GPU pipeline | Canvas offers paths, masks via compositing, and gradients. SVG provides crisp reusable paths and filter graphs including displacement and turbulence. Measure repeated path or filter cost on the intended host. |
| **PixiJS + PixiJS Filters** | Many animated 2D sprites, masked groups, or needs such as displacement, glow, RGB split and blur | Reuse built-in `DisplacementFilter`, container masks, bounds and padding, or a documented filter package. Use `ParticleContainer` when its supported attributes fit. Pin compatible versions and inspect WebGL/WebGPU support for each filter. |
| **Three.js** | The motion needs a shared 3D camera, oriented cards, occlusion, spatial particles or mesh trails | Reuse `InstancedMesh` for repeated geometry and the engine's depth and projection. Use alpha-test for hard cutouts where appropriate. Check transparent layering separately for soft sprites. |
| **GSAP** | Several effect and acting tracks need editable beat labels, offsets, ease curves or deterministic seek | Label cues and set the timeline from the render clock. Author held discrete swaps directly. Use the existing project's timeline if it already supports this. |
| **GLSL or equivalent GPU shader** | Noise, distance fields, or spatial warps need per-pixel evaluation at production playback rates | Use existing filter implementations for standard effects. In a custom pass expose center, amplitude, size, time, seed and resolution as shot controls. Keep neutral displacement at the border, pad the sampled plate, and test output and resource lifetime. |

Implementation sources and terms. [Canvas compositing](https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/globalCompositeOperation) · [SVG displacement](https://developer.mozilla.org/en-US/docs/Web/SVG/Reference/Element/feDisplacementMap) · [PixiJS filter guide](https://pixijs.com/8.x/guides/components/filters) · [Three.js manual](https://threejs.org/docs/) · [GSAP timelines](https://gsap.com/docs/v3/GSAP/gsap.timeline()/)

## JIZURA beyond typography

The browser app normally plans lyric cuts. Its expression packs register draw hooks that can operate independently of text rendering. Relevant examples include `decor.speedCorner` for radial ink wedges, `decor.triangleSpin` for rotating/revealed geometry, `fx.speedLines` for directional streaks, `fx.starGlint` for optical accents, and `trans.irisOpen` for clipping between two composited surfaces.

1. Test a named hook with a representative plate. For a decor hook, map the expected bounding box to a subject or region and pass local cue time, canvas dimensions, palette, and deterministic seed/step as the hook needs. Test a single main pass before using built-in chromatic ghosts.
2. For a transition hook, render the previous and incoming plates. Choose its progress envelope and send its planned parameters through the context object at `I.P` for the pinned revision. Verify the output endpoints and a mid-transition frame with visibly different plates. Decor belongs on a transparent effects pass when layering demands it. A full-cut transition intentionally writes the two plates.
3. Registration keys and callback inputs are version-dependent. Pin the inspected revision and revalidate after updating. Keep the project's own cut clock, source art, and alpha semantics. Leave any text-dependent decor out when the shot has no text source.

The repository's Miku studies make direct use of `speedCorner`, `triangleSpin`, and `irisOpen` from JIZURA revision `fc16bfe43ea4a6c25a21f1caf04d17326de14f00`. The adapter invokes these hooks without a lyric plan, app UI, or third-party font. It isolates Canvas state and gives named effects explicit bounds, palettes and cue times. [JIZURA contributor guide](https://github.com/852wa/JIZURA/blob/fc16bfe43ea4a6c25a21f1caf04d17326de14f00/docs/EXPRESSION_PACKS.md)

## Reuse the smallest useful primitive

The repository example source supplies deterministic random sampling, time windows, reusable Canvas path and matte primitives, and a dependent-layer radial refraction pass. The drawings, cues, and palettes are authored per shot. Adapt those routines, or use the renderer's own primitives. For a larger particle or shader-heavy project, choose an existing renderer capability over porting the example implementation. Keep emitter state and intra-shot pose history reproducible under sampling or seeking. Verify tilt, depth and alpha at the final crop.

## License and dependency record

| Dependency or technology | Status and terms |
|---|---|
| JIZURA | Used by two studies from a separately supplied upstream checkout. MIT, copyright (c) 2026 hakoniwa. Preserve the upstream notice if redistributing its code. [Pinned license](https://github.com/852wa/JIZURA/blob/fc16bfe43ea4a6c25a21f1caf04d17326de14f00/LICENSE) |
| `@napi-rs/canvas` | Used for local rendering. Pinned to 1.2.1 with the native platform binding resolved by the lockfile. MIT package with underlying native dependency notices distributed upstream. [Canvas license](https://github.com/Brooooooklyn/canvas/blob/main/LICENSE) |
| FFmpeg | Used as an installed executable for GIF palette and encoder stages. FFmpeg's license depends on build options and compiled components. [FFmpeg legal page](https://ffmpeg.org/legal.html) |
| PixiJS and PixiJS Filters | Evaluated implementation options. Both MIT. [PixiJS license](https://github.com/pixijs/pixijs/blob/dev/LICENSE) · [Filters license](https://github.com/pixijs/filters/blob/main/LICENSE) |
| Three.js | Evaluated implementation option. MIT. [Three.js license](https://github.com/mrdoob/three.js/blob/dev/LICENSE) |
| GSAP | Evaluated timing option. GSAP's own Standard License has its own distribution and use terms. [GSAP Standard License](https://gsap.com/community/standard-license/) |
| Canvas API, SVG, GLSL | Implementation interfaces and formats. Check the licenses of any actual renderer, source code, and assets brought into the project. |

Use only the dependencies required by the chosen implementation. Keep original character and reference-asset credits with the rendered examples.
