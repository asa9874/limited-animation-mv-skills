# Motion playbook

## Eight techniques

| Technique | What the viewer perceives | How to direct it | Typical repair |
|---|---|---|---|
| Overshoot | A gesture reaches past its rest position and catches itself | Put the first peak just beyond the target on the principal channel. Let the response decay into a steady pose. | Reduce the first peak or shorten the return when a nod looks like a repeated gesture. |
| Squash and stretch | Soft volume yields to contact or extends with speed | Use visible load or impact. Pin the supporting point. A narrow 2D uniform approximation uses `sx × sy ≈ 1`. Deform soft regions locally and pin the face, hands, and rigid costume details. | Recover the face shape early. Increase compression only where contact warrants it. |
| Bounce | Weight leaves or returns to support | Plan the impulse, apex, descent and contact. Model the flight as a parabola when useful. Settle into a planted drawing after contact. | Move the ground contact earlier when a tucked pose hangs in the air. Add a reach drawing if the contact silhouette jumps too far. |
| Elastic easing | A designed flexible recoil | Assign it to a ribbon, outline, sticker or light secondary part. Treat the resulting shape as an authored timing curve. | Keep the face pinned and use fewer oscillations. |
| Spring animation | An inertial return with continuous motion | Define rest position, initial displacement and velocity, natural frequency and damping. Solve from absolute time. Transfer velocity into a moving target when continuity matters. | Reduce kick, increase damping, or use a highly damped response for a channel that needs steady settling. |
| Pop animation | A sudden graphic or pose accent | Make the art swap on a cue and let one small echo, silhouette, flash of shape, or sound sell it. Use a readable hold afterward. | Keep the clean contact and vary the supporting visual or sound emphasis. |
| Anticipation | A brief preparatory move that predicts direction or intent | Load the supporting leg before takeoff, or give a cheek gesture a subtle counter-tilt. Start on a pickup only when it helps. | Reduce the anticipation on a quick reaction or use a directional cue. |
| Follow-through | A soft part continues as the body settles | Keep the root attached. Delay the tips, bow or hem. Decay their motion on a separate channel. | Soften a hard start with a short ramp, protect the face, and check for stretching where the moving part meets the base. |

## Select anchors and channels

| Case | Stable anchor | Motion channel |
|---|---|---|
| Blink or tiny mouth swap | Midpoint of the eyes, nose bridge, or approved reference canvas | Eyelids or mouth replacement |
| Gesture with shoes planted | The sole carrying weight and intended ground line | Torso load, head, sleeve or hand |
| Alternating support | The scene coordinates of the old and new contact points | Pelvis path and foot transfer |
| Jump to landing | A world-space baseline for both launch and landing | Vertical flight, contact compression and small tip lag |
| Graphic wipe | Common focus after reveal and the front mask's crossing point | Mask trajectory, then minor incoming settle |
| Position cut on rhythm | Viewer focal point before and after the cut | Framing or spatial accent, followed by a hold |

Measure landmarks at the target display size. A single sole pivot pins one contact. When both feet are planted, pin both shoes in a mesh or hold the legs as a separate layer and put the compression in the torso. When using a deforming mesh, keep control points near the face and joints stable unless the shot calls for their motion. Feather deformation toward the tips of the hair, skirt or ribbon. Mask overlap at the layer join or choose an additional drawing if a new area is revealed. Compare the silhouette and contacts before and after warping.

## Starting ranges for a quick 60 fps accent

Use these as audition ranges. Adapt them to the rhythm and screen scale.

| Stage | Example interval | Character direction |
|---|---:|---|
| Anticipation | 3–8 display frames | Tiny tilt, bend, or load into an existing support. |
| Draw change | A chosen frame | At the contact, sound cue, expressive accent, or moment of coverage. |
| First response | 3–8 frames | A readable overshoot or small recoil along one motion channel. |
| Settle | Approximately 10–22 frames | Decay the strongest secondary accent and hold the read. |
| Airborne drawing | Often 18–30 frames for a compact hop | Use a full apex and descent, then land in a different drawing. |

For a flat cel, begin with 2–5% deformation on a full-body accent and audition the widest contact separately. Use a stronger response on a selected load or landing if the art tolerates it. A low-amplitude 3–6 display frame delay can give the tip response a readable phase difference at 60 fps. Measure the rendered result. Interleave occasional accented and quiet swaps so face acting has room.

## Curve and timeline choices

For scalar spring displacement from rest, use `x″ + 2ζωx′ + ω²x = 0`, where `ω = 2πf` and `ζ` is damping ratio. `f` is the undamped natural frequency in Hz and `x′` uses units per second. Ratios below 1 allow an oscillatory response, 1 is critical damping, and above 1 is overdamped. The movement still depends on initial velocity and displacement. The first visible peak and the last visible settle matter more to the viewer than the theoretical infinite tail.

```sh
python scripts/spring_curve.py --fps 60 --duration 0.45 --frequency 4.1 --damping 0.62 --displacement -0.046 --velocity 0.51
```

The example samples scale offset. Apply `scale_y = 1 + x` and `scale_x = 1 / scale_y` around a pinned contact for an approximate 2D area hold. For position, interpret `x` directly in scene units. Choose multiple, independently timed channels only when each has a clear role. Simple authored easing suits a fixed cut with a clear peak, and a damped spring suits motion with momentum or recoverable rebound.

For a small ballistic hop with duration `T` and height `H`, use `lift = 4H p(1-p)` for `p = t/T` over the flight. Cast shadows or available floor marks can make the lift readable. An offset in the art's natural crouch height can change the screen-space arc of the head. Compare that head path explicitly at takeoff and landing.

## Three treatment families

| Treatment | Primary device | Quiet areas |
|---|---|---|
| Grounded spring | Supported anticipation and damped settle with a soft, delayed part | Fixed frame, limited supporting marks, light or silent sound |
| Graphic reveal | Shape crosses in the same direction as the editorial handoff. Swap inside the coverage window. | Retain a clean hold after the wipe. Use direct contact cuts for essential jumps and landings. |
| Beat pop | Direct pose swaps on the beat or lyric, with a chosen peak accent | Keep intermediate gestures small and let the final or strongest pose register. |

## Evaluation order

1. Review on mute at normal speed. Name the pose and its active gesture. Check that both feet or the intended support read correctly.
2. Find the corresponding onset with sound on. Use the beat, impact, or reveal as appropriate. A short audio lead can suit an approaching graphic. Confirm the offset in frames.
3. Scrub at least two frames before and after the swap. Verify that the foreground mask covers the whole changing area at the swap. Check contact and edge clearance at extremes.
4. Compare the eyes, hands, and shoes at reduced size across the holds. Check foreground marks over the face and hand silhouettes.
5. Check the output cadence and track timing. Keep the existing grade and look consistent unless the new treatment intentionally chooses a different art palette.
