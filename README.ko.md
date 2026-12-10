# 리미티드 애니메이션 스킬

[English](README.md)

적은 수의 작화로 표현력 있는 2D 캐릭터 애니메이션을 만드는 두 가지 Agent Skill입니다. 포즈와 작화 유지 시간을 설계하고, 캐릭터 루프와 일본 애니메이션·보컬로이드 MV의 포즈 전환에 활용합니다.

| 스킬 | 쓰는 상황 | 결과물 |
|---|---|---|
| [`limited-animation`](skills/limited-animation/SKILL.md) | 레퍼런스에 맞춘 캐릭터 작화, 포즈 설계, 기준점 정렬, 노출 시간 결정 | 투명 PNG 작화, GIF·APNG 미리보기, 출력 검증 기록 |
| [`pose-transition-direction`](skills/pose-transition-direction/SKILL.md) | MV 포즈 전환, 접지와 바운스, 예비 동작과 후속 움직임, 그래픽·효과음 타이밍 | 컷별 연출안과 프레임 단위 스프링 곡선 계산 도구 |

## 제작 예제

### 같은 다섯 작화로 만든 세 가지 MV 전환

| Soft Spring | Ribbon Reveal | Beat Pop |
|---|---|---|
| <img src="examples/pose-transitions/soft-spring.gif" width="210" alt="접지감 있는 바운스와 머리카락의 후속 움직임을 보여주는 Soft Spring"> | <img src="examples/pose-transitions/ribbon-reveal.gif" width="210" alt="리본으로 포즈 교체를 가리는 Ribbon Reveal"> | <img src="examples/pose-transitions/beat-pop.gif" width="210" alt="박자에 맞춘 컷과 마지막 포즈의 강세를 보여주는 Beat Pop"> |
| 발을 기준으로 몸이 눌렸다 복귀하고 머리끝이 늦게 반응합니다. | 두 번의 포즈 교체는 리본으로 가리고 점프와 착지는 보여줍니다. | 박에 맞춰 포즈를 교체하고 마지막 양손 브이에 가장 큰 강세를 줍니다. |
| [효과음 포함 60fps MP4](examples/pose-transitions/soft-spring-60fps.mp4) | [효과음 포함 60fps MP4](examples/pose-transitions/ribbon-reveal-60fps.mp4) | [효과음 포함 60fps MP4](examples/pose-transitions/beat-pop-60fps.mp4) |

GIF는 무음 미리보기입니다. MP4에는 스테레오 효과음이 들어 있습니다. [전환 타이밍과 검증 기록](examples/README.md#mv-transitions)

### 리미티드 애니메이션 루프

| 캐릭터 춤 | 펠트 나방 날갯짓 |
|---|---|
| <img src="examples/dance/animation.gif" width="190" alt="투명 배경의 4장 캐릭터 춤 루프"> | <img src="examples/moth/animation.gif" width="255" alt="투명 배경의 4장 펠트 나방 루프"> |
| 4장, 780 ms. 좌우 접지점을 바꾸고 강세 포즈를 길게 유지합니다. | 4장, 450 ms. 몸통을 안정적으로 유지하며 날개 실루엣을 바꿉니다. |

### 사용한 레퍼런스 이미지

| 즌다몬 | 하츠네 미쿠 |
|---|---|
| <img src="examples/references/dance-reference.png" width="150" alt="Imagen으로 생성한 완두콩 모양 귀와 말린 꼬리의 즌다몬 레퍼런스"> | <img src="examples/references/pose-transition-reference.png" width="180" alt="Imagen으로 생성한 분홍 배경과 청록색 트윈테일의 하츠네 미쿠 레퍼런스"> |
| 춤 포즈 네 장의 레퍼런스. [입력 PNG](examples/references/dance-reference.png) | Soft Spring, Ribbon Reveal, Beat Pop에 공통으로 쓰인 다섯 포즈의 레퍼런스. [입력 PNG](examples/references/pose-transition-reference.png) |

두 레퍼런스는 저장소 운영자가 Google Imagen으로 생성했습니다. 펠트 나방은 텍스트 설명으로 생성했습니다. [예제 제작 기록](examples/README.md)

## Codex 설치와 호출

`skills/`에서 필요한 스킬 폴더를 작업 프로젝트의 `.agents/skills/`에 복사합니다. 작화 제작과 MV 편집을 함께 하려면 두 폴더를 모두 복사합니다. 해당 프로젝트의 Codex 채팅에서 스킬 이름을 멘션합니다. [Codex 스킬 탐색 위치](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

> $limited-animation으로 이 캐릭터가 손을 흔드는 투명 애니메이션을 만들어줘. 눈을 깜빡일 때 몸은 유지하고, 손짓의 강세가 읽히게 해줘. RGBA PNG와 APNG로 내보내줘.

> $pose-transition-direction으로 이 다섯 장을 후렴에 맞춰 60fps로 편집해줘. 첫 전환은 48프레임에 두고, 점프와 착지가 읽히게 해줘. 착지한 뒤 머리카락이 늦게 정착하게 해줘.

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

스킬과 로컬 도구는 별도 유료 API, API 키, 외부 MCP 연결을 요구하지 않습니다.

## 세부 가이드

| 주제 | 문서 |
|---|---|
| 포즈 설계와 노출 타이밍 | [모션 연출](skills/limited-animation/references/motion.md) |
| 작화 일관성과 투명 배경 | [이미지 생성 가이드](skills/limited-animation/references/image-direction.md) |
| 노출표와 인코딩 검증 | [도구와 JSON 명세](skills/limited-animation/references/tools.md) |
| MV 전환 8가지 기법 | [모션 제작 가이드](skills/pose-transition-direction/references/motion-playbook.md) |
| 조사와 출처 | [리미티드 애니메이션](skills/limited-animation/references/research.md) · [포즈 전환](skills/pose-transition-direction/references/research.md) |

## 라이선스

저장소의 자체 코드와 스킬 문서에는 [MIT 라이선스](LICENSE)를 적용합니다. 레퍼런스 이미지와 렌더링한 미디어의 적용 범위는 [예제 에셋 출처](examples/README.md#asset-credits)에 표시했습니다.
