# Cinematic compositing studies

These six 16:9 shots use the repository's [Hatsune Miku cels](../camera-direction/cels/) and the owner's [Google Imagen reference](../references/pose-transition-reference.png). The sets, receivers, foliage, lighting and optics were built for these studies. In each A/B pair, the pose, camera, scene geometry and display view match. **Before** shows the base staging and ambient fill. **After** enables the shot's directed lighting and composite. The GIF plays the finished shot.

## Individual lighting and optical studies

| Study | Finished GIF | Before PNG | After PNG |
|---|---|---|---|
| **Window Shafts** — Cedar sashes cast onto floorboards and gate light inside a bounded scattering volume. | <img src="window-shafts/animation.gif" width="200" alt="A sunny window lights the floor beside Miku"> | <a href="window-shafts/before.png"><img src="window-shafts/before.png" width="200" alt="Room with ambient fill"></a> | <a href="window-shafts/after.png"><img src="window-shafts/after.png" width="200" alt="Room with window shafts and a cast window pattern"></a> |
| **Dappled Courtyard** — A moving leaf canopy shapes the direct sun. The painted cel receives a restrained, separately controlled light response. | <img src="dappled-courtyard/animation.gif" width="200" alt="Leaf shadows move on paving beneath Miku"> | <a href="dappled-courtyard/before.png"><img src="dappled-courtyard/before.png" width="200" alt="Garden path under subdued fill"></a> | <a href="dappled-courtyard/after.png"><img src="dappled-courtyard/after.png" width="200" alt="Sunlight reveals leaf patterns across the pavement"></a> |
| **Backlit Hill** — A low sun shapes the facing contour, with gentle haze and an isolated solar glow source. | <img src="backlit-hill/animation.gif" width="200" alt="Miku catches the sunset behind the hills"> | <a href="backlit-hill/before.png"><img src="backlit-hill/before.png" width="200" alt="Original cel in the sunset setting"></a> | <a href="backlit-hill/after.png"><img src="backlit-hill/after.png" width="200" alt="Motivated warm rim on the left with original cel colors visible"></a> |
| **Rainy Bokeh** — The camera focuses near the performer. Shop lights bloom from an AOV and soften behind her as a local bounce lights the wet pavement. | <img src="rainy-bokeh/animation.gif" width="200" alt="Rain and out-of-focus lamps frame the sharp performer"> | <a href="rainy-bokeh/before.png"><img src="rainy-bokeh/before.png" width="200" alt="Night arcade with sharp distant lights"></a> | <a href="rainy-bokeh/after.png"><img src="rainy-bokeh/after.png" width="200" alt="Distant bokeh and a warm pool at the right"></a> |

## Combination studies

| Study | Finished GIF | Before PNG | After PNG |
|---|---|---|---|
| **Multiplane Camera + Marine Mist** — Foreground reeds, deck, water and distant ridges separate with the camera slide. A bounded volume and Mist pass reduce contrast with depth. | <img src="mist-parallax/animation.gif" width="200" alt="Reeds and distant fog separate during a sideways camera move"> | <a href="mist-parallax/before.png"><img src="mist-parallax/before.png" width="200" alt="Distinct distant ridges before the atmospheric pass"></a> | <a href="mist-parallax/after.png"><img src="mist-parallax/after.png" width="200" alt="Soft distance veil with foreground cel edges preserved"></a> |
| **Soft Spring + Landing Light Cue** — A grounded jump and settle share their cue with an amber spot, floor response and directional cel lift. | <img src="landing-cue/animation.gif" width="200" alt="An amber stage light rises as Miku lands"> | <a href="landing-cue/before.png"><img src="landing-cue/before.png" width="200" alt="Settling pose with stage ambient only"></a> | <a href="landing-cue/after.png"><img src="landing-cue/after.png" width="200" alt="Settling pose under a shaped amber key and floor pool"></a> |

## Reproduce the renders

The samples use **Blender 4.5.10 LTS** (build `6dc0b208d1b5`), its bundled `bpy` and OpenColorIO, and FFmpeg 9.1 for GIF encoding. The tested machine used Windows x64 with Intel Arc 140V graphics. The published samples use EEVEE and Blender's **CPU compositor**. Cycles CPU rendered a separate validation set of stills for all six shots. The lossless PNGs are **960 × 540** SDR. The finished GIFs are **480 × 270, 10 fps, 3.6 seconds**, sampled on a 20 fps shot clock.

From the repository root, use Blender and FFmpeg on `PATH`. Use system Python 3.10+ for the GIF wrapper. On Windows you can use the full path to `blender.exe` instead.

```sh
blender --background --factory-startup --python-exit-code 1 --python examples/cinematic-compositing/render.py -- --out renders/photography --width 960 --preview-width 480 --samples 32 --step 2
python examples/cinematic-compositing/preview.py --render renders/photography --fps 10
```

Use a fresh output directory. Repeat `--shot` to select render studies. Use `--step 1` and encode with `--fps 20` for every shot sample. `--still-only` renders the matched pair without animation. `--view AgX` selects AgX for both sides. The CPU and pass probe can also be reproduced separately.

```sh
blender --background --factory-startup --python-exit-code 1 --python examples/cinematic-compositing/render.py -- --out renders/photography-cpu --shot backlit-hill --engine cycles-cpu --still-only --passes --width 320 --samples 8
```

`--passes` writes one uncomposited scene-linear multilayer EXR per selected shot alongside its PNG pair. The EXR probe verified Combined, Depth, Mist, Normal, object Cryptomatte and the optical-source AOV. The scene cels carry their painting through an emission branch with a luminance-limited directional tint. The A/B pair shares the Standard display view. The native compositor integrates isolated glow and the depth veil where each is used.

[Renderer](render.py) · [Scene and node groups](rig.py) · [Interior shots](interiors.py) · [Exterior shots](exteriors.py) · [Stage cue](theatre.py) · [GIF encoder](preview.py) · [Engine details and licenses](../../skills/cinematic-compositing/references/blender.md#dependencies-and-licenses)

## 한국어 안내

기존 미쿠 작화를 유지하고 무대와 빛을 장면별로 제작했습니다. **개별 4편과 조합 2편**의 마감 GIF와 합성 전후 PNG가 위 표에 있습니다. 각 PNG 쌍은 동일한 포즈·시점·시각·뷰 변환을 사용합니다.

| 구성 | 볼 수 있는 연출 |
|---|---|
| 개별 | 창틀을 통과하는 햇빛, 흔들리는 잎이 만드는 얼룩광, 노을 역광과 윤곽광, 빗속 초점과 보케 |
| 조합 | 멀티플레인 카메라와 깊이에 따른 물안개, Soft Spring 착지와 무대 조명 큐 |
| 실행 환경 | Blender 4.5.10 LTS의 EEVEE와 CPU Compositor, FFmpeg. Cycles CPU 경로도 별도로 검증했습니다. |

[스킬과 제작 가이드](../../skills/cinematic-compositing/SKILL.md) · [촬영 및 합성 조사 출처](../../skills/cinematic-compositing/references/research.md)
