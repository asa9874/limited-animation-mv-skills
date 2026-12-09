"""Sample a damped spring at a fixed frame rate and print its offsets as JSON."""

import argparse
import json
from math import cos, exp, floor, isfinite, pi, sin, sqrt


def spring_displacement(seconds, displacement, velocity, frequency, damping):
    natural = 2*pi*frequency
    decay = natural*damping
    if abs(damping-1) < 1e-7:
        return exp(-natural*seconds)*(displacement + (velocity+natural*displacement)*seconds)
    if damping < 1:
        rate = natural*sqrt(1-damping*damping)
        return exp(-decay*seconds)*(
            displacement*cos(rate*seconds) + (velocity+decay*displacement)/rate*sin(rate*seconds)
        )
    root = sqrt(damping*damping-1)
    slow = -natural/(damping+root)
    fast = -natural*(damping+root)
    slow_weight = (velocity-fast*displacement)/(slow-fast)
    return slow_weight*exp(slow*seconds) + (displacement-slow_weight)*exp(fast*seconds)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--fps", type=int, default=60)
    parser.add_argument("--duration", type=float, default=.45, help="duration in seconds")
    parser.add_argument("--frequency", type=float, default=4.1, help="undamped frequency in hertz")
    parser.add_argument("--damping", type=float, default=.62, help="damping ratio")
    parser.add_argument("--displacement", type=float, default=-.046, help="initial offset from the target")
    parser.add_argument("--velocity", type=float, default=.51, help="initial velocity per second")
    args = parser.parse_args()
    if args.fps < 1 or not all(isfinite(value) for value in (
        args.duration,args.frequency,args.damping,args.displacement,args.velocity,
    )) or args.duration < 0 or args.frequency <= 0 or args.damping < 0:
        parser.error("Use positive fps and frequency, nonnegative duration and damping, and finite values.")
    frame_span = args.duration*args.fps
    if frame_span >= 100_000-1e-9:
        parser.error("Sample at most 100,000 frames per call.")
    count = floor(frame_span + 1e-9) + 1
    values = [
        spring_displacement(i/args.fps,args.displacement,args.velocity,args.frequency,args.damping)
        for i in range(count)
    ]
    print(json.dumps({"fps":args.fps,"first_frame":0,"offsets":values},allow_nan=False,indent=2))


if __name__ == "__main__":
    main()
