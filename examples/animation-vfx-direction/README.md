# 16:9 animation VFX studies

The illustrated **Daylight Ribbon** and **Afterglow Glint** studies add generated painted plates and alpha assets, sprites, GLSL ribbon treatment, localized bloom and JIZURA accents. See the [matched procedural and illustrated GIFs, FHD PNGs, and render source](studio/README.md).

Ten short shots reuse the [five Hatsune Miku cels](../camera-direction/cels/) from the camera examples. The repository owner generated and supplied the [Google Imagen reference](../references/pose-transition-reference.png). The background designs, drawings for the splash and smear, and auxiliary graphics were made for these studies. Each GIF is **480 × 270, 25 fps, 4.8 seconds**. They are silent shot previews with an authored cue timeline.

## Individual examples

| Study | GIF | Direction |
|---|---|---|
| Ink Impact | <img src="ink-impact.gif" width="240" alt="A warm diagonal stage cuts briefly to a sharply inked cream silhouette"> | The held reaction breaks into a brief graphic impact composition, then the jump and recovery are shown in color. |
| Manga Focus | <img src="manga-focus.gif" width="240" alt="Comic-panel close-up with pink screentone, radial focus lines and a sparkle balloon"> | JIZURA's radial ink wedges enter around a deliberately open face and hand area. The balloon and tone supply a quieter comic read. |
| Travel Smear | <img src="travel-smear.gif" width="240" alt="Miku crosses a violet stage amid directional lines, silhouette echoes and a drawn smear"> | Staggered silhouettes and a short streak establish direction. Three reshaped drawings bridge the fast part of the pose change. |
| Drawn Splash | <img src="drawn-splash.gif" width="240" alt="A held jump over water lands into a sequence of drawn splash shapes and separate droplets"> | Five drawn contour keys take the water from compression to crests and collapse. Droplets and contact rings finish on separate timing. |
| Petal Hush | <img src="petal-hush.gif" width="240" alt="Miku holds by a warm window with slow drifting petals"> | Slow particles on either side of the cel support a quiet expression change. A delayed glint carries the emotional accent. |
| Glass Pulse | <img src="glass-pulse.gif" width="240" alt="An expanding translucent ring refracts a patterned blue set behind Miku"> | A bounded annular warp bends the set's lines. The face and cel retain their original shapes in a separate pass. |
| Light Sweep | <img src="light-sweep.gif" width="240" alt="Amber light moves across a dark stage, floor and Miku's cel"> | A warm beam, ground pool and alpha-contained grade sweep from left to right. Rim and dust respond with lower intensity. |
| Graphic Rhythm | <img src="graphic-rhythm.gif" width="240" alt="Rotating triangular graphics and circular masks reveal three new color arrangements"> | At 1.20, 2.40 and 3.60 s, the incoming pose is readable through an expanding iris. JIZURA rotates the triangles and masks two composed plates. |

## Combination examples

| Study | GIF | Direction |
|---|---|---|
| Soft Spring + Ink Accents | <img src="combinations/spring-ink.gif" width="240" alt="A grounded spring jump lands into cream rings and tiny ink stars"> | The 2.40 s landing anchors the damped rebound. A delayed ring and small marks continue the release along the floor. |
| Multiplane Camera + Orbital Trail | <img src="combinations/parallax-trail.gif" width="240" alt="An amber and teal trail passes behind and in front of Miku as the layered stage slides"> | The lateral camera curve drives the near posts, performer and distant set at different rates. Two depth passes let one continuous trail circle the performer. |

## Reproduce the GIFs

From the repository root, use Node.js 22+, npm, Git, and FFmpeg with `palettegen` and `paletteuse` available on `PATH`. The lockfile installs `@napi-rs/canvas` 1.2.1 and the matching native platform binding. The script produces 768 × 432 source frames. FFmpeg reduces them to a GIF palette and preview resolution.

```sh
npm --prefix examples/animation-vfx-direction ci --ignore-scripts
git clone https://github.com/852wa/JIZURA.git renders/jizura-vfx
git -C renders/jizura-vfx checkout fc16bfe43ea4a6c25a21f1caf04d17326de14f00
node examples/animation-vfx-direction/verify-jizura.mjs renders/jizura-vfx
node examples/animation-vfx-direction/render.mjs --out renders/vfx --jizura renders/jizura-vfx
```

Pass `--shot` with a GIF filename stem to select a shot. Repeat the flag for multiple shots. Only **Manga Focus** and **Graphic Rhythm** use JIZURA. Render another shot without the checkout by omitting `--jizura`.

```sh
node examples/animation-vfx-direction/render.mjs --out renders/vfx-water --shot drawn-splash
```

The checked-out source and dependencies can render locally after installation. Use a new output directory per run. [Renderer](render.mjs) · [Drawn and graphic shots](cel-studies.mjs) · [Composited shots](composite-studies.mjs) · [Canvas primitives](canvas.mjs) · [JIZURA adapter](jizura.mjs) · [Dependencies and licenses](../../skills/animation-vfx-direction/references/implementation.md#license-and-dependency-record)

## 한국어 안내

기존 하츠네 미쿠 작화 다섯 장에 장면별 배경과 이펙트를 새로 제작했습니다. GIF는 모두 **16:9, 480 × 270, 25fps, 4.8초**입니다. 무음 미리보기이며, 리듬 예제는 직접 지정한 큐를 사용합니다.

| 구성 | 볼 수 있는 연출 |
|---|---|
| 개별 8편 | 임팩트 프레임, 만화 집중선, 스미어·속도선·잔상, 손그림 물보라, 꽃잎과 감정 표현, 굴절, 조명과 합성, 박에 맞춘 도형과 마스크 |
| 조합 2편 | Soft Spring 착지와 잉크 악센트, 멀티플레인 카메라와 캐릭터 앞뒤를 지나는 궤적 |

저장소 루트에서 위 명령으로 재현할 수 있습니다. JIZURA는 **Manga Focus**와 **Graphic Rhythm**에서 집중선, 삼각형 회전, 아이리스 마스크를 실제로 그립니다. 나머지 장면은 Canvas와 FFmpeg로 렌더링합니다. [스킬과 제작 가이드](../../skills/animation-vfx-direction/SKILL.md) · [조사 출처](../../skills/animation-vfx-direction/references/research.md)
