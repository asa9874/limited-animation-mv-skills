# Pose-transition techniques

Each technique works with a set of held poses or transparent cels. Use the supplied drawing order and project cues when available. For a comparison, keep the drawings and pose-change times consistent wherever the technique permits. Record any timing changes that matter to the result.

## Soft Spring

**Setup.** Register the supported foot or a stable landmark and mark the anticipation, contact, and settle. For two planted feet, use separate constraints or keep both feet in the held layer.

**Execute.** Load briefly into the main action. On the incoming drawing, compress the torso or another soft region around its support, then use a damped spring with a small visible overshoot. Delay a separate sleeve, bow, or hair-tip response when the artwork supports it. Sample an offset curve with `scripts/spring_curve.py`.

**Check.** The leading action arrives first. The foot stays on the floor, and the remaining motion dies away into a clean hold. Use small whole-cel changes when separate parts are unavailable.

## Ribbon Reveal

**Setup.** Identify the silhouette change and choose a foreground ribbon or swash wide enough to occlude the changing area. Give the ribbon a clear path across the image.

**Execute.** Animate the leading edge in while the outgoing pose is held. Swap the drawings under the opaque part of the ribbon. Keep the incoming pose aligned to the focal point as the trailing edge leaves. Use the reveal, mask crossing, or impact as the frame for the accompanying sound.

**Check.** Scrub both silhouette bounds at the swap. Decoration drawn into the matte must preserve coverage. Keep any important landing or expression on screen long enough to read.

## Beat Pop

**Setup.** Choose a beat, vocal onset, or authored timestamp, and rank a few accents by importance. Mark the outgoing and incoming drawings on the timeline.

**Execute.** Cut to the new pose on the chosen cue. Give the cut one leading accent, such as a spark, silhouette echo, or short graphic scale change. Vary the strength and hold length through the phrase. Put the largest accent where the sequence peaks.

**Check.** The new pose reads at normal speed and at a reduced size. Check sound alignment against the visible event. Label demonstration timings when the source song is unavailable.

## Directional Smear

**Setup.** Choose the direction and span of the fast action. Mark the last clear outgoing drawing and the first clear incoming drawing.

**Execute.** Draw a stretched transition shape or use the cel alpha to build tinted, tapered echoes. Place the trail behind the leading silhouette and fade it along the path. Preserve a few strong movement contours. Keep the effect to a short window around the change.

**Check.** The sequence reads as one fast action and the incoming face and hands resolve promptly. Inspect both sides of the edit for trails that reverse direction, persist into the hold, or form a distracting second character.

## Panel Relay

**Setup.** Give each pose a composed panel with explicit crop, border, and gutter. Define how the reading direction follows the action.

**Execute.** Move the panels as separate groups. Keep the outgoing and incoming drawings visible together briefly when that aids the handoff. Finish on one dominant panel with a stable image and sufficient rest.

**Check.** The eye knows which panel to follow. Inspect the final cropped panel, edge content, and gutter at both extremes. Hide unintended neighboring slivers during isolated holds.

## 2.5D Multiplane

**Setup.** Define foreground, character and contact, and background depths. Give each layer enough overscan for the intended camera move. Place the character, floor contact, and contact shadow in common scene coordinates.

**Execute.** Animate one camera move with depth-dependent position and scale. Keep relative motion stronger in the foreground. Use camera holds on readable gestures and wider staging for poses with large silhouettes. Project contact and shadow coherently with the character.

**Check.** The scene reads in layers without exposing unintended borders. Check the face and hand against nearby foreground objects. Inspect foot contact during the camera move and after each cut.

Use this treatment for the pose and its reveal. When a shot needs reconstructed hidden surfaces, spatial cards, or world-space occlusion and light receivers, use `multiplane-animation` for scene construction and share the pose, coverage, and light cues.

## Lighting Cue

**Setup.** Choose two or more purposeful lighting states and a light direction. Make separate controls for the background, the character's fill and rim, and the floor pool or cast shadow.

**Execute.** Regrade or relight the source cel within its alpha. Use the brightness and direction of the light to introduce, hand off, or emphasize the pose. Let the floor pool, rim, and shadow respond to the same source. Preserve enough detail to read the intended expression or silhouette in each state.

**Check.** A light cue has a visible destination. The character and surrounding light share the same scene, with a meaningful shadow direction and legible facial details. Scrub the lighting transitions for unintended flashes.

## Typography

**Setup.** Identify words, lyric syllables, or short authored cues that belong in the image. Map the important onsets or phrase boundaries. Set the text's reading order, scale, and safe space around the face and hands.

**Execute.** Key type independently from the character. Use type placement and depth to establish a visual route. Bring one relevant word, glyph group, or outline forward on its cue. Give the readable line a hold. Use supplied lyrics where available and identify authored preview captions when demonstrating without a song.

**Check.** The viewer can read the text during the allotted hold at playback size. Scrub both depth layers to ensure text maintains its intended relationship to the character.

## Motif Morph

**Setup.** Choose a recurring shape from the character, theme, or prop, with a silhouette that remains readable at small size. Plan what that shape becomes at each meaningful beat.

**Execute.** Morph the graphic in its own layer. Match start points, winding, and point order for interpolated outlines, or use designed in-betweens when contours differ sharply. Time the intermediate and final shapes to the gesture. Return to a recognizable form to close a visual phrase.

**Check.** Each major state is recognizable and the connecting shapes stay coherent. The motif supports the gesture without occupying the character's reading space.

## Technique combinations

Start from a primary technique and assign a different purpose to each added one. Score all the reactions on the same timeline. Check that changing one pass leaves the other passes in their intended scene positions. Keep the primary action readable in a blocking pass and after compositing.

### 2.5D Multiplane + Lighting Cue

Use the camera to establish the space and the lighting to reveal the character. Establish camera depths and floor contact first. Attach the character's lighting state, beam or floor pool, and cast or contact shadow to their respective scene layers. Hold the light while the camera does the main reveal, then use a lighting cue on a chosen pose or landing. Inspect the pool and cast shadow while the camera moves to verify that the lighting remains coherent with the floor.

In a combination example, document the roles, shared timing, and the checks that make the techniques work together. Put the preview in the combination gallery.
