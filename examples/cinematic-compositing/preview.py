"""Encode Blender study frames as compact, display-ready GIFs using FFmpeg."""

import argparse
import subprocess
from pathlib import Path


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--render", type=Path, required=True)
    parser.add_argument("--fps", type=float, default=10)
    parser.add_argument("--shot", action="append")
    args = parser.parse_args()
    if args.fps <= 0:
        parser.error("--fps must be positive.")
    paths = [args.render / name for name in args.shot] if args.shot else sorted(
        file.parent.parent for file in args.render.glob("*/frames/0000.png")
    )
    if not paths:
        parser.error("No rendered shots with animation frames found.")
    filters = (
        "scale=480:270:flags=lanczos,split[a][b];[b]palettegen=max_colors=224[p];"
        "[a][p]paletteuse=dither=bayer:bayer_scale=4:diff_mode=rectangle"
    )
    for shot in paths:
        subprocess.run([
            "ffmpeg", "-v", "error", "-n", "-framerate", str(args.fps), "-i",
            str(shot / "frames" / "%04d.png"), "-filter_complex_threads", "2",
            "-filter_complex", filters, "-loop", "0", str(shot / "animation.gif"),
        ], check=True)


if __name__ == "__main__":
    main()
