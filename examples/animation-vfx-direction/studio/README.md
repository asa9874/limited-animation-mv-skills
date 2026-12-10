# Illustrated flat VFX studies

Two silent 16:9 cuts share the repository’s [Hatsune Miku cels](../../camera-direction/cels/) and use new illustrated settings. Each row compares two renders with the same background, camera, actor exposures, movement and cue anchors. The procedural sketch uses PixiJS Graphics for curves, dots and a star. The illustrated pass uses separate paint-textured alpha assets and a localized shader and optical stack.

| Scene | Procedural sketch | Illustrated hybrid | Lossless FHD comparison |
|---|---|---|---|
| **Daylight Ribbon**. A held crouch and hop land at 2.30 s. Painted satin opens behind the hair and curls past the side of the boots. Petals settle after the pose becomes readable. | <img src="media/daylight/basic.gif" width="300" alt="Miku hops on a sunlit terrace with simple pink arcs and dots"> | <img src="media/daylight/hybrid.gif" width="300" alt="Miku lands on a flower terrace with a painted ribbon, petals and drawn glint exposure"> | [Sketch](media/daylight/basic.png) · [Hybrid](media/daylight/hybrid.png) at 2.46 s |
| **Afterglow Glint**. A slow brush ribbon wraps the silhouette. Pearl color drifts across its rear section, then a glint answers the wink. | <img src="media/afterglow/basic.gif" width="300" alt="Miku winks at dusk with two pale arcs and a plain white star"> | <img src="media/afterglow/hybrid.gif" width="300" alt="Miku winks inside an indigo greenhouse with pearlescent ribbon, foil flecks and a glint accent"> | [Sketch](media/afterglow/basic.png) · [Hybrid](media/afterglow/hybrid.png) at 2.58 s |

## What changed in review

| Check | Verified result |
|---|---|
| Landing and silhouette | In the first render the foreground ribbon crossed the shins and made the landing less legible. The revised ribbon is narrower and farther to screen right, and the rear portion reads behind the hair. |
| Daylight glint and dusk highlights | The first daylight glint fell into the railing detail. Its taller drawn peak now lands in the open sky. At dusk, filtered light stays on its own glint source and brief spectral motion stays inside the ribbon alpha. |
| Preview and cue timing | The opening and closing return to the same cel and position. Examination covered the setup, approach, apex, contact or wink, peak, dissipation and loop seam. All four GIFs are 480 × 270, 25 fps, 100 frames and four seconds. |
| Fine detail | The four 1920 × 1080 PNGs preserve the painted edges and subtle tones that GIF quantization can lose. Each pair shows the same instant. |

## Tools and reproduction

| Component | Role |
|---|---|
| PixiJS **8.21.0**, PixiJS Filters **6.1.5**, GLSL ES 3.00 | 2D sprites, Graphics, spatial masking, source-local AdvancedBloomFilter, ribbon displacement and pearl tint. The example uses WebGL 2. |
| GSAP **3.15.1** | A shared paused timeline drives placement, squash, lift, rebound and effect envelopes. Cel and FX exposures are separate stepped selections. |
| JIZURA **fc16bfe43ea4a6c25a21f1caf04d17326de14f00** | `J.FXE.starGlint` adds small timed after-glints on a transparent Canvas surface. It runs independently of JIZURA’s lyric UI. |
| Node.js **22.18.0**, esbuild **0.28.2**, Playwright Core **1.65.2**, Chrome **158.0.8127.108**, FFmpeg **9.1** | Tested on Windows 11 with headless Chrome and SwiftShader software WebGL. FFmpeg generates a per-clip palette and GIF. Earlier versions should be checked using the same representative frames. |

From the repository root, install with npm and use a local, trusted JIZURA checkout. Substitute your Chromium, Chrome, or Edge executable path. FFmpeg and Git must be on `PATH`. After setup the renderer uses local files and a loopback server.

```bash
npm --prefix examples/animation-vfx-direction/studio ci
git clone https://github.com/852wa/JIZURA.git renders/jizura
git -C renders/jizura checkout --detach fc16bfe43ea4a6c25a21f1caf04d17326de14f00
node examples/animation-vfx-direction/studio/render.mjs --jizura renders/jizura --browser "/path/to/chromium" --out renders/vfx-studio
```

Use `--shot daylight` or `--shot afterglow` for a single scene, and `--still-only` or `--gif-only` for one delivery format. The default pipeline captures the GIF source at 960 × 540 before scaling and samples the stills directly at 1920 × 1080.

[Scene source](scene.mjs) · [Ribbon shader](shaders.mjs) · [Capture source](render.mjs) · [Dependency pins](package-lock.json) · [License record](../../../skills/animation-vfx-direction/references/implementation.md#license-and-dependency-record) · [Asset sources and generation prompts](ASSETS.md)

## 한국어

같은 미쿠 작화·배경·구도·타이밍을 유지한 상태에서 단순 곡선과 별을 이용한 시안과, 그림 에셋·스프라이트·셰이더를 결합한 완성 시안을 비교했습니다. **Daylight Ribbon**은 착지의 통통 튀는 느낌을 리본과 꽃잎으로 강조합니다. **Afterglow Glint**는 해질녘의 진주빛 리본과 윙크 뒤에 오는 글린트로 여운을 만듭니다. 위 표에서 전후 GIF와 같은 시점의 FHD PNG를 볼 수 있습니다. 두 장면 모두 무음이며 재현 시 위 명령을 사용합니다.
