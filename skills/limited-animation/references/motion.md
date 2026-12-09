# Motion direction

## Choose the drawings

Block the action as silhouettes with a head, rib cage, hips, and contact points. Draw one expressive key for each distinct change in intent, support, or direction. A breakdown earns its place by defining the path, overlap, limb order, or volume change between keys. In a loop the seam needs the same attention as every interior transition.

| Action | Useful drawings or layers | Where to look in playback |
|---|---|---|
| Dance or side step | Side accents with opposing shoulder and hip angles, a loaded passing pose, a release or recoiling passing pose | The body moves onto the support foot. The free foot clears or taps predictably. Arms and expression carry the beat at thumbnail size. |
| Jump or landing | Compression, takeoff, apex, landing. Reuse the hold at the apex if it reads. | Vertical travel remains visible. Landing compresses the body before recovery. |
| Turn or reach | Starting silhouette, a breakdown that explains occlusion, an arrival drawing with follow-through | The near and far limbs retain their anatomical identities. The reach follows an arc. |
| Held portrait or singing | Static base with separately registered lid, pupil, mouth, or hair drawings | Eyes and mouth carry intent. Unrelated line work stays stable. Put the mouth change on the relevant phoneme or accent. |
| Wingbeat, tail, cloth | Pivot or hold the core. Block a broad extreme, a reversal, and only the breakdowns the arc needs. | Energy moves outward along the appendage. Asymmetry can add life when it belongs to the action. |
| Stop-motion or crafted surface | Body and support fixed during small gestures. Redraw changing folds or wing angles. | Texture remains stable at playback size. Stepped timing suits the material. |

An exposure sheet associates each visible moment with a drawing or layer state. Play a decisive pose on a beat or onset. Shorten a breakdown to sharpen an accent, or extend a readable hold to give the viewer time to register it. On a 24 fps timeline an exposure on twos uses two display frames per drawing. A clip may use any mix of exposure lengths supported by the delivery format.

For music, use absolute beat or vocal onsets from the user's audio or supplied cue sheet. For constant tempo, a quarter note lasts `60000 / BPM` milliseconds. Calculate changes from absolute timestamps, then derive successive differences. This keeps rounding from accumulating. Keep typographic, camera, or background moves available to the downstream MV compositor. A character plate can stay isolated throughout.

## Registration by intent

| Shot | Use as the reference | Preserve |
|---|---|---|
| Fixed-foot gesture | A marked contact point and a stable floor | Hip and head arcs |
| Alternating support | Different sole landmarks measured against the same floor and scene coordinate system | The change in support and lateral travel |
| In-place flight or flutter | Thorax, shoulder joint, or stable facial landmarks | A deliberate hover accent and wing volume |
| Layer replacement | Original canvas or unchanged facial or garment landmarks | Known occlusions and seam cover |
| Jump or traversing action | Common world origin with measured authored offsets | Floor clearance, travel and landing |

Place a consistent foot point in scene space on two frames that share a contact. For a support transfer, use a virtual anchor between expected contacts or retain existing world placement. Check the character against an onion skin at low opacity. Measure like-for-like landmarks such as eye distance or unchanged garment width before applying a uniform scale correction. A shorter silhouette can be the point of the drawing.

## Review and correct

1. **Silhouette and staging.** Compare poses at the smallest usable display size. Identify the major action on each exposure and where the weight sits. Make adjacent silhouettes differ where the motion calls for it.
2. **Identity and anatomy.** Blink between neighboring drawings at full size. Check eyes, fingers, feet, accessories, line weight, material or palette, and the order of overlapping limbs. Treat intended swaps and deformation as acting choices.
3. **Matte and registration.** Check dark and light backgrounds, outside edges, holes between limbs, and planted-foot or pivot position. Inspect source cells separately if a seam or crop may hide clipped content.
4. **Playback and seam.** Watch several cycles at speed and slow down around any hitch. Compare the final-to-first pair with its neighbors. Use measured timing, scene-space displacement, and silhouette overlap as clues. A small silhouette change can be correct for an eye blink, and a large change can be the desired accent.

| Symptom | Targeted repair |
|---|---|
| Silhouette reads as a slideshow | Move the support and pelvis, clarify the line of action, or replace a key with a clearer extreme. |
| Feet skate despite matching canvas sizes | Recheck the sole point and when the load transfers. Keep a single scale unless there is measured drift. |
| Seam pauses or snaps | Remove an extra identical closing exposure or add a short return breakdown when the trajectory needs it. |
| Face or fabric flickers | Lock the held region to an approved drawing, constrain an edit, or regenerate the offending neighboring pose with the master and pose guide. |
| Fast action feels soft | Reduce exposure on the pass or use a designed smear or one strong silhouette at the accent. |
| Transparent pixels trail in a preview | Compare decoded APNG/GIF to the input frames and inspect the disposal/blend settings. |
