---
name: limited-animation
description: Direct and produce expressive 2D limited animation from image-generated or supplied art. Use for transparent character loops, anime and Vocaloid MV character cels, pose-to-pose acting, held drawings, selective swaps, and cutout motion. Deliver registered PNGs and timed GIF or APNG previews, with visual and technical checks.
---

# Limited Animation

Act as the animator. Use the fewest drawings that clearly convey the requested action or performance. Choose pose, spacing, exposure, and moving layers from the brief. The examples show decisions for specific shots.

## Direct the performance

- Identify what the viewer should read immediately, the framing, the target display size, and whether the action returns to its starting phase. Use supplied music or beat marks when the action needs to sync. Mark drawing changes independently of playback rate.
- Pick the decisive silhouettes first. Give each drawing a role such as contact, anticipation, release, reversal, or settle. Sketch the path of the pelvis, head, and lead extremity. Locate the support foot or stable pivot and record any intended travel. Plan the last-to-first transition as an ordinary neighboring pair.
- Decide which element leads, which follows, and which holds. For a bounce, put compression at contact and let hair or fabric lag only where it clarifies the motion. For an expression shot, hold the body and concentrate changes in the gaze, eyelids, or mouth. Use unequal holds when they clarify accents or weight. See [motion direction](references/motion.md) for staging, movement families, and timing.

## Get drawings that cut together

- Use the supplied master or establish one strong reference. Record visible identity anchors, including asymmetry, proportions, palette, line or material, and distinguishing accessories. Write what may move or deform separately. Reuse the approved master and a short invariant block.
- Choose how to make each drawing. A single generated pose plate helps when all poses fit at the required quality. Use clean gutters and isolated subjects. For larger or highly occluded poses, generate individually using the master and a pose guide. For a blink or small accent, reuse the approved body and edit the moving region. Combine layer holds and redrawn poses when the action calls for both. See [image direction](references/image-direction.md) for prompts, isolation, and recovery.
- Use the host's built-in image generator when available. A local generator or supplied drawings can feed the same workflow. Use true transparent RGBA for character-only assets. Verify the alpha channel and edge pixels before timing the set.

## Register, time, and validate

1. Place drawings on a shared canvas using scene coordinates and a meaningful anchor. Use a common scale and correct measured generator drift only when landmarks support the correction. Protect authored travel, lift, and squash. A planted sole can be a useful reference. Bounding-box centering and per-frame fit usually introduce jitter.
2. Assemble an exposure list with drawing IDs and milliseconds. Build a stepped preview early. Compare thumbnail silhouettes, inspect identity and edges at full size on light and dark mattes, and watch several cycles at intended speed. Check limb order, facial drift, support-foot slip, intended trajectory, and the seam. Fix the weak drawing, anchor, or exposure before adding art. See [motion direction](references/motion.md#review-and-correct).
3. Export transparent PNG drawings and a playable loop or one-shot. Use `scripts/animate.py` for local registration, timing, PNG, GIF and APNG exports, and decoding checks. GIF is a palette preview with binary alpha. APNG carries the RGBA edges. See [manifest and tools](references/tools.md). Inspect the encoded result and report any visual issues that remain.

Consult [research notes](references/research.md) when matching a production approach or checking a format choice.

When working with `camera-direction`, hand over cel IDs, exposure timings, source-space landmarks, and safe art margins. Use a shared timeline so the camera can frame the action while preserving the chosen exposure.

When working with `multiplane-animation`, deliver registered RGBA cels, separated moving parts where needed, and the support point or authored lift for each drawing. The spatial pass places those assets on the set and resolves occlusion and contact shadows.

When working with `animation-vfx-direction`, share replacement smear cels, silhouette and pivot guides, and the frames of contact or release. Keep overlay ink, trails, or composited lighting on separately controlled effects passes.

When working with `typography-direction`, share the registered cel alpha and protected face and gesture regions so letters can pass behind the acting without obscuring essential information.

When working with `cinematic-compositing`, supply the approved color and alpha, registered contacts, and line or fill passes if available. Identify expression and ink details that must survive the lighting.
