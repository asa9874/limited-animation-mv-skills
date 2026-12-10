# Implementation and reusable components

Choose a verified animation part when its timing, license and behavior fit the shot. Audition an individual entrance, easing curve, masked reveal, effect or loop against the actual palette, framing and music. Mark its anchor, time range, blend and alpha assumptions. Keep control of layout, story, neighboring shots and the cue that activates it. Test a clean version with secondary effects muted.

| Need | Suitable part and check |
|---|---|
| Raster cels, 2D scene graph and overlap | PixiJS sprites, containers and standard Graphics/Sprite masks. Use more than one coordinate space only when depth or projection needs it. Check the selected renderer's mask support. [PixiJS scene objects](https://pixijs.com/8.x/guides/components/scene-objects) |
| Timed transforms and accents | Use paused GSAP timelines, labeled holds and a named ease. Supply exact times from the frame clock and verify seeks around cuts. Assign discrete cel changes separately. [GSAP seeking](https://gsap.com/docs/v3/GSAP/Timeline/seek()/) |
| Lyric entrances or anime graphic accents | Use named JIZURA expression hooks from a checked-out revision. Confirm renderer inputs, bounds and the alpha pass before using them. The gallery exercises per-glyph `riseMask` and localized `starGlint`. [JIZURA expression packs](https://github.com/852wa/JIZURA/blob/fc16bfe43ea4a6c25a21f1caf04d17326de14f00/docs/EXPRESSION_PACKS.md) |
| A purchased or authored icon or graphic loop | SVG or Lottie can deliver an existing animation. Test masks, layer blending, text handling and imported fonts. Confirm the specific animation asset's terms. [Lottie-web](https://github.com/airbnb/lottie-web) |
| Joint deformation and state graph | Rive or a licensed skeletal runtime may fit a heavier rig. Check runtime versus authoring/export terms and reproducible seeking. A small joint hierarchy often only needs native transforms. [Rive runtimes](https://rive.app/docs/runtimes/overview) |
| Programmed vector choreography or frame-first compositions | Motion Canvas, Remotion, or an existing editor's expression tools can be convenient when already installed. Verify external-frame sampling and alpha. Remotion has eligibility and use-dependent terms. [Motion Canvas export](https://motioncanvas.io/docs/rendering/) · [Remotion terms](https://www.remotion.dev/license) |

## Reproducible output

Use a fixed scene clock such as `t = frame / fps`, fixed seeds, known fonts and a locked set of assets. Separate any animation tick from offline sampling. Sample pre-, at- and post-cue and test out-of-order seeks on parts with state. A headless browser can stream lossless PNG samples to the encoder or save them for later grade and frame inspection. Keep FPS, aspect and duration explicit. Use a per-clip palette for GIF previews and an audiovisual master for color, detail and musical timing.

Record tool versions, third-party terms, art source and exact revision in the handoff. Project source licenses and runtime terms apply independently of asset reuse. Prefer repository tools and dependencies already providing the required operation. For the working sample, see [Paper Star source and reproduction](https://github.com/asa9874/limited-animation-mv-skills/blob/main/examples/scene-expression-direction/README.md).
