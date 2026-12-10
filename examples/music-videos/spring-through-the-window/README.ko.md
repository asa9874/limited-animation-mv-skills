# 창문에 걸린 봄노래

[English](README.md) · [완성 MP4 보기](spring-through-the-window.mp4)

첨부 이미지 세 장을 연결한 30초 무음 MV입니다. 아래 일본어 가사는 이 영상에 맞춰 새로 썼습니다.

| 시간 | 장면 | 가사와 레이어 |
|---|---|---|
| 00:00–00:08.80 | 창 밖에서 카메라가 오른쪽으로 이동합니다. 실내의 미쿠가 창틀 뒤로 지나가고, 반사광이 유리 위에 남습니다. | 窓をぬけて / 春が歌う. 창문 안쪽에 둔 글자를 미쿠와 창틀이 서로 다른 순간에 가립니다. |
| 00:08.80–00:16.30 | 분홍 잎을 따라 가지 위 고양이로 전환합니다. 고양이의 작은 움직임과 깜박임을 고정된 가지에서 분리했습니다. | 赤い葉のうえ / きみが待ってる. 하늘의 여백을 사용하고 오른쪽으로 움직이는 프레이밍을 일부 따라갑니다. |
| 00:16.30–00:23.80 | 위에서 미쿠와 고양이가 서로를 봅니다. 작은 인물 움직임과 시점 이동으로 시선을 교환합니다. | 目が合えば / きみの音になる. 두 인물 사이에 세로쓰기 가사가 먼저 등장하고 이어 가로쓰기 가사가 나옵니다. |
| 00:23.80–00:30 | 같은 시선의 여운을 타이틀로 닫습니다. | 窓にほどける / 春のうた. |

## 사용한 스킬과 합성

| 스킬 | 영상에서 맡은 역할 |
|---|---|
| `limited-animation` | 미쿠의 옆모습 걷기 작화 3장과 걸음 노출, 고양이 눈의 국소 작화 |
| `camera-direction` | 창문 밖의 오른쪽 트래킹, 고양이에게 다가가는 크롭, 하이앵글 시선 연결 |
| `multiplane-animation` | 복도 클린 플레이트, 유리, 창틀, 미쿠, 고양이 및 근경 잎의 분리와 가림 |
| `typography-direction` | JIZURA의 `riseMask`를 받아 글자별 등장 순서와 마스크를 계산하고 장면마다 독립 가사 레이어를 합성 |
| `animation-vfx-direction` | 분홍 잎을 이용한 컷 연결, 창에 스치는 빛과 작은 음표 |

합성은 1280 × 720에서 계산하고 1920 × 1080 H.264 MP4로 내보냅니다. 창문의 아래쪽에서 가려지는 상체 작화 3장을 반복해 걸음을 표현합니다. 반대 시점과 고양이에는 첨부 일러스트에서 추출한 레이어를 사용했습니다. 가사를 뺀 영상이 필요하면 렌더 명령에 `--clean`을 추가합니다.

## 재현

Python 3, Pillow, NumPy, OpenCV, Git, Node.js 및 PATH에서 실행 가능한 FFmpeg가 필요합니다. 저장소 루트에서 실행합니다.

```powershell
python -m pip install Pillow numpy opencv-python
git clone https://github.com/852wa/JIZURA.git renders/jizura
git -C renders/jizura checkout --detach fc16bfe43ea4a6c25a21f1caf04d17326de14f00
python -B examples/music-videos/spring-through-the-window/render.py --jizura renders/jizura --out renders/spring-through-the-window.mp4
```

원본은 [창문](assets/16623.png), [나뭇가지](assets/16624.png), [하이앵글](assets/16625.png)입니다. 미쿠의 투명 걷기 아틀라스는 내장 ImageGen으로 만들고 [로컬 에셋](assets/miku-walk-atlas.png)으로 저장했습니다. 글꼴은 [Dela Gothic One](assets/delagothicone-OFL.txt)과 [Zen Old Mincho](assets/zenoldmincho-OFL.txt)를 사용했습니다. JIZURA는 별도 MIT 라이선스 소스 체크아웃을 읽습니다.

## ImageGen 걷기 작화 프롬프트

> Use case: stylized-concept. Create ONE transparent animation cel strip in landscape aspect ratio with exactly THREE separate aligned side-view (facing screen-right) limited-animation keys of Hatsune Miku walking happily, for compositing behind the school windows in attached reference 16623. Use the attached image as exact character and style reference, but draw ONLY the isolated character, no window, no note bubble, no objects, no background, no letters around the character. Keep the same thick deep-purple contours, teal twin-tail hair with long broad flowing shapes trailing to the left, hot pink hair hardware, tiny cream-and-pink fringe clips, pale warm skin color, gray sailor top, small 01 arm mark and teal cuff. Reproduce its cute anime flat cel style, in profile, identical head angle, head size, hair locks, torso, placement and facing direction across three cells. She looks in the direction of travel, smiling. Match original upper body crop, draw the entire head, hair to ends, arms/hands, hip and upper thigh so stage window will crop the lower body. In equal columns with guaranteed transparent gutters top, bottom, between cells: 1 forward swing with right elbow, 2 passing position relaxed arms under shoulders, 3 backward swing with right elbow. Moderate alternating arm swing, no extraneous hands. Long pigtails have a very slight change in trailing angle. This is a fixed animated character design, keep anatomy and faces consistent, no pose flip. No shadows outside the character, no outlines around cells, no grid, no text, no ground; genuinely transparent background.
