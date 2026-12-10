# Spring Through the Window

[한국어 제작 노트](README.ko.md) · [Watch or download the MP4](spring-through-the-window.mp4)

A 30-second silent Hatsune Miku MV made with five skills from this repository. The camera tracks right outside a school corridor. Window frames pass in front of the walking cel and the Japanese lyrics. A drifting leaf carries the cut to a cat in a tree, followed by an overhead view of the two characters.

| Original reference | Use in the MV |
|---|---|
| [School corridor](assets/16623.png) | Rebuild the interior behind the glass. Animate the newly generated, three-drawing walk behind the original window framing. |
| [Cat in a tree](assets/16624.png) | Separate the cat from the branch for a small reaction and blink. |
| [Overhead encounter](assets/16625.png) | Separate Miku and the cat from the plate. Use the open space between them for vertical lettering. |

The 16:9 MP4 is 1920 × 1080 at 30 fps. The composition uses a 1280 × 720 working canvas. The [Japanese lyrics and shot notes](README.ko.md), [ImageGen walk atlas and prompt](README.ko.md#imagegen-걷기-작화-프롬프트), and authoring source are included. JIZURA supplies the glyph-level entrance offsets and masks. The Python compositor puts type, characters and foreground art on separate passes.

## Reproduce

Use Python 3, Node.js, Git, and FFmpeg. Run from the repository root.

```sh
python -m pip install Pillow numpy opencv-python
git clone https://github.com/852wa/JIZURA.git renders/jizura
git -C renders/jizura checkout --detach fc16bfe43ea4a6c25a21f1caf04d17326de14f00
python -B examples/music-videos/spring-through-the-window/render.py --jizura renders/jizura --out renders/spring-through-the-window.mp4
```

Use `--clean` for a lyric-free render or `--stills` to export selected frames into an output directory. [Render script](render.py) · [Artwork separation](plates.py) · [JIZURA adapter](jizura-entrance.mjs)

The three references were supplied by the repository owner for this MV. The transparent walk atlas was made with the host's built-in image generation tool. [Dela Gothic One font license](assets/delagothicone-OFL.txt) · [Zen Old Mincho font license](assets/zenoldmincho-OFL.txt) · [JIZURA MIT license](https://github.com/852wa/JIZURA/blob/fc16bfe43ea4a6c25a21f1caf04d17326de14f00/LICENSE)
