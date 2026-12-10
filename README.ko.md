# 리미티드 애니메이션 스킬

[English](README.md)

적은 수의 작화로 표현력 있는 캐릭터 애니메이션을 만드는 일곱 가지 Agent Skill입니다. 캐릭터 루프와 일본 애니메이션·보컬로이드 MV에 필요한 작화, 포즈 전환, 카메라, 2.5D 공간, 시각 효과, 타이포그래피, 촬영 합성을 설계합니다.

| 스킬 | 쓰는 상황 | 결과물 |
|---|---|---|
| [`limited-animation`](skills/limited-animation/SKILL.md) | 레퍼런스에 맞춘 캐릭터 작화, 포즈 설계, 기준점 정렬, 노출 시간 결정 | 투명 PNG 작화, GIF·APNG 미리보기, 출력 검증 기록 |
| [`pose-transition-direction`](skills/pose-transition-direction/SKILL.md) | MV 포즈 전환, 접지와 바운스, 예비 동작과 후속 움직임, 그래픽·효과음 타이밍 | 컷별 연출안과 프레임 단위 스프링 곡선 계산 도구 |
| [`camera-direction`](skills/camera-direction/SKILL.md) | 숏 크기·앵글, 구도, 동적 카메라, 패럴랙스, 렌즈·초점, 타이밍과 숏 연속성 | 카메라 연출안과 별도로 재현 가능한 16:9 시연 |
| [`multiplane-animation`](skills/multiplane-animation/SKILL.md) | 2.5D 세트 구축, 일러스트 투영, 3D 카드, 가림, 공간 타이포, 깊이맵과 조명 | 공간과 레이어 설계, 재현 가능한 16:9 시연 |
| [`animation-vfx-direction`](skills/animation-vfx-direction/SKILL.md) | 임팩트 프레임, 손그림·만화 이펙트, 잔상과 궤적, 그래픽, 조명, 왜곡과 리듬 합성 | 이펙트 큐와 레이어 설계, 재현 가능한 16:9 시연 |
| [`typography-direction`](skills/typography-direction/SKILL.md) | JIZURA 기반 일본어·한국어·영어 레터링, 가사 모션, 자막, 가라오케, 공간 타이포 | 문자 배치와 큐 설계, 재현 가능한 16:9 시연 |
| [`cinematic-compositing`](skills/cinematic-compositing/SKILL.md) | 애니메이션 촬영, 작화를 살린 조명, 대기감, 렌즈 효과, 색감과 최종 합성 | 렌더 패스와 조명 설계, 재현 가능한 GIF와 합성 전후 PNG |

## 제작 예제

### 같은 다섯 작화로 만든 아홉 가지 MV 전환

| Soft Spring | Ribbon Reveal | Beat Pop |
|---|---|---|
| <img src="examples/pose-transitions/soft-spring.gif" width="210" alt="접지감 있는 바운스와 머리카락의 후속 움직임을 보여주는 Soft Spring"> | <img src="examples/pose-transitions/ribbon-reveal.gif" width="210" alt="리본으로 포즈 교체를 가리는 Ribbon Reveal"> | <img src="examples/pose-transitions/beat-pop.gif" width="210" alt="박자에 맞춘 컷과 마지막 포즈의 강세를 보여주는 Beat Pop"> |
| 발을 기준으로 몸이 눌렸다 복귀하고 머리끝이 늦게 반응합니다. | 두 번의 포즈 교체는 리본으로 가리고 점프와 착지는 보여줍니다. | 박에 맞춰 포즈를 교체하고 마지막 양손 브이에 가장 큰 강세를 줍니다. |
| [효과음 포함 60fps MP4](examples/pose-transitions/soft-spring-60fps.mp4) | [효과음 포함 60fps MP4](examples/pose-transitions/ribbon-reveal-60fps.mp4) | [효과음 포함 60fps MP4](examples/pose-transitions/beat-pop-60fps.mp4) |

| Directional Smear | Panel Relay | 2.5D 멀티플레인 |
|---|---|---|
| <img src="examples/pose-transitions/directional-smear.gif" width="210" alt="짧은 색 잔상으로 진행 방향을 보여주는 Directional Smear"> | <img src="examples/pose-transitions/panel-relay.gif" width="210" alt="만화 패널이 밀려오며 다음 포즈로 넘어가는 Panel Relay"> | <img src="examples/pose-transitions/multiplane.gif" width="210" alt="전경과 후경이 다른 속도로 움직이는 2.5D 무대"> |
| 포즈를 바꿀 때 색 잔상으로 움직임의 방향을 보여줍니다. | 양쪽 패널을 잠깐 함께 보여주며 시선을 다음 포즈로 넘깁니다. | 전경과 후경의 움직임 차이로 공간감을 만듭니다. |

| 조명 큐 | 타이포그래피 | 반복 모티프의 형태 변형 |
|---|---|---|
| <img src="examples/pose-transitions/lighting-cue.gif" width="210" alt="캐릭터와 바닥 위를 조명이 지나가며 포즈를 드러내는 장면"> | <img src="examples/pose-transitions/typography.gif" width="210" alt="포즈에 맞춰 한글 문구가 나타나는 타이포그래피 장면"> | <img src="examples/pose-transitions/motif-morph.gif" width="210" alt="십자와 하트, 별을 오가는 그래픽 형태 변형"> |
| 빛의 방향과 밝기로 포즈마다 다른 분위기를 줍니다. | 몸짓에 맞춰 짧은 창작 문구를 움직입니다. | 십자가 하트와 별을 거쳐 다시 십자로 돌아옵니다. |

GIF는 무음 미리보기입니다. 연결된 MP4에는 스테레오 효과음이 들어 있습니다. [기법별 제작 가이드](skills/pose-transition-direction/references/transition-techniques.md) · [전환 타이밍과 검증 기록](examples/README.md#mv-transitions)

### 조합 예제

| 2.5D 무대 + 조명 큐 |
|---|
| <img src="examples/pose-transitions/combinations/multiplane-lighting-cue.gif" width="210" alt="카메라로 무대 공간을 열면서 조명으로 포즈를 강조하는 조합"> |
| 카메라가 무대의 깊이를 보여주고, 조명이 포즈와 바닥 접점에 시선을 모읍니다. |

### 16:9 카메라 예제

| 돌리와 줌 비교 | 휩 추적 + Directional Smear |
|---|---|
| <img src="examples/camera-direction/dolly-vs-zoom.gif" width="280" alt="같은 인물 크기에서 돌리와 줌의 원근 차이를 비교한 영상"> | <img src="examples/camera-direction/combinations/whip-smear.gif" width="280" alt="점프 때 카메라 휩과 짧은 방향성 잔상을 조합한 영상"> |
| [MP4](examples/camera-direction/dolly-vs-zoom.mp4) | [MP4](examples/camera-direction/combinations/whip-smear.mp4) |

[개별 카메라 예제 7개, 조합 예제 2개, 렌더링 재현 방법](examples/camera-direction/README.md)

### 16:9 멀티플레인 예제

| 빌보드와 3D 카드 | 플라이 스루 + 조명 큐 |
|---|---|
| <img src="examples/multiplane-animation/billboard-cards.gif" width="280" alt="정면을 유지하는 미쿠와 독립적으로 회전하는 3D 카드"> | <img src="examples/multiplane-animation/combinations/fly-lighting.gif" width="280" alt="보랏빛 아치 사이를 통과해 따뜻한 조명을 받는 미쿠에게 다가가는 장면"> |

[개별 GIF 7개, 조합 GIF 2개, 렌더링 재현 방법](examples/multiplane-animation/README.md)

### 16:9 애니메이션 VFX 예제

| 손그림 물보라 | 리듬 그래픽 | 멀티플레인 카메라 + 궤적 |
|---|---|---|
| <img src="examples/animation-vfx-direction/drawn-splash.gif" width="220" alt="착지할 때 펼쳐지는 손그림 물보라와 물방울"> | <img src="examples/animation-vfx-direction/graphic-rhythm.gif" width="220" alt="JIZURA의 삼각형과 원형 마스크로 전환되는 포즈"> | <img src="examples/animation-vfx-direction/combinations/parallax-trail.gif" width="220" alt="멀티플레인 무대가 움직이면서 미쿠 앞뒤를 지나는 빛의 궤적"> |

[개별 GIF 8개, 조합 GIF 2개, 소스 코드와 렌더링 재현 방법](examples/animation-vfx-direction/README.md)

### 16:9 타이포그래피 예제

| 일본어 세로쓰기 | 한국어 가라오케 | 멀티플레인 카메라 + 공간 타이포 |
|---|---|---|
| <img src="examples/typography-direction/vertical-verse.gif" width="220" alt="달빛 무대 위 일본어 세로쓰기 가사"> | <img src="examples/typography-direction/caption-karaoke.gif" width="220" alt="고정된 영문 번역 위로 색이 차오르는 한국어 가사"> | <img src="examples/typography-direction/combinations/type-on-stage.gif" width="220" alt="미쿠 뒤의 멀티플레인 무대에 붙은 일본어와 영어 간판"> |

[개별 GIF 8개, 조합 GIF 2개, 소스 코드와 렌더링 재현 방법](examples/typography-direction/README.md)

### 16:9 촬영 합성 예제

| 창문 햇살 | 나뭇잎 사이의 햇빛 | 멀티플레인 카메라 + 물안개 |
|---|---|---|
| <img src="examples/cinematic-compositing/window-shafts/animation.gif" width="220" alt="미쿠 옆 바닥에 창틀 무늬를 그리는 따뜻한 햇살"> | <img src="examples/cinematic-compositing/dappled-courtyard/animation.gif" width="220" alt="정원 길을 따라 움직이는 나뭇잎 그림자"> | <img src="examples/cinematic-compositing/mist-parallax/animation.gif" width="220" alt="카메라가 옆으로 움직이며 갈대와 안개 낀 먼 산이 분리되어 보이는 장면"> |

[개별 4편, 조합 2편, 합성 전후 PNG와 렌더링 재현 방법](examples/cinematic-compositing/README.md)

### 리미티드 애니메이션 루프

| 캐릭터 춤 | 펠트 나방 날갯짓 |
|---|---|
| <img src="examples/dance/animation.gif" width="190" alt="투명 배경의 4장 캐릭터 춤 루프"> | <img src="examples/moth/animation.gif" width="255" alt="투명 배경의 4장 펠트 나방 루프"> |
| 4장, 780 ms. 좌우 접지점을 바꾸고 강세 포즈를 길게 유지합니다. | 4장, 450 ms. 몸통을 안정적으로 유지하며 날개 실루엣을 바꿉니다. |

### 사용한 레퍼런스 이미지

| 즌다몬 | 하츠네 미쿠 |
|---|---|
| <img src="examples/references/dance-reference.png" width="150" alt="Imagen으로 생성한 완두콩 모양 귀와 말린 꼬리의 즌다몬 레퍼런스"> | <img src="examples/references/pose-transition-reference.png" width="180" alt="Imagen으로 생성한 분홍 배경과 청록색 트윈테일의 하츠네 미쿠 레퍼런스"> |
| 춤 포즈 네 장의 레퍼런스. [입력 PNG](examples/references/dance-reference.png) | 개별·조합 전환 예제에 공통으로 쓰인 다섯 포즈의 레퍼런스. [입력 PNG](examples/references/pose-transition-reference.png) |

두 레퍼런스는 저장소 운영자가 Google Imagen으로 생성했습니다. 펠트 나방은 텍스트 설명으로 생성했습니다. [예제 제작 기록](examples/README.md)

## Codex 설치와 호출

`skills/`에서 필요한 스킬 폴더를 작업 프로젝트의 `.agents/skills/`에 복사합니다. 작화·포즈 전환·카메라·공간·시각 효과·타이포그래피·촬영 합성을 한 흐름에서 쓰려면 일곱 폴더를 모두 복사합니다. 해당 프로젝트의 Codex 채팅에서 스킬 이름을 멘션합니다. [Codex 스킬 탐색 위치](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

> $limited-animation으로 이 캐릭터가 손을 흔드는 투명 애니메이션을 만들어줘. 눈을 깜빡일 때 몸은 유지하고, 손짓의 강세가 읽히게 해줘. RGBA PNG와 APNG로 내보내줘.

> $pose-transition-direction으로 이 다섯 장을 후렴에 맞춰 60fps로 편집해줘. 첫 전환은 48프레임에 두고, 점프와 착지가 읽히게 해줘. 착지한 뒤 머리카락이 늦게 정착하게 해줘.

> $pose-transition-direction으로 2.5D 멀티플레인과 조명 큐를 조합해줘. 전경과 후경의 깊이를 달리하고, 카메라가 움직일 때도 바닥 조명과 접지 그림자가 이어지게 해줘.

> $camera-direction으로 후렴의 16:9 카메라를 설계해줘. 정면 작화를 유지하고, 점프에서 카메라를 뒤로 빼며 무대를 보여줘. 동작 중 컷을 바꿀 때 진행 방향을 이어줘.

> $multiplane-animation으로 이 작화에 맞는 16:9 무대를 구성해줘. 아치가 캐릭터 주변을 스쳐 지나가게 하고 가사는 무대 안 캐릭터 뒤에 배치해줘. 마지막 포즈에 맞춰 바닥 조명을 밝혀줘.

> $animation-vfx-direction으로 후렴의 착지에 작은 손그림 물보라를 넣어줘. 얼굴과 가사는 잘 읽히게 두고, 물방울과 바닥 물결은 서로 다른 타이밍으로 정리해줘.

> $typography-direction으로 캐릭터 뒤 창문에 일본어 세로쓰기 가사를 배치해줘. 카메라가 옆으로 움직일 때 드러나게 하고, 한국어 번역은 화면 하단에서 안정적으로 읽히게 해줘.

> $cinematic-compositing으로 이 작화에 늦은 오후의 조명을 넣어줘. 창틀을 통과하는 빛과 바닥 그림자를 만들고, 얼굴과 원래 선화가 읽히는 합성 전후 비교를 렌더링해줘.

## 로컬 도구 실행

저장소 루트에서 실행합니다. PNG 작화와 노출표로 예제 춤을 다시 렌더합니다. 출력에는 새 폴더를 지정합니다.

```sh
python -m pip install -r skills/limited-animation/scripts/requirements.txt
python skills/limited-animation/scripts/animate.py examples/dance/rebuild.json renders/dance
python skills/pose-transition-direction/scripts/spring_curve.py --fps 60 --duration 0.45
```

| 작업 | 실행 환경 |
|---|---|
| 작화 생성 | 실행 환경의 내장 이미지 생성기, 기존에 설치한 로컬 생성기, 또는 보유 작화를 사용합니다. |
| PNG·GIF·APNG 조립 | Python 3.10 이상과 Pillow 12. 입력과 라이브러리가 준비되면 오프라인으로 실행됩니다. |
| 스프링 오프셋 계산 | Python 3.10 이상과 표준 라이브러리. |
| 카메라 예제 렌더링 | Python 3.10 이상, Pillow 12, FFmpeg. [재현 방법](examples/camera-direction/README.md) |
| 멀티플레인 예제 렌더링 | Python 3.10 이상, Pillow, NumPy, FFmpeg. [재현 방법](examples/multiplane-animation/README.md) |
| VFX 예제 렌더링 | Node.js 22 이상, `@napi-rs/canvas` 1.2.1, FFmpeg. **Manga Focus**와 **Graphic Rhythm**은 특정 리비전의 JIZURA(MIT)도 사용합니다. [재현 방법](examples/animation-vfx-direction/README.md#reproduce-the-gifs) · [의존성 라이선스](skills/animation-vfx-direction/references/implementation.md#license-and-dependency-record) |
| 타이포그래피 예제 렌더링 | JIZURA v0.14.0(MIT), Node.js 22 이상, `@napi-rs/canvas` 1.2.1, FFmpeg, 리비전을 고정한 OFL 서체 네 종. [재현 방법](examples/typography-direction/README.md#reproduce-the-gifs) · [의존성 및 라이선스](skills/typography-direction/references/jizura.md#what-the-local-experiments-validate) |
| 촬영 합성 예제 렌더링 | Blender 4.5.10 LTS의 내장 bpy·OpenColorIO, EEVEE 또는 Cycles CPU, GIF용 FFmpeg. [재현 방법](examples/cinematic-compositing/README.md#reproduce-the-renders) · [의존성 및 라이선스](skills/cinematic-compositing/references/blender.md#dependencies-and-licenses) |

스킬과 로컬 도구는 별도 유료 API, API 키, 외부 MCP 연결을 요구하지 않습니다.

## 세부 가이드

| 주제 | 문서 |
|---|---|
| 포즈 설계와 노출 타이밍 | [모션 연출](skills/limited-animation/references/motion.md) |
| 작화 일관성과 투명 배경 | [이미지 생성 가이드](skills/limited-animation/references/image-direction.md) |
| 노출표와 인코딩 검증 | [도구와 JSON 명세](skills/limited-animation/references/tools.md) |
| MV 전환 기본 기법과 조합 | [기법별 제작 가이드](skills/pose-transition-direction/references/transition-techniques.md) |
| 노출 타이밍, 변형, 스프링 곡선 | [모션 제작 가이드](skills/pose-transition-direction/references/motion-playbook.md) |
| 프레이밍, 카메라 움직임, 렌즈·초점, 숏 연속성 | [카메라 연출 스킬과 가이드](skills/camera-direction/SKILL.md) |
| 공간 구성, 깊이와 가림, 2.5D 효과 | [멀티플레인 애니메이션 스킬과 가이드](skills/multiplane-animation/SKILL.md) |
| 손그림 FX, 리듬, 합성, 구현 도구 선택 | [애니메이션 VFX 연출 스킬과 가이드](skills/animation-vfx-direction/SKILL.md) |
| 가사 모션, 자막, 다국어 조판, JIZURA 구현 | [타이포그래피 연출 스킬과 가이드](skills/typography-direction/SKILL.md) |
| 애니메이션 촬영, 조명, 광학, 색 관리, Blender 구현 | [촬영 합성 스킬과 가이드](skills/cinematic-compositing/SKILL.md) |
| 조사와 출처 | [리미티드 애니메이션](skills/limited-animation/references/research.md) · [포즈 전환](skills/pose-transition-direction/references/research.md) · [카메라 연출](skills/camera-direction/references/research.md) · [멀티플레인 애니메이션](skills/multiplane-animation/references/research.md) · [애니메이션 VFX](skills/animation-vfx-direction/references/research.md) · [타이포그래피](skills/typography-direction/references/research.md) · [촬영 합성](skills/cinematic-compositing/references/research.md) |

## 라이선스

저장소의 자체 코드와 스킬 문서에는 [MIT 라이선스](LICENSE)를 적용합니다. 레퍼런스 이미지와 렌더링한 미디어의 적용 범위는 [예제 에셋 출처](examples/README.md#asset-credits)에 표시했습니다.
