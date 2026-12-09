# Local tools

Use Python 3.10+ and install Pillow from [requirements.txt](../scripts/requirements.txt). The exporter uses local files, including a manifest describing choices already made by the animator.

```sh
python -m pip install -r scripts/requirements.txt
python scripts/animate.py shot.json render
python scripts/animate.py shot.json render-apng --formats apng
```

Place the PNGs alongside the manifest or reference a local path relative to it. The destination is a new directory. The tool publishes after its requested encodes decode correctly.

```json
{
  "canvas": {"size": [512, 512], "anchor": [256, 440]},
  "playback": "loop",
  "resample": "lanczos",
  "poses": {
    "reach": {"file": "plate.png", "crop": [0, 0, 512, 512], "anchor": [250, 451]},
    "settle": {"file": "settle.png", "anchor": [241, 445], "alpha_floor": 5}
  },
  "timeline": [
    {"pose": "reach", "ms": 140},
    {"pose": "settle", "ms": 240},
    {"pose": "reach", "ms": 80}
  ]
}
```

| Field | Meaning |
|---|---|
| `canvas.size`, `canvas.anchor` | Output width and height in pixels and the destination coordinate for the virtual anchor. |
| `poses` | A map of unique drawing IDs. IDs use 1–48 lowercase ASCII letters, digits, hyphens or underscores. `file` points to a single still or pose plate. |
| `crop` | Optional source rectangle in left, top, right, bottom pixel order, with right and bottom excluded. |
| `anchor` | Virtual source point relative to the crop's top left, before scaling. Defaults to `[0,0]`. For already registered assets, use matching zero anchors on the source and canvas. |
| `scale`, `resample` | An optional uniform factor per pose, default 1. `resample` is shared and accepts `lanczos` or `nearest` (for pixel art). |
| `alpha_floor` | Optional threshold, default 0. Alpha at or below it becomes zero. Inspect image evidence before changing it. Inputs require actual transparency. |
| `timeline` | Ordered `pose` and positive integer `ms` values. Any drawing can recur. Consecutive pixel-identical draws merge in each encoded preview. The timeline remains in the report. |
| `playback` | `loop` by default, or `once` for one playback. |
| `--gif-alpha` | GIF-only binary cutoff, default 128. Use APNG for partial alpha. |

The output contains one RGBA PNG per drawing, `animation.png` (APNG), `animation.gif`, and `qa.json`. A display frame and a new drawing are independent. If frame-by-frame import software needs a dense image sequence, expand the timeline at that project's FPS using absolute exposure boundaries.

The GIF palette is shared across frames. GIF timing is rounded from cumulative time to 10 ms boundaries and holds must be at least 20 ms. Use APNG for shorter holds or exact millisecond timing. The helper supports up to 65,535 ms per APNG exposure after merging and 655,350 ms per GIF exposure. APNG uses source blending and retains partial alpha. The script verifies the decoded frames against the intended pixels for each format, including any areas where the previous pose disappears.

Inspect `qa.json` for bounds, edge clearance, partial-alpha pixel counts, removed weak-alpha pixels, true unique drawings used in the timeline, and silhouette intersection-over-union between neighbors and across the loop seam. A large clearance is harmless, and zero clearance warrants checking the source. This report supports a visual review of identity, weight, framing, and performance.
