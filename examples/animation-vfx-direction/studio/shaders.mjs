import { Filter, GlProgram, defaultFilterVert } from 'pixi.js';

// The filter lives on the ribbon only. RGB stays premultiplied by source
// alpha, so the grain and the spectral sweep never fill the empty atlas cell.
const fragment = `#version 300 es
precision highp float;
in vec2 vTextureCoord;
out vec4 finalColor;
uniform sampler2D uTexture;
uniform vec4 uInputSize;
uniform vec4 uInputClamp;
uniform float uPhase;
uniform float uSpectral;
uniform float uUndulate;

void main() {
  vec2 uv = vTextureCoord;
  uv.y += sin(uv.x * 12.0 - uPhase * 2.0) * uUndulate * uInputSize.w;
  vec4 source = texture(uTexture, clamp(uv, uInputClamp.xy, uInputClamp.zw));
  if (source.a < .001) {
    finalColor = vec4(0.0);
    return;
  }
  vec3 ink = source.rgb / source.a;
  float chroma = smoothstep(.20, .94, dot(ink, vec3(.299, .587, .114)));
  float wave = .5 + .5 * sin(uv.x * 9.4 - uv.y * 5.0 + uPhase);
  vec3 spectral = mix(vec3(.95, .70, .88), vec3(.57, .90, .98), wave);
  vec3 pale = mix(spectral * .64, vec3(1.0, .965, .94), chroma);
  vec3 result = mix(ink, pale, uSpectral * mix(.21, .96, chroma));
  finalColor = vec4(result * source.a, source.a);
}`;

export function ribbonShader() {
  const filter = new Filter({
    glProgram: GlProgram.from({ name: 'ink-to-pearlescent-ribbon', vertex: defaultFilterVert, fragment }),
    resources: {
      ribbon: {
        uPhase: { value: 0, type: 'f32' },
        uSpectral: { value: .55, type: 'f32' },
        uUndulate: { value: 1.6, type: 'f32' },
      },
    },
    padding: 9,
  });
  return { filter, uniforms: filter.resources.ribbon.uniforms };
}
