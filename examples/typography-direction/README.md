# 16:9 typography direction studies

These studies reuse the [five Hatsune Miku cels](../camera-direction/cels/) and the repository owner's [Google Imagen reference](../references/pose-transition-reference.png). The phrases, stage designs, props and timing scores were made for these shots. Each GIF is **480 × 270, 25 fps, 4.8 seconds**. The previews are silent and use authored lyric and beat cues.

## Individual examples

| Study | GIF | What to watch |
|---|---|---|
| Kinetic Words | <img src="kinetic-words.gif" width="240" alt="Japanese words appear by rising character masks beside changing Miku poses"> | A three-line Japanese LRC score sets the cut times. JIZURA staggers a masked entrance, with the smaller English words arriving after the main lettering. |
| Vertical Verse | <img src="vertical-verse.gif" width="240" alt="Two right-to-left columns of Japanese type beside a moonlit Miku illustration"> | Set right-to-left vertical columns in Mincho. Native glyph entry and a small authored ease settle into a long reading hold. |
| Caption Karaoke | <img src="caption-karaoke.gif" width="240" alt="Korean karaoke coloring sweeps across a fixed caption with a stable English translation"> | JIZURA colors two Korean lyric phrases over their cut duration. The English reading line stays fixed. [Optional English WebVTT](captions.en.vtt) |
| Mask Collage | <img src="mask-collage.gif" width="240" alt="Large pink brush-like lettering passes behind Miku while a small foreground bubble remains readable"> | A back lettering pass is interrupted by the cel. The manga-style front bubble keeps a complete reading path. |
| Glyph Morph | <img src="glyph-morph.gif" width="240" alt="Japanese sound changes to light while the shared characters slide and change color"> | Shared glyphs in 音の粒 and 光の粒 shift to new positions and change scale. JIZURA fades the unmatched glyphs through the transition. |
| Glyph Breakup | <img src="glyph-breakup.gif" width="240" alt="A Japanese phrase stays clear before drifting away as glyph fragments"> | A readable phrase is held before JIZURA's glyph pieces drift away. The quiet landscape and actor remain visible through the exit. |
| Beat Posters | <img src="beat-posters.gif" width="240" alt="Four English phrases change with illustrated color panels and a secondary beat accent"> | Four short English phrases change every 1.2 s. The half-phrase accents live on the graphic track and leave the word hold intact. |
| Window Type | <img src="window-type.gif" width="240" alt="A warm window matte reveals the Japanese character for light with small kana beside Miku"> | A moving window mask reveals type filled by a color gradient through the glyph alpha. The small kana is a separate readable layer. |

## Combination examples

| Study | GIF | What to watch |
|---|---|---|
| Soft Spring + Manga Lettering | <img src="combinations/spring-punctuation.gif" width="240" alt="Miku lands into a floor accent and a manga sound word appears beside the pose"> | Foot contact at 2.40 s starts the rebound and triggers the JIZURA sound-word entrance. The bubble rests outside the face. |
| Multiplane Camera + Spatial Type | <img src="combinations/type-on-stage.gif" width="240" alt="A projected Japanese stage sign sits behind Miku while posts pass in the foreground"> | JIZURA renders the stage sign to a texture. A perspective projection and shared lateral camera place it behind the actor and forward of the skyline. |

## Reproduce the GIFs

Use **JIZURA v0.14.0** at commit `46a33b7efda08eab72c14e458394f6350959a798` (MIT), Node.js 22+, `@napi-rs/canvas` 1.2.1, and FFmpeg on `PATH`. The setup downloads four pinned OFL fonts and their notices. After setup, rendering uses local files. The Canvas source renders at 768 × 432 before FFmpeg creates the GIFs.

```sh
npm --prefix examples/typography-direction ci --ignore-scripts
git clone https://github.com/852wa/JIZURA.git renders/jizura-type
git -C renders/jizura-type checkout 46a33b7efda08eab72c14e458394f6350959a798
node examples/typography-direction/fonts.mjs renders/typography-fonts
node examples/typography-direction/verify.mjs renders/jizura-type renders/typography-fonts
node examples/typography-direction/render.mjs --out renders/typography --jizura renders/jizura-type --fonts renders/typography-fonts
```

Repeat `--shot` with GIF filename stems to render a subset. Use a fresh output directory. The probe calls the upstream PNG ZIP exporter and checks front/back alpha on the decoded PNGs. It compares LRC line timestamps, native visual treatments, deterministic frame seeking, and the beat tracker on a 100 BPM synthetic pulse train.

[Renderer entry](render.mjs) · [JIZURA adapter](jizura.mjs) · [Individual compositions](lyric-studies.mjs) · [Combination compositions](combined-studies.mjs) · [Font setup](fonts.mjs) · [Verification](verify.mjs) · [Dependencies and licenses](../../skills/typography-direction/references/jizura.md#what-the-local-experiments-validate)

## 한국어 안내

기존 하츠네 미쿠 작화 다섯 장에 새 배경·소품·창작 문구를 사용했습니다. 위 표에서 개별 8편과 조합 2편을 볼 수 있습니다. 모든 GIF는 **16:9, 480 × 270, 25fps, 4.8초**이며, 리듬 예제는 실제 곡 대신 직접 지정한 무음 큐를 사용합니다.

| 구성 | 볼 수 있는 연출 |
|---|---|
| 일본어 | LRC 기반 글자별 등장, 우측부터 읽는 세로쓰기, 캐릭터 뒤로 들어가는 만화 콜라주, 공통 글자 모프, 글자 파편화, 글자 알파 마스크 |
| 한국어·영어 | 한국어 가라오케 컬러 스윕, 위치를 고정한 영문 번역 자막, 박자에 맞춰 바뀌는 영문 포스터와 그래픽 |
| 조합 | Soft Spring 착지와 만화 의성어, 멀티플레인 카메라와 원근이 적용된 무대 간판 |

JIZURA의 가라오케는 컷 길이 기반 색상 스윕입니다. 실제 보컬의 음절별 강조가 필요하면 별도 타임코드를 사용합니다. [스킬과 제작 가이드](../../skills/typography-direction/SKILL.md) · [조사 출처](../../skills/typography-direction/references/research.md)
