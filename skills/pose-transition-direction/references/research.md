# 조사 및 현장 적용

| 조사 자료 | 제작에 반영한 내용 |
|---|---|
| John Lasseter의 SIGGRAPH 논문. [Principles of Traditional Animation Applied to 3D Computer Animation](https://cs.wellesley.edu/~cs215/Lectures/L03-AnimationTheory/lasseter-animationPrinciples.pdf) | 타이밍, 예비 동작, 겹치는 움직임과 스쿼시·스트레치를 독립적인 연기 변수로 다룹니다. 누르는 동작에도 형태와 질량이 읽히도록 접지점과 면적을 살핍니다. |
| Animation Mentor의 작화 원칙. [Anticipation](https://www.animationmentor.com/blog/anticipation-the-12-basic-principles-of-animation/) · [Follow Through and Overlapping Action](https://www.animationmentor.com/blog/follow-through-and-overlapping-action-the-12-basic-principles-of-animation/) · [Spacing](https://www.animationmentor.com/blog/slow-in-and-slow-out-the-12-basic-principles-of-animation/) | 발이 지면에 닿는 시간, 출발 준비, 머리끝의 지연을 따로 설계합니다. 화면상의 위치 간격과 작화가 유지되는 시간을 구분해 진단합니다. |
| 탄성 커브. [WWDC23 Animate with springs](https://developer.apple.com/videos/play/wwdc2023/10158/) · [Ryan Juckett의 Damped Springs](https://www.ryanjuckett.com/damped-springs/) | 초기 속도와 감쇠를 사용해 같은 부위를 안정적으로 복귀시킵니다. 물리적으로 계산되는 꼬리 시간과 시청자가 움직임을 느끼는 시간을 따로 보고, 관측되는 첫 반동과 정착을 조절합니다. |
| 상용 모션 시스템. [Material Design Choreography](https://m1.material.io/motion/choreography.html) · [Carbon Motion](https://carbondesignsystem.com/guidelines/motion/overview/) | 화면 전체가 동시에 움직이면 시선이 흩어지므로 주요 요소가 시선을 이끕니다. 크고 표현적인 모션을 고르는 기준을 화면 전환과 컷 강세에 적용했습니다. |
| 보컬로이드 MV 제작자 자료. [藍瀬まなみ 제작 노트](https://note.com/aisemanami/n/ncf4f19758ae0?hl=en) · [The VOCALOID Times의 Yuna·MiU 인터뷰](https://vocaloid-times.com/articles/262) | 콘티와 일러스트, 애니메이션, 편집을 이어서 설계하는 작업 맥락을 참고했습니다. 포즈 전환을 만들기 전에 컷마다 보여 줄 동작과 그래픽 역할을 지정했습니다. |
| 일러스트 중심 보컬로이드 MV 제작. [トキチアキ의 Plug+ 인터뷰](https://plugplus.rittor-music.co.jp/learning/interview/otonoesi/tokichiaki_interview/) · [Vocaloid-style MV 오픈소스 제작 흐름](https://github.com/EGSECDA/vocaloid-style-mv-pipeline) | 한정된 일러스트로 편집까지 고려하는 제작 실무와 구간 계획, 재생 검수를 참고했습니다. 시연에는 영상별 강세와 포즈 유지 시간에 적용했습니다. |
| 합성 스미어와 만화 칸 배치. [Motion Atlas의 스미어 시연](https://motionwritten.com/atlas/texture/smear/) · [MediBang의 시선 유도 가이드](https://medibangpaint.com/use/2021/09/mangatutorialforbeginners06/) | 스미어는 짧은 구간에 이동 방향을 전달합니다. 패널 전환은 두 포즈를 잠깐 같이 보여주고, 정지 구간에는 중심 패널을 분명하게 둡니다. |
| 멀티플레인과 조명. [Disney 멀티플레인 사례](https://news.disneylandparis.com/en/the-multiplane-camera-the-invention-that-gave-animation-a-new-dimension/) · [CGWORLD의 요루시카 〈晴る〉 제작기](https://en.cgworld.jp/articles/yorushikas-haru-music-video/) | 화면 층에 깊이를 부여하고, 캐릭터와 바닥 그림자는 같은 무대 좌표를 공유하게 합니다. 조명 상태를 장면의 강조점에 맞춰 설계합니다. |
| 타이포그래피와 그래픽 변형. [Morisawa의 UDON 인터뷰](https://note.morisawa.co.jp/n/nbfcb2c54ec9e) · [Adobe 패스 애니메이션](https://helpx.adobe.com/after-effects/using/animating-shape-paths-masks.html) | 가사나 문구의 읽는 순서를 포즈와 함께 설계합니다. 변형할 모티프는 핵심 형태를 먼저 정하고, 이어지는 윤곽과 타이밍을 검수합니다. |

## 판단이 달라진 지점

- 같은 작화를 60fps로 재생해도 작화가 교체되는 순간의 실루엣과 지지점이 크게 어긋나면 끊김이 눈에 띕니다. 움직임 채널과 접지점을 먼저 잡고 출력 프레임레이트를 적용합니다.
- ’또잉’의 인상은 예비 자세, 방향이 드러나는 첫 반동, 정착 시간에서 나옵니다. 포즈마다 스프링과 오버슈트를 겹치면 강약이 줄어듭니다. 가벼운 손짓, 점프, 착지에 각각 다른 반응을 지정합니다.
- 큰 실루엣 교체는 리듬에 맞춘 편집이나 한 번의 그래픽 마스킹으로 해석할 수 있습니다. 마스킹을 사용했다면 교체 프레임의 가림 정도를 실루엣과 대조합니다.
- 시연에는 음원이 제공되지 않아 자체 타이밍과 효과음을 사용했습니다. Beat Pop의 기준 박은 60fps 타임라인에서 27프레임, 약 133 BPM입니다. 실제 MV에서는 곡의 박자표, 보컬 자음, 효과음의 위치를 같은 시간축에 둡니다.
