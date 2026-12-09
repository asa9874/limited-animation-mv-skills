# 리미티드 애니메이션

이미지 생성 결과나 보유 작화로 표현력 있는 2D 캐릭터 애니메이션을 연출하는 Agent Skill입니다. 포즈 설계, 노출 시간, 기준점 정렬, 시각 검수 절차와 함께 투명 PNG, GIF, APNG를 만드는 로컬 도구를 제공합니다.

[English README](README.md) · [스킬 본문](SKILL.md) · [조사 자료](references/research.md)

## 사용 방법

| 단계 | 방법 |
|---|---|
| 설치 | `limited-animation` 폴더를 작업공간의 `.agents/skills/`에 복사합니다. 여러 로컬 Codex 프로젝트에서 쓰려면 사용자 수준의 `.agents/skills/`에 둡니다. |
| 호출 | Codex에서 `$limited-animation`을 멘션하고, 원하는 동작과 참고 이미지, 출력 형식, 타이밍 조건을 지정합니다. |
| 작화 | 실행 환경의 내장 이미지 생성기, 이미 갖춘 로컬 생성기, 또는 제공된 작화를 사용합니다. 내장 생성 기능은 호스트에 따라 달라집니다. |
| 조립 | 필요할 때 Python 3.10 이상과 Pillow 12로 기준점, 노출 시간, 파일 인코딩을 처리합니다. 출력 파일도 다시 디코딩해 검증합니다. |
| 검수 | 목표 속도에서 루프를 보고, 밝고 어두운 바탕 위의 투명 가장자리와 마지막에서 첫 작화로 이어지는 동작을 확인합니다. |

스킬과 로컬 내보내기 도구는 별도의 유료 API, API 키, 외부 MCP 연결을 요구하지 않습니다. Pillow와 작화 파일이 준비되어 있으면 오프라인으로 조립할 수 있습니다.

> $limited-animation으로 이 캐릭터가 두 박 동안 손을 흔들게 만들어줘. 눈을 깜빡일 때는 몸을 유지하고 손짓의 강세가 읽히게 해줘. 배경 없는 RGBA PNG 작화와 반복 GIF로 내보내줘.

## 제작 방식 고르기

| 장면 | 출발점 |
|---|---|
| 전신 동작 | 체중 이동과 양끝 포즈부터 정합니다. 여러 포즈를 한 시트에 생성하면 스타일을 맞추기 쉽습니다. |
| 팔·다리가 크게 겹치거나 고해상도가 필요한 동작 | 기준 이미지와 포즈 가이드로 개별 작화를 생성합니다. 카메라와 작화 배율을 맞춥니다. |
| 눈 깜빡임, 립싱크, 한 부위의 움직임 | 몸통 작화를 유지하고, 공통 캔버스에서 움직이는 부위만 교체합니다. |
| 박자감 있는 끊어 치기 | 노출표에서 작화별 유지 시간을 정합니다. 작화 재사용과 루프 이음새를 실제 재생으로 확인합니다. |

## 예제 재현

저장소 루트에서 아래 명령을 실행하면 제공된 PNG 작화와 노출표로 다시 렌더할 수 있습니다. 새 경로를 출력 폴더로 지정합니다.

```sh
python -m pip install -r skills/limited-animation/scripts/requirements.txt
python skills/limited-animation/scripts/animate.py examples/dance/rebuild.json dance-render
python skills/limited-animation/scripts/animate.py examples/moth/rebuild.json moth-render
```

| 예제 | 작화 수 | 루프 길이 | 제작 선택 |
|---|---:|---:|---|
| [참고 캐릭터 춤](../../examples/dance/animation.gif) | 4 | 780 ms | 좌우 지지발을 기준으로 정렬하고, 전환 자세보다 좌우 강세를 오래 유지했습니다. |
| [펠트 나방의 날갯짓](../../examples/moth/animation.gif) | 4 | 450 ms | 눈선을 기준으로 몸통을 정렬했습니다. 날개를 좁게 모은 자세에서 넓은 하강 자세로 빠르게 전환합니다. |

[제작·검증 기록](../../examples/PRODUCTION.md) · [도구와 노출표 명세](references/tools.md) · [Codex 스킬 설치 위치](https://learn.chatgpt.com/docs/build-skills#where-codex-loads-local-skills)

## 파일 형식

| 파일 | 용도 |
|---|---|
| `frames/pose-*.png` | 편집과 합성에 쓰는 공통 캔버스의 RGBA 작화입니다. |
| `animation.png` | 밀리초 단위 노출 시간과 반투명 윤곽을 보존하는 APNG입니다. |
| `animation.gif` | 공통 팔레트, 이진 알파, 10 ms 단위 시간을 쓰는 재생용 파일입니다. |
| `qa.json` | 디코딩한 프레임 수와 시간, 작화 영역, 가장자리 여백, 실루엣 변화 기록입니다. |

영상 편집기의 프레임레이트에 맞춰 조립할 때는 PNG 작화와 노출표를 함께 사용합니다.
