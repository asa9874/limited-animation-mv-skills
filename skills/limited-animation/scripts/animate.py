"""Register transparent drawings, expose them, and verify the exported animation."""

import argparse
import hashlib
import json
import re
import sys
from collections import Counter
from dataclasses import dataclass
from math import isfinite
from pathlib import Path
from tempfile import TemporaryDirectory

from PIL import Image, ImageChops


@dataclass
class Exposure:
    pose: str
    duration: int
    image: Image.Image


def integers(value, count, field):
    if not isinstance(value, list) or len(value) != count:
        raise ValueError(f"{field} needs {count} integers")
    if any(type(item) is not int for item in value):
        raise ValueError(f"{field} needs {count} integers")
    return tuple(value)


def canonical(image):
    """Clear hidden RGB so equality checks also work across encoder disposal."""
    transparent = image.getchannel("A").point([255] + [0] * 255)
    image.paste((0, 0, 0, 0), mask=transparent)
    return image


def read_pose(identifier, spec, root, resample):
    path = root / spec["file"]
    with Image.open(path) as source:
        if getattr(source, "n_frames", 1) != 1:
            raise ValueError(f"{identifier}: supply one still image per pose or plate")
        image = source.convert("RGBA")
    if "crop" in spec:
        x0, y0, x1, y1 = integers(spec["crop"], 4, f"{identifier}.crop")
        if not (0 <= x0 < x1 <= image.width and 0 <= y0 < y1 <= image.height):
            raise ValueError(f"{identifier}: crop extends beyond the source or is empty")
        image = image.crop((x0, y0, x1, y1))
    ax, ay = integers(spec.get("anchor", [0, 0]), 2, f"{identifier}.anchor")
    floor = spec.get("alpha_floor", 0)
    if type(floor) is not int or not 0 <= floor <= 127:
        raise ValueError(f"{identifier}: alpha_floor must be an integer from 0 to 127")
    alpha = image.getchannel("A")
    removed = sum(alpha.histogram()[1:floor + 1])
    if floor:
        alpha = alpha.point([0] * (floor + 1) + list(range(floor + 1, 256)))
        image.putalpha(alpha)
    if alpha.getextrema()[0] != 0 or alpha.getbbox() is None:
        raise ValueError(f"{identifier}: the cell must contain both a subject and transparent pixels")
    scale = spec.get("scale", 1)
    if type(scale) not in (int, float) or not isfinite(scale) or scale <= 0:
        raise ValueError(f"{identifier}: scale must be a positive number")
    if scale != 1:
        size = (round(image.width * scale), round(image.height * scale))
        if min(size) < 1:
            raise ValueError(f"{identifier}: scale collapses the cell")
        image = image.resize(size, resample)
        ax, ay = round(ax * scale), round(ay * scale)
    bounds = image.getchannel("A").getbbox()
    if bounds is None:
        raise ValueError(f"{identifier}: scaling removed the subject")
    x0, y0, x1, y1 = bounds
    return canonical(image.crop(bounds)), (x0 - ax, y0 - ay, x1 - ax, y1 - ay), removed


def register(items, canvas):
    size = integers(canvas["size"], 2, "canvas.size")
    origin = integers(canvas["anchor"], 2, "canvas.anchor")
    if min(size) < 1:
        raise ValueError("canvas.size must be positive")
    frames, stats = {}, {}
    for name, (image, bounds, removed) in items.items():
        ix, iy = origin
        bx0, by0, bx1, by1 = bounds
        left, top, right, bottom = bx0 + ix, by0 + iy, bx1 + ix, by1 + iy
        if left < 0 or top < 0 or right > size[0] or bottom > size[1]:
            raise ValueError(f"{name}: placed subject exceeds the canvas at {(left, top, right, bottom)}")
        frame = Image.new("RGBA", size)
        frame.paste(image, (left, top))
        frames[name] = frame
        histogram = frame.getchannel("A").histogram()
        stats[name] = {
            "bbox_xyxy": [left, top, right, bottom],
            "edge_clearance_ltrb": [left, top, size[0] - right, size[1] - bottom],
            "transparent_pixels": histogram[0],
            "partial_alpha_pixels": sum(histogram[1:255]),
            "low_alpha_pixels_removed": removed,
        }
    return frames, stats


def read_timeline(rows, frames):
    if not isinstance(rows, list) or not rows:
        raise ValueError("timeline must be a nonempty list")
    timeline = []
    for row in rows:
        name, duration = row["pose"], row["ms"]
        if name not in frames or type(duration) is not int or duration < 1:
            raise ValueError(f"Invalid exposure {row!r}")
        timeline.append(Exposure(name, duration, frames[name]))
    return timeline


def same_image(left, right):
    return ImageChops.difference(left, right).getbbox(alpha_only=False) is None


def coalesce(rows):
    output = []
    for row in rows:
        if output and same_image(output[-1].image, row.image):
            output[-1].duration += row.duration
        else:
            output.append(Exposure(row.pose, row.duration, row.image))
    return output


def gif_quantize(frames, threshold):
    # Build one palette from visible colors across the whole sequence.
    samples = bytearray()
    for frame in frames.values():
        tile = frame.crop(frame.getchannel("A").getbbox())
        tile.thumbnail((80, 80), Image.Resampling.NEAREST)
        for r, g, b, a in tile.getdata():
            if a >= threshold:
                samples.extend((r, g, b))
    if not samples:
        raise ValueError("GIF palette has no visible samples at this alpha threshold")
    training = Image.frombytes("RGB", (len(samples) // 3, 1), bytes(samples))
    palette = training.quantize(colors=255).getpalette()[:765]
    palette.extend(palette[:3])  # Index 255 is reserved for clear pixels.
    palette_image = Image.new("P", (1, 1))
    palette_image.putpalette(palette)

    quantized = {}
    for name, frame in frames.items():
        mask = frame.getchannel("A").point([255] * threshold + [0] * (256 - threshold))
        if mask.getextrema()[0] == 255:
            raise ValueError(f"{name}: GIF alpha threshold removes the entire subject")
        image = frame.convert("RGB").quantize(palette=palette_image, dither=Image.Dither.NONE)
        image = image.point(list(range(255)) + [0])
        image.putpalette(palette)
        image.paste(255, mask=mask)
        image.info["transparency"] = 255
        quantized[name] = image
    return quantized


def read_back(path, expected, *, loop):
    with Image.open(path) as image:
        first = int(bool(image.info.get("default_image")))
        frames = image.n_frames - first
        if frames != len(expected):
            raise ValueError(f"{path.name}: decoded {frames} frames, expected {len(expected)}")
        loop_value = image.info.get("loop")
        if loop_value != loop:
            raise ValueError(f"{path.name}: unexpected loop flag {loop_value!r}")
        actual = []
        for index, row in enumerate(expected):
            image.seek(index + first)
            duration = image.info.get("duration")
            if duration != row.duration:
                raise ValueError(f"{path.name}: exposure {index + 1} decoded as {duration} ms, expected {row.duration}")
            if not same_image(canonical(image.convert("RGBA")), canonical(row.image.convert("RGBA"))):
                raise ValueError(f"{path.name}: decoded colors or alpha changed at exposure {index + 1}")
            actual.append(int(duration))
        return {"frames": len(actual), "durations_ms": actual, "cycle_ms": sum(actual), "loop_field": loop_value}


def save_apng(path, timeline, looping):
    rows = coalesce(timeline)
    if any(row.duration > 65535 for row in rows):
        raise ValueError("APNG exposures must be at most 65535 ms after identical drawings are merged")
    loop = 0 if looping else 1
    # Pillow writes a static PNG for a lone image unless a default poster is supplied.
    single = len(rows) == 1
    animated_rows = rows if single else rows[1:]
    rows[0].image.save(
        path, save_all=True, default_image=single,
        append_images=[row.image for row in animated_rows],
        duration=[row.duration for row in rows], loop=loop, disposal=0, blend=0,
    )
    return read_back(path, rows, loop=loop)


def save_gif(path, timeline, frames, looping, threshold):
    palette = gif_quantize(frames, threshold)
    rgba_rows = coalesce([
        Exposure(row.pose, row.duration, canonical(palette[row.pose].copy().convert("RGBA")))
        for row in timeline
    ])
    cursor = 0
    for row in rgba_rows:
        start = (cursor + 5) // 10
        cursor += row.duration
        row.duration = 10 * ((cursor + 5) // 10 - start)
        if not 20 <= row.duration <= 655350:
            raise ValueError("GIF exposures must occupy 20–655350 ms after 10 ms rounding. Use APNG for shorter holds")
    options = {"loop": 0} if looping else {}
    palette[rgba_rows[0].pose].save(
        path, save_all=True, append_images=[palette[row.pose] for row in rgba_rows[1:]],
        duration=[row.duration for row in rgba_rows], disposal=2,
        transparency=255, background=255, optimize=False, **options,
    )
    return read_back(path, rgba_rows, loop=options.get("loop"))


def analyze_transitions(rows, looping):
    pairs = list(zip(rows, rows[1:]))
    if looping:
        pairs.append((rows[-1], rows[0]))
    masks = {
        row.pose: row.image.getchannel("A").point([0] * 128 + [255] * 128)
        for row in rows
    }
    diagnostics = []
    for first, second in pairs:
        previous, current = masks[first.pose], masks[second.pose]
        union = ImageChops.lighter(previous, current).histogram()[255]
        shared = ImageChops.darker(previous, current).histogram()[255]
        diagnostics.append({
            "from": first.pose, "to": second.pose,
            "silhouette_iou": round(shared / union, 4) if union else None,
        })
    return diagnostics


def build(manifest, destination, formats, gif_alpha):
    data = json.loads(manifest.read_text(encoding="utf-8-sig"))
    pose_specs = data["poses"]
    if not isinstance(pose_specs, dict) or not pose_specs:
        raise ValueError("poses must be a nonempty map keyed by drawing ID")
    if any(not re.fullmatch(r"[a-z0-9][a-z0-9_-]{0,47}", name) for name in pose_specs):
        raise ValueError("Drawing IDs use 1–48 lowercase ASCII letters, digits, hyphens or underscores")
    playback = data.get("playback", "loop")
    if playback not in ("loop", "once"):
        raise ValueError("playback must be loop or once")
    resample = {"nearest": Image.Resampling.NEAREST, "lanczos": Image.Resampling.LANCZOS}[
        data.get("resample", "lanczos")
    ]
    items = {
        name: read_pose(name, spec, manifest.parent, resample) for name, spec in pose_specs.items()
    }
    frames, stats = register(items, data["canvas"])
    rows = read_timeline(data["timeline"], frames)
    looping = playback == "loop"
    frequencies = Counter(row.pose for row in rows)
    report = {
        "canvas": data["canvas"],
        "playback": playback,
        "exposures": data["timeline"],
        "unique_rgba_drawings_in_timeline": len({hashlib.sha256(row.image.tobytes()).digest() for row in rows}),
        "cycle_ms": sum(row.duration for row in rows),
        "poses": stats,
        "unused_drawings": [name for name in frames if name not in frequencies],
        "transitions": analyze_transitions(rows, looping),
        "exports": {},
    }
    if destination.exists():
        raise FileExistsError(f"Output folder already exists: {destination}")
    destination.parent.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory(prefix=".animation-", dir=destination.parent) as staging:
        stage = Path(staging) / "render"
        frame_dir = stage / "frames"
        frame_dir.mkdir(parents=True)
        for name, frame in frames.items():
            path = frame_dir / f"pose-{name}.png"
            frame.save(path)
            with Image.open(path) as decoded:
                if decoded.mode != "RGBA" or decoded.size != frame.size or not same_image(decoded, frame):
                    raise ValueError(f"{path.name}: PNG round-trip failed")
        if "apng" in formats:
            report["exports"]["apng"] = save_apng(stage / "animation.png", rows, looping)
        if "gif" in formats:
            used = {name: frame for name, frame in frames.items() if name in frequencies}
            report["exports"]["gif"] = save_gif(stage / "animation.gif", rows, used, looping, gif_alpha)
            report["exports"]["gif"]["alpha_threshold"] = gif_alpha
        (stage / "qa.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
        stage.rename(destination)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("manifest", type=Path, help="JSON exposure sheet and registration")
    parser.add_argument("destination", type=Path, help="new output folder")
    parser.add_argument("--formats", nargs="+", choices=["gif", "apng"], default=["gif", "apng"])
    parser.add_argument("--gif-alpha", type=int, default=128, help="GIF alpha cutoff (1–255, default 128)")
    args = parser.parse_args()
    if not 1 <= args.gif_alpha <= 255:
        parser.error("--gif-alpha must be between 1 and 255")
    try:
        build(args.manifest.resolve(), args.destination.resolve(), args.formats, args.gif_alpha)
    except (OSError, ValueError, OverflowError, KeyError, TypeError) as error:
        print(f"Animation export failed: {error}", file=sys.stderr)
        return 1
    print(args.destination.resolve())
    return 0


if __name__ == "__main__":
    sys.exit(main())
