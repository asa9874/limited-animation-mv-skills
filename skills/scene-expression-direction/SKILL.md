---
name: scene-expression-direction
description: Direct scene composition and changes in visual language for Japanese Vocaloid, cover-song and illustrated 2D animated music videos. Use when choosing or combining hero illustrations, cutouts, chibi, manga panels, kinetic posters, character graphics, abstract scenes, collage, drawn frames, lyric-led inserts, mixed media, or multiplane worlds.
---

# Scene Expression Direction

Choose how the audience experiences this musical phrase. The scene can hold a face, pass attention between manga panels, let a lyric become the image, or reveal an illustrated world. Pick the approach that makes the phrase and the performance clearer with the art and time available.

## Choose the visual grammar

1. Listen to the section or use the available cue track. Identify the phrase, its emotional change, the first read, and what the following cut needs. Note which face, gesture, word, or object must remain visible.
2. Compare a few plausible treatments. Consider their production cost, art already available, strength at thumbnail size, and contrast with the neighboring section. A sustained vocal can carry a quiet held drawing, a repeated hook can support a recurring poster or chibi move, and a lyric that changes the story may need a panel or space reveal. Use the actual cue and song rather than assigning a fixed treatment to every verse or chorus.
3. Describe the choice using any useful parts of the four-axis model. **Substrate** is the art or construction, such as separated cels, vector, collage, or projected cards. **Scene grammar** is how the image reveals information. **Motion authority** is what leads the audience's eye and timing, such as acting, camera, type, graphic design, editing, or frame drawings. **Temporal behavior** is how the lead and secondary channels read across time, such as a hold, staged reveal, discrete exposures, loop, or beat cut. Plain language is enough.
4. Lock shared anchors before changing medium across scenes. Carry a meaningful pose, color, shape, eyeline, path, sound cue, or font role across the edit. For the chosen insert decide what changes, what connects it to the world, and how the next image answers it.
5. Plan the assets against the hardest crop, occlusion or silhouette change. Produce a timed rough and review at delivery size and thumbnail size. Fix the weak read, pose, or handoff before adding secondary motion and effects. Use a frame export and an encoded playback pass to verify timing and compression.

Read only the references needed for the current scene. A mask, loop, silhouette treatment, split screen or camera shake can support several grammars. Select those controls within a scene when they serve the visual idea.

| Expression and primary read | Choose it when | Useful combination |
|---|---|---|
| [Single Hero Tableau](references/single-hero-tableau.md) | One illustration conveys the emotional turn | A held eye or object can hand off to lyric lettering |
| [Layered Illustration Tableau](references/layered-illustration-tableau.md) | A familiar layout benefits from locally independent motion | Use a foreground occluder to reveal a cutout gesture |
| [Cutout Performance](references/cutout-performance.md) | A gesture needs precise repeatable joints and attachments | Insert redrawn hands or contact cels where the silhouette changes |
| [Chibi Interlude](references/chibi-interlude.md) | An expressive SD performance can punctuate or answer the refrain | Match an audio pickup, costume accent and prop from the main scene |
| [Manga Panel Sequence](references/manga-panel-sequence.md) | Ordered fragments reveal story information or reactions | Use Panel Relay for the handoff and a prop match cut out |
| [Kinetic Poster](references/kinetic-poster.md) | A phrase or act break calls for changing graphic compositions | Reuse a headline color or centered object from the previous shot |
| [Character Motion Graphics](references/character-motion-graphics.md) | Graphic feedback should amplify an acting cue | Bind one graphic path to a cutout or redrawn contact |
| [Abstract Graphic Sequence](references/abstract-graphic-sequence.md) | Music or metaphor is stronger without the actor on screen | Carry the actor's color or prop geometry into the graphic rhythm |
| [Collage Montage](references/collage-montage.md) | Differences in material feel like evidence, memory or travel | Let a paper seam become the next cut or lyric baseline |
| [Frame-by-frame Performance](references/frame-by-frame-performance.md) | Contact or silhouette change needs a drawing at each decisive exposure | Hold the camera at the hardest read and release into a tableau |
| [Typography-led Scene](references/typography-led-scene.md) | A word or phrase does the acting | Let a restrained illustration carry the emotional context |
| [Mixed Media Insert](references/mixed-media-insert.md) | An intentional material change signals a subjective view or memory | Introduce and resolve the insert through the same motif |
| [Multiplane World Scene](references/multiplane-world-scene.md) | A path, depth relationship, or hidden area earns the camera move | Lead out of a fixed illustration with a window, sign or depth reveal |

For choices that span several scenes, use [continuity and review](references/continuity.md). For dependencies, reusable parts and public sources, use [implementation choices](references/implementation.md) and [production research](references/research.md).

## Hand off the scene

| Owner | What to hand off |
|---|---|
| `scene-expression-direction` | First read, expressive grammar, staging, main authority, phrase and neighbors, asset plan and visual continuity |
| `limited-animation` | Acting beat, required silhouettes, identity anchors and meaningful exposure changes |
| `pose-transition-direction` | Outgoing and incoming read, support or swap moment, required cover and move direction |
| `camera-direction` | Framing intent, attention path, meaningful reveal, edge and crop constraints |
| `multiplane-animation` | Foreground and background roles, receiver, attachment, hidden areas and desired occlusion |
| `animation-vfx-direction` | Event, intensity, required clear areas, cue and intended effect material |
| `typography-direction` | Approved text, readable hold, language and typographic role, layer and music cue |

Use any equivalent tool or local pipeline. The [scene gallery and combined MV](https://github.com/asa9874/limited-animation-mv-skills/blob/main/examples/scene-expression-direction/README.md) document one reproducible implementation.
