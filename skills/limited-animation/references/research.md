# Research and production choices

This survey informed the skill's decisions. The references below are optional reading and integrations. The exporter implements its own assembly and verification code.

| Area | Source | Applied practice |
|---|---|---|
| Japanese limited animation | Thomas Lamarre, *From animation to anime: drawing movements and moving drawings*, *Japan Forum* 14(2), 2002. [DOI](https://doi.org/10.1080/09555800220136400) | Treat sustained drawings and selective movement as creative options. Plan layer holds independently of whole-body changes. |
| Animation craft | Animation Mentor on [timing and spacing](https://www.animationmentor.com/blog/tutorial-animate-with-timing-and-spacing-in-mind/) and [appealing character poses](https://www.animationmentor.com/blog/tutorial-building-appealing-character-poses-for-animation/) | Judge pose meaning, silhouettes, line of action and counterpose. Give an accent and its pass different exposure lengths when the performance benefits. |
| Vocaloid MV practice | Toki Chiaki's production interview for Rittor Music. [Plug+ interview](https://plugplus.rittor-music.co.jp/learning/interview/otonoesi/tokichiaki_interview/2/) | Explore isolated parts and a small set of authored drawings. Stage changes against musical or vocal onsets when a track exists. |
| Exposure sheets | [OpenToonz Xsheet and Timeline](https://opentoonz.readthedocs.io/en/latest/working_in_xsheet.html) | Separate drawings and levels from the cells that expose them. A row can reuse a drawing. Import PNGs into a scene and apply the exposure list for hand edits. |
| Raster drawing and cleanup | [Animation with Krita](https://docs.krita.org/en/user_manual/animation.html) | Review neighboring poses with onion skins, retouch masks on raster layers, and keep original RGBA art. |
| Local pose conditioning | [ComfyUI pose ControlNet guide](https://github.com/Comfy-Org/docs/blob/main/tutorials/controlnet/pose-controlnet-2-pass.mdx) | An available local workflow can guide difficult silhouettes or limb placement. The final skill has no model or node dependency. |
| In-betweening research | [RIFE paper and implementation](https://github.com/megvii-research/ECCV2022-RIFE) | Motion interpolation can be auditioned when needed. In a stepped shot it can dilute a hold, create mixed contours or misread newly exposed areas. Start with the authored timing. |
| Encoding | [Pillow image formats](https://pillow.readthedocs.io/en/stable/handbook/image-file-formats.html), [PNG specification](https://www.w3.org/TR/png-3/), and [FFmpeg palette filters](https://ffmpeg.org/ffmpeg-filters.html#palettegen) | Keep lossless RGBA PNG/APNG masters and a GIF preview. Verify timing, alpha disposal and source replacement by decoding. Use a common GIF palette to reduce color flicker. |
| Skill format | [Agent Skills specification](https://agentskills.io/specification) | Keep portable instructions in `SKILL.md` and load detailed references only when relevant. |

## Existing skills evaluated

| Workflow | Useful behavior | Decision here |
|---|---|---|
| [2dimg2motion](https://github.com/WU-HAOTIAN34/2dimg2motion) | Redraws key poses from a reference, produces RGBA sprites, normalizes and packages frames. | Adopt the identity master and full-pose option. Choose holds, localized swaps, cuts, or additional drawings according to acting and delivery. |
| [agent-sprite-forge-openrouter](https://github.com/KylesDev/agent-sprite-forge-openrouter) | Exposes registration, motion/alpha diagnostics, engine exports and generation routing. | Keep deterministic registration and explicit QA. Accept host-native or locally generated drawings and keep external APIs out of the pipeline. |
| [sprite-gen](https://github.com/aldegad/sprite-gen) | Includes atlas splitting, frame curation and transparent motion exports. | Retain explicit crops and a visual curation pass. Leave video synthesis and engine packaging as optional adjacent workflows. |
| [character-animation-skill](https://github.com/youxichuhai/character-animation-skill) | Starts from a character image and extracts a PNG sequence from image-to-video output. | Use an exposure list that explicitly captures the agent's acting and timing choices. Video frames can be input after curation and alpha extraction. |
| [vocaloid-style-mv](https://github.com/EGSECDA/vocaloid-style-mv-pipeline) | Plans from song structure and an illustration master, builds timed shots and performs playback QA. | Use beat and vocal cues when supplied. Keep character cels portable to music-video projects. |
| Local `sprite-pipeline` and `japanese-idol-vtuber-mv` | One approved seed for a strip, shared registration, expression swaps, and musical staging. | Choose a plate or individual drawings based on shot complexity. Anchor to scene mechanics and retain intentional changes in exposure, stride, or silhouette. |
