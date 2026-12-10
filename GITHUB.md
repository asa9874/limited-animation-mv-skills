# GitHub 저장소 설정

| 항목 | 추천 값 |
|---|---|
| Repository name | `limited-animation-skills` |
| Visibility | Private |
| Description (EN) | Agent Skills for limited 2D character animation, transparent frame exports, and anime MV pose transitions. |
| 소개 (KO) | 소수의 작화로 캐릭터 애니메이션을 만들고, 투명 프레임과 애니메이션 MV 포즈 전환을 제작하는 Agent Skills. |
| 첫 버전 태그 | `v0.1.0` |
| Release title | `v0.1.0 — Limited Animation Skills` |

## Topics

저장소 메인 화면의 **About → Topics**에 사용할 항목입니다.

```text
agent-skills
codex
limited-animation
2d-animation
character-animation
pose-to-pose
motion-design
music-video
vocaloid
image-generation
python
```

Private 저장소에서도 Topic 이름 자체는 공개되므로 일반적인 기술 키워드로 구성했습니다. [GitHub Topics 문서](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics)

## 버전 태그

첫 릴리스에 포함할 커밋을 체크아웃한 뒤 주석이 있는 태그를 만들 수 있습니다.

```sh
git tag -a v0.1.0 -m "Initial release of Limited Animation Skills"
```

GitHub에서 릴리스를 작성할 때 `v0.1.0`을 선택하거나 해당 커밋을 가리키는 새 태그를 지정합니다. [GitHub 릴리스 문서](https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository)

## Release body (KO)

리미티드 애니메이션 제작과 MV 포즈 전환을 위한 두 가지 Agent Skill의 첫 버전입니다.

- **Limited Animation** · 작화 설계와 캐릭터 일관성, 기준점 정렬, 노출 타이밍, 투명 PNG·GIF·APNG 내보내기
- **Pose Transition Direction** · 예비 동작, 스쿼시·스트레치, 스프링과 후속 움직임, 그래픽 가림과 박자 연출
- **제작 예제** · 4장 루프 두 개와 같은 다섯 작화로 만든 MV 전환 세 가지. 전환 예제는 GIF 미리보기와 60fps MP4로 제공됩니다.

## Release body (EN)

Initial release of two Agent Skills for limited character animation and music-video pose transitions.

- **Limited Animation** · Pose direction, identity consistency, registration, exposure timing, and transparent PNG, GIF, and APNG exports.
- **Pose Transition Direction** · Anticipation, squash and stretch, spring motion, follow-through, graphic masks, and beat-aligned cuts.
- **Examples** · Two four-drawing loops and three MV transition treatments using the same five drawings. Each transition includes a GIF preview and a 60 fps MP4.
