"""Generate a CSS `linear()` easing that reproduces an Apple-style spring (SwiftUI duration/bounce model).

Usage: python spring.py [--duration 0.5] [--bounce 0.0] [--points 40]
  duration = perceptual duration in seconds (SwiftUI `.spring(duration:bounce:)`, default .smooth = 0.5 / 0)
  bounce   = 0 (no overshoot, "smooth") .. 0.15 ("snappy") .. 0.3 ("bouncy")
Prints the CSS custom properties: the easing curve and the time (ms) the spring needs to settle.
"""
import argparse, math

def spring(t, duration, bounce):
    omega = 2 * math.pi / duration          # stiffness from perceptual duration
    zeta = 1 - bounce                        # bounce 0 -> critically damped
    if zeta >= 1:
        return 1 - math.exp(-omega * t) * (1 + omega * t)
    wd = omega * math.sqrt(1 - zeta * zeta)
    return 1 - math.exp(-zeta * omega * t) * (math.cos(wd * t) + (zeta * omega / wd) * math.sin(wd * t))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--duration", type=float, default=0.5)
    ap.add_argument("--bounce", type=float, default=0.0)
    ap.add_argument("--points", type=int, default=40)
    ap.add_argument("--name", default="spring")
    a = ap.parse_args()
    # settle time: last moment the curve is more than 0.1% away from 1
    t, step, settle = 0.0, 0.001, 0.0
    while t < 10 * a.duration:
        if abs(1 - spring(t, a.duration, a.bounce)) > 0.001:
            settle = t
        t += step
    settle = max(settle, a.duration)
    pts = [spring(settle * i / (a.points - 1), a.duration, a.bounce) for i in range(a.points)]
    pts[0], pts[-1] = 0.0, 1.0
    curve = ", ".join(f"{p:.4f}".rstrip("0").rstrip(".") if p not in (0, 1) else str(int(p)) for p in pts)
    print(f"--ease-{a.name}: linear({curve});")
    print(f"--dur-{a.name}: {round(settle * 1000)}ms;")

if __name__ == "__main__":
    main()
