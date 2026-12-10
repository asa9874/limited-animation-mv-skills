"""Render original photography A/B studies with Blender 4.5 LTS in background mode."""

import argparse
import sys
from pathlib import Path

import bpy

ROOT = Path(__file__).resolve().parent
sys.path.insert(0, str(ROOT))

from exteriors import backlit_hill, dappled_courtyard, mist_parallax
from interiors import rainy_bokeh, window_shafts
from rig import load_cels, reset
from theatre import landing_cue

STUDIES = {
    "window-shafts": (window_shafts, 1.35),
    "dappled-courtyard": (dappled_courtyard, 1.87),
    "backlit-hill": (backlit_hill, 2.42),
    "rainy-bokeh": (rainy_bokeh, 2.42),
    "mist-parallax": (mist_parallax, 2.38),
    "landing-cue": (landing_cue, 2.68),
}
FPS = 20
FRAMES = 72


def output_png(scene, path):
    scene.render.filepath = str(path)
    bpy.ops.render.render(write_still=True)


def render(args, name):
    shot, comparison = STUDIES[name]
    path = args.out.resolve() / name
    path.mkdir(parents=True, exist_ok=False)
    scene = reset(args.engine, args.width, args.width * 9 // 16, args.samples, args.threads)
    scene.view_settings.view_transform = args.view
    draw = shot(scene, load_cels(ROOT.parent / "camera-direction" / "cels"))
    scene.frame_set(1 + round(comparison * FPS))
    draw(comparison, False)
    output_png(scene, path / "before.png")
    draw(comparison, True)
    output_png(scene, path / "after.png")
    if args.passes:
        scene.render.use_compositing = False
        scene.render.image_settings.file_format = "OPEN_EXR_MULTILAYER"
        scene.render.image_settings.color_depth = "16"
        scene.render.filepath = str(path / "linear-passes.exr")
        bpy.ops.render.render(write_still=True)
        scene.render.image_settings.file_format = "PNG"
        scene.render.image_settings.color_mode = "RGB"
        scene.render.image_settings.color_depth = "8"
        scene.render.use_compositing = True
    if args.still_only:
        return

    # The lossless still comparison and GIF use identical staging. A preview
    # can sample a coarser cadence while using the same shot clock.
    frames = path / "frames"
    frames.mkdir()
    scene.render.resolution_x = args.preview_width
    scene.render.resolution_y = args.preview_width * 9 // 16
    for tick in range(0, FRAMES, args.step):
        scene.frame_set(tick + 1)
        draw(tick / FPS, True)
        output_png(scene, frames / f"{tick // args.step:04d}.png")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--shot", action="append", choices=STUDIES)
    parser.add_argument("--engine", choices=("eevee", "cycles-cpu"), default="eevee")
    parser.add_argument("--view", choices=("Standard", "AgX"), default="Standard")
    parser.add_argument("--width", type=int, default=768)
    parser.add_argument("--preview-width", type=int, default=480)
    parser.add_argument("--samples", type=int, default=32)
    parser.add_argument("--threads", type=int, default=6)
    parser.add_argument("--step", type=int, choices=(1, 2, 3, 4), default=2)
    parser.add_argument("--still-only", action="store_true")
    parser.add_argument("--passes", action="store_true", help="Export one optional scene-linear multilayer EXR per shot.")
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if any(w < 160 or w % 16 for w in (args.width, args.preview_width)):
        parser.error("Widths must be multiples of 16 and at least 160.")
    if args.samples < 1 or args.threads < 1:
        parser.error("--samples and --threads must be positive.")
    for name in dict.fromkeys(args.shot or STUDIES):
        render(args, name)


if __name__ == "__main__":
    main()
