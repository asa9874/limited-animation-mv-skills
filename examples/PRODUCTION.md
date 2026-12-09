# 제작과 검증 기록

내장 이미지 생성기로 두 개의 투명 포즈 시트를 만들었습니다. 춤 시트에는 첨부 이미지를 캐릭터와 그림체 기준으로 넣었습니다. 나방은 새 디자인으로 생성했습니다. 아래 프롬프트와 제공된 정렬 완료 PNG에서 작업을 시작할 수 있습니다. `rebuild.json`은 PNG부터 애니메이션을 재현합니다.

| 항목 | [참고 캐릭터 춤](dance/animation.gif) | [펠트 나방 날갯짓](moth/animation.gif) |
|---|---|---|
| 시각 양식 | 부드러운 갈색 선과 연두색 계열의 일본 애니메이션 작화 | 니들펠트 질감을 살린 스톱모션풍 캐릭터 |
| 동작 | 왼쪽 강세 → 낮은 전환 → 오른쪽 강세 → 높은 전환 | 좁게 접기 → 빠른 하강 → 수평 회복 → 상승 |
| 캔버스 | 448 × 672 | 720 × 560 |
| 노출 시간 | 260 / 120 / 260 / 140 ms | 160 / 70 / 100 / 120 ms |
| 정렬 | 동일 바닥선과 좌우 접지점의 가상 중앙 | 두 눈의 중앙과 몸통 |
| 외곽 여백 최솟값 | 30 px | 28 px |
| 시각 검수 | 귀·꼬리·의상이 이어지고 좌우 지지와 상하 전환이 읽힙니다. 전환에서 얼굴과 옷 주름이 작화마다 조금씩 달라집니다. | 날개 폭이 크게 바뀌는 동안 몸통이 안정적으로 보입니다. GIF의 이진 알파로 바깥쪽 섬유 일부가 가늘어집니다. |

## 작업 중 발견한 문제와 변경

| 관찰 | 반영 및 확인 |
|---|---|
| 원본 시트는 알파 1–7의 잔여물 때문에 단순 알파 경계가 셀 여백까지 퍼졌습니다. | 셀별 크롭을 지정하고 알파 7 이하를 제거했습니다. 어두운 바탕과 밝은 바탕에서 원래 실루엣과 반투명 윤곽을 확인했습니다. 내보내기에 선택적 `alpha_floor`를 추가했습니다. |
| 이미지마다 중심과 폭이 달라서 기계적으로 중앙을 맞추면 춤의 지지발과 나방의 몸통이 흔들립니다. | 춤은 발 위치가 이어지도록, 나방은 눈선에 맞춰 정렬했습니다. 작화 사이의 배율은 보정 없이 유지했습니다. 나방은 하강 뒤 수평 회복과 상승을 거치도록 시트의 마지막 두 자세 순서를 바꿨습니다. |
| Pillow가 단일 노출 APNG를 정지 PNG로 저장해 유지 시간과 반복 정보가 사라졌습니다. | 한 장만 노출되는 APNG에 기본 표시용 이미지와 시간 지정된 애니메이션 프레임을 포함시켰습니다. 디코딩 시 애니메이션 프레임을 확인했습니다. |
| 투명 GIF 팔레트의 검증용 변환이 저장에 사용하는 팔레트도 바꾸는 문제가 있었습니다. | 복제한 이미지에서 검증용 RGBA를 만들고, 저장된 GIF를 디코딩해 색과 투명 픽셀을 비교했습니다. |

## 검증 범위

- 두 시연의 PNG, GIF, APNG를 디코딩했습니다. 각 GIF와 APNG에서 네 개의 고유 포즈, 개별 노출 시간, 반복 플래그, 투명 영역을 확인했습니다. Chrome에서 약 2.6초간 각 파일을 샘플링해 포즈 네 개가 화면에 표시되는 것을 확인했습니다.
- 밝고 어두운 바탕에서 작화의 윤곽과 자세를 검수했습니다. 알파를 포함한 마스터에는 `animation.png`를 사용합니다.
- 별도 테스트에서 서로 다른 원본 위치의 반투명 작화 세 장으로 눈 깜빡임을 재조립했습니다. 반복과 1회 재생, 동일 작화의 연속 노출 병합, GIF의 누적 반올림을 검사했습니다. 단일 노출 반복도 재검증했습니다.

[춤 검증 데이터](dance/qa.json) · [나방 검증 데이터](moth/qa.json) · [조사 자료](../skills/limited-animation/references/research.md)

## 이미지 생성 프롬프트

### 춤
```text
Produce ONE transparent production art plate containing exactly FOUR drawings of the same character in the supplied reference. Reference image is the identity and exact drawing/rendering guide only. This art plate will be cut into four frames of a cute rhythmic step-touch dance loop. Make the pose changes intentional and distinct while preserving the exact reference character. Preserve the soft dark brown fine outline, muted pastel greens, large amber eyes, same hair shape and highlights, two broad spotted sprout ears, one curled pale-green tail behind the hips consistently visible on screen right, white puff-sleeve blouse, green suspenders and pumpkin shorts with scalloped cream pockets and two brass buttons, small green pea clasp with lavender bow, green-striped white socks, dark brown strap shoes with green bows. Same apparent age, height, body/head proportion, lighting, material and colors. Cheerful, lively, front-facing fixed orthographic full-body view, with the whole head, ears, tail and both shoes in every cell. Perform weight transfer with knees and hips, not just hand gestures.

Strict spatial layout: a single square 2 by 2 grid of four equal invisible quadrants. Center each pose inside its quadrant with clear wide alpha gutters at the central vertical/horizontal lines and all outside edges. Aim for 6–9% clear padding inside each cell. Draw each character at the same design scale (the torso/head dimensions stay the same and shall fill the cell height), with consistent world shoe baseline in each cell. Never overlap cells. The two raised hands must stay below the ear tips. No grid lines. Read in standard row-major order:
TOP LEFT A, left accent: person's hips and head lean toward SCREEN LEFT, left shoe is planted, right toe touches down to the right. Screen-left forearm up with a small fist next to left cheek, screen-right arm diagonally down and out to the right. Bright open smile.
TOP RIGHT B, low passing: center body, shallow crouch absorbing the weight with slightly bent knees, shoes closer together, both small rounded fists held in front low near the waistband, elbows clearly spread, head a little lower. The tail tip subtly lags upward. Open eyes and small smile.
BOTTOM LEFT C, right accent: hips and head lean toward SCREEN RIGHT, right foot planted, left toe tapped out to the left. Screen-right forearm up with a small fist next to right cheek, screen-left arm diagonally down and out to the left. Bright open smile. Keep tail on SCREEN RIGHT and draw the original design, do not reflect the model.
BOTTOM RIGHT D, spring passing: center body up, feet nearer together with one toe lifting as it prepares to step left, both elbows bent away from the sides with fists at rib height, physically different from the low crouch in B. Head and ears follow through subtly. Little open smile.
Natural hands and anatomy, clean silhouettes and balanced use of negative space, exquisite hand-drawn anime cel quality close to the supplied image. Genuinely transparent alpha background including all gaps around limbs; no floor, contact shadow, sticker borders, text, marks, motion lines, scenery or decorative elements. All four are finished reproducible cels, no neutral model sheet pose.
```

### 나방
```text
Generate one high quality square 2-by-2 production pose plate with four evenly sized invisible quadrants. Genuine transparent alpha everywhere beyond the character. Exactly one identical small handcrafted wool-felt moth puppet per quadrant, front orthographic view (its physical left and right wings visible, no turn), all body proportions and all color markings consistent. Cozy tactile fibers, midnight teal pear-shaped felt thorax, big cream fur collar, warm caramel face, jet-black tiny bead eyes, two short bent teal antennae, three pairs of tiny dark felt feet tucked beneath thorax, and two broad dusty salmon upper wings over two smaller pale peach underwings with one embroidered ivory teardrop on each upper wing. Soft neutral diffuse studio light only on character. It is one of those miniature stop-motion fabric craft puppets. Concentrate the movement in the wings while the core body stays similarly centered at identical scale, as if photographed with a stationary rig. Bodily movement small and deliberate.
Pose order grid: TOP LEFT, anticipation, wings folded steeply up into a tall narrow V with tips tilted inward, body and antennae at rest. TOP RIGHT, forceful downstroke, wings spread broadly lateral with tips sweeping strongly below shoulder line and antennae tilted back by effort, same body size. BOTTOM LEFT, recoil, wings high in a broad raised V (distinct from narrow fold), antenna tips relaxed. BOTTOM RIGHT, recovery, wings largely lateral and raised just above shoulders, intermediate shape leading back to the high-fold rest. Strongly distinguish four wing silhouettes; maintain six little feet, same facial features, colored panels, needle-felt nap, material shading, and centered camera. Allow clear safe inset in every quadrant, including fully visible wing tips and antenna tips. Isolate on true alpha transparency, no shadows on ground, scenery, text, objects, border, visible grid, or checkerboard.
```
