# 16:9 multiplane animation studies

These nine studies reuse the same five [Hatsune Miku cels](../camera-direction/cels/) from the camera examples. The repository owner provided the [Google Imagen reference PNG](../references/pose-transition-reference.png). The set surfaces, ground marks, arches, cards, letterforms, particles, and other props are drawn procedurally for these shots. The GIFs are silent, 384 × 216 at 20 fps, and 4.7 seconds each.

## Individual techniques

| Study | GIF preview | What to watch |
|---|---|---|
| Layered Set | <img src="layered-set.gif" width="240" alt="A lateral camera move across a sunset stage with foreground posts and a distant skyline"> | A foreground post slides across the edge of the hair faster than the stage and skyline. The feet and shadow stay on the floor. |
| Billboards and Cards | <img src="billboard-cards.gif" width="240" alt="Miku stays front-facing while two cards turn in 3D beside her"> | The upright character billboard turns with the camera. Separate cards rotate around their own axes, showing both faces and foreshortening near edge-on. |
| Fly-through | <img src="fly-through.gif" width="240" alt="A moving camera passes through a turquoise tunnel of arches toward Miku"> | Repeated arches expand and pass behind the camera as the subject grows. The composition moves from a distant silhouette to a readable pose. |
| Spatial Type and Particles | <img src="spatial-type-particles.gif" width="240" alt="Short words and diamond particles sit at different positions and depths around Miku"> | Short demo words are anchored to the stage. Particles drift at different depths while the character remains the main read. |
| Depth of Field | <img src="depth-focus.gif" width="240" alt="The clear plane shifts among foreground cards, Miku, and a distant stage emblem"> | Focus passes from the foreground cards to the character and the rear emblem, then returns to the character. The camera keeps its framing during the focus change. |
| Depth Map Relief | <img src="depth-map-relief.gif" width="240" alt="A grayscale depth inset precedes lateral relief motion through four illustrated hills"> | A grayscale inset shows authored depth. The hills shift in overlapping depth bands while the character and the moon retain their separate placements. |
| Layer Decomposition and Clean Plate | <img src="clean-plate.gif" width="240" alt="A flattened image, magenta matte, recovered moon plate, and recomposited character appear in sequence"> | The flattened input, expanded matte, and restored moon are shown before the character is placed back in the moving set. The repair uses the known scenic plate. |

## Combination techniques

| Study | GIF preview | Shared decisions |
|---|---|---|
| 3D Cards + Panel Relay | <img src="combinations/card-panel-relay.gif" width="240" alt="Illustrated pose panels angle and recede as the next one comes forward"> | The transition sets the handoff time. Cards move through one perspective space, and the selected pose arrives front-facing for its hold. |
| Fly-through + Lighting Cue | <img src="combinations/fly-lighting.gif" width="240" alt="The camera approaches through purple arches while a warm spotlight settles on Miku"> | The camera clears the arches, then the light draws attention to the performer. The beam, illuminated floor pool, and character grade share the cue. |

## Reproduce the GIFs

Run from the repository root using Python 3.10+, Pillow, NumPy, and FFmpeg on `PATH`. The compositor projects 2D assets with a pinhole camera, clips geometric polygons at the near plane, composites in depth order, and renders 960 × 540 RGB frames. FFmpeg scales and encodes the looping preview. The renderer and inputs run locally once the dependencies are installed.

```sh
python -m pip install -r examples/multiplane-animation/requirements.txt
python examples/multiplane-animation/render.py --out renders/multiplane
python examples/multiplane-animation/render.py --out renders/multiplane-selected --shot depth-map-relief --shot clean-plate
```

`--shot` accepts the GIF filename stem in the tables and can be repeated. Combinations render under `combinations/`. Select a fresh output directory for each run. [Scene direction and rendering](render.py) · [Projection and compositing](spatial.py)

The examples use nonintersecting textured cards and a painter's depth sort. The fly-through crosses clipped geometry. Textured cards stay in front of the near plane. Depth of field uses layer-wise alpha-aware blur and the depth map is authored for the illustrated environment. The clean-plate result uses an available clean source behind the known matte.

## 한국어 안내

기존 카메라 예제의 하츠네 미쿠 작화 다섯 장을 재사용했습니다. 무대, 아치, 카드, 문구와 파티클은 장면에 맞춰 새로 제작했습니다. 모든 GIF는 16:9, 384 × 216, 20fps, 4.7초입니다. 위 표에서 개별 예제 7개와 조합 예제 2개를 재생할 수 있습니다.

| 예제 | 관찰할 부분 |
|---|---|
| 레이어 무대 · 빌보드와 카드 | 앞 기둥과 먼 건물의 이동 차이, 미쿠 정면 유지와 카드의 앞뒷면 전환 |
| 플라이 스루 · 공간 타이포와 파티클 | 카메라를 통과하는 아치, 무대에 고정된 글자, 깊이에 따라 다르게 움직이는 입자 |
| 피사계 심도 · 깊이맵 릴리프 | 카드와 캐릭터 사이의 초점 이동, 깊이맵으로 나눈 풍경의 시차 |
| 레이어 분리와 배경 복원 | 합쳐진 원본, 넓힌 매트, 복원된 달을 거쳐 새 무대에 캐릭터를 배치하는 과정 |
| 조합 | Panel Relay의 전환 타이밍을 3D 카드에 적용하고, Fly-through와 조명 큐를 조합해 무대와 포즈를 순서대로 강조 |

저장소 루트에서 위 명령으로 재현합니다. Python·Pillow·NumPy로 원근과 레이어를 합성하고 FFmpeg로 GIF를 인코딩합니다. 깊이맵은 예제 풍경에 맞춰 작성했으며 배경 복원은 알려진 매트와 배경 원본을 사용합니다. [스킬과 제작 가이드](../../skills/multiplane-animation/SKILL.md) · [조사 출처](../../skills/multiplane-animation/references/research.md)
