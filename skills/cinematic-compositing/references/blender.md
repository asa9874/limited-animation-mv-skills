# Blender implementation and automation

Use Blender's installed Python to construct scenes and nodes. Run headless with `--background --factory-startup --python-exit-code 1 --python SCRIPT -- ARGS`. Keep a renderer-side clock, explicit paths, controlled seeds, resolution and engine version. Verify an actual still, then short sequences. Image sequences survive a failed encoding stage and make local defects easier to inspect.

## Version and engine

| Route | When to use it | Checks |
|---|---|---|
| **EEVEE** | Fast 2.5D scene iteration with lit surfaces, shadows, optics and volume. Blender 4.5 uses `scene.render.engine = "BLENDER_EEVEE_NEXT"`. | Requires a compatible graphics context in background mode. Test transparent materials, volume and shadow sampling, and AOVs on the target version. |
| **Cycles CPU** | Background compute when a CPU render is preferred. Set `scene.cycles.device = "CPU"`. | Test a real cel, volume and pass. Match the transform and inspect shadows, alpha, focus and denoising. Blender still needs a supported build and system libraries. |
| **Cycles GPU** | Ray-traced volumes, bounce or high-resolution rendering with available compute support. | Choose the installed platform-specific CUDA/OptiX/HIP/oneAPI/Metal route. Check device selection, VRAM, denoising and output on that host. |
| **CPU compositor** | Image/EXR compositing with supported CPU nodes. In 4.5 set `scene.render.compositor_device = "CPU"`. | Verify node availability and alpha semantics. EEVEE still uses its graphics context. |

[CLI arguments](https://docs.blender.org/manual/nb/4.5/advanced/command_line/arguments.html) · [4.5 Python API](https://docs.blender.org/api/4.5/) · [EEVEE release notes](https://developer.blender.org/docs/release_notes/4.5/eevee/) · [Hardware requirements](https://www.blender.org/download/requirements/) · [Volume Scatter API](https://docs.blender.org/api/4.5/bpy.types.ShaderNodeVolumeScatter.html)

## Passes, reusable nodes and color

| Component | Implementation |
|---|---|
| Original cel | Set color and alpha interpretation explicitly. Preserve original color in an unlit or lightly weighted branch. Use a correct surface-alpha mix or Alpha Over. Review painted edges and contact over bright and dark mats. |
| Optical-source pass | Register a View Layer AOV and use a named Shader Output AOV, or render separate emitters. Add only the isolated Glare output to the HDR beauty. Quantify the difference at protected features. |
| Holdout and ID | Enable Cryptomatte for a compatible View Layer or render a separate named mask. Treat normals, IDs and depth as data. Some material modes or engines omit selected passes. Verify a small representative output. |
| Z and Mist | Use Z for geometric distance. Use Mist for a normalized range and falloff. Check depth and transparency interactions at cel edges. Combine Mist with physical volume only when each has a different role. |
| Display color | Convert plates according to the active OCIO config, work in scene-linear and keep a float EXR master when needed. Select the output view deliberately and hold it constant between comparison renders. |

The examples build two reusable groups. **Cel light | preserve ink and alpha** uses a luminance gate for body lift and shifted alpha for the directional edge. **Photography | selective HDR halo** wraps native Glare with beauty, source, threshold, strength and size inputs. The scene exposes an A/B bypass. The mist study additionally uses a bounded volume with vertical density falloff and a Mist-driven depth veil. The cel treatment preserves the painted source and applies an art-directed tint with a limited silhouette response.

The renderer writes a lossless before/after pair and can emit an optional uncomposited scene-linear multilayer EXR. Check channels and precision before exchanging it with a compositor. Preserve RGB under alpha consistently when resampling cels or glows. For another Blender minor version, confirm node sockets and defaults before rendering an approved sequence.

[Render passes](https://docs.blender.org/manual/en/4.5/render/layers/passes.html) · [Glare sockets](https://docs.blender.org/manual/en/4.5/compositing/types/filter/glare.html) · [Color management](https://docs.blender.org/manual/en/4.5/render/color_management.html)

## Dependencies and licenses

| Dependency | Status |
|---|---|
| Blender 4.5.10 LTS and bundled bpy | Tested with the official Windows x64 build. Example frames use EEVEE and the CPU compositor. A Cycles CPU path was tested separately. Blender is GPL-licensed. [Blender license](https://www.blender.org/about/license/) · [Bundled notices](https://github.com/blender/blender/blob/main/release/license/license.md) |
| Blender's bundled OpenColorIO | Handles color-space interpretation. Upstream OpenColorIO is BSD-3-Clause. [OCIO license](https://github.com/AcademySoftwareFoundation/OpenColorIO/blob/main/LICENSE) |
| FFmpeg | Local program used for GIF palette and encoding. Licensing depends on build options. [FFmpeg legal information](https://ffmpeg.org/legal.html) |
| OpenImageIO and GLSL | Optional approaches to external image processing and bespoke shader development. The scripts require no extra OpenImageIO installation or GLSL code. |
