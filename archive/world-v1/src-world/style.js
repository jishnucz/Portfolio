import * as THREE from 'three';

/**
 * Stylised shading for the whole world.
 *
 * Technique adapted from Bruno Simon's folio-2025 (MIT, (c) 2025 Bruno Simon):
 * shadows are tinted by a colour instead of darkened towards black, the
 * light/shadow edge is a soft step on N·L, undersides pick up the ground
 * colour, and fog is a screen-space gradient that is also the sky, so distant
 * shapes melt into the background. His version is WebGPU/TSL; this is a
 * WebGL port written for three.js' standard material.
 *
 * Every MeshStandardMaterial in the scene is patched once by stylize(), so
 * builders keep creating ordinary materials and only colours live here.
 */
export const LOOK = {
  light: '#fff1de',
  lightIntensity: 1.12,
  shadow: '#7a5ad6', // violet shadows read as "evening in Kerala" against laterite and palm green
  bounce: '#d9f07a', // ground light bouncing onto undersides
  fogA: '#ffd6a5', // warm haze at the horizon
  fogB: '#a99bff', // lilac at the frame edges
  fogNear: 70,
  fogFar: 290,
};

export const styleUniforms = {
  uLight: { value: new THREE.Color(LOOK.light).multiplyScalar(LOOK.lightIntensity) },
  uShadow: { value: new THREE.Color(LOOK.shadow) },
  uBounce: { value: new THREE.Color(LOOK.bounce) },
  uFogA: { value: new THREE.Color(LOOK.fogA) },
  uFogB: { value: new THREE.Color(LOOK.fogB) },
  uRes: { value: new THREE.Vector2(1, 1) }, // drawing-buffer size, for the screen-space gradient
  uPower: { value: 1 }, // 0 → 1 during the intro "power on"
};

const COMMON = /* glsl */ `
uniform vec3 uLight; uniform vec3 uShadow; uniform vec3 uBounce;
uniform vec3 uFogA; uniform vec3 uFogB; uniform vec2 uRes; uniform float uPower;
vec3 jmSky() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 d = (uv - vec2(0.5, 0.2)) * vec2(uRes.x / uRes.y * 0.55, 1.0);
  return mix(uFogA, uFogB, smoothstep(0.05, 1.0, length(d)));
}
`;

// Replaces three's PBR result just before it is written out.
const SHADE = /* glsl */ `
{
  vec3 base = diffuseColor.rgb;
  float lit = 1.0;
  #if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
    DirectionalLightShadow s0 = directionalLightShadows[ 0 ];
    lit = receiveShadow ? getShadow( directionalShadowMap[ 0 ], s0.shadowMapSize, s0.shadowIntensity, s0.shadowBias, s0.shadowRadius, vDirectionalShadowCoord[ 0 ] ) : 1.0;
  #endif
  float nl = 1.0;
  #if NUM_DIR_LIGHTS > 0
    nl = dot( normal, directionalLights[ 0 ].direction );
  #endif
  float core = smoothstep( 0.45, -0.25, nl ) * 0.9;
  // Grazing faces are already shaded by \`core\`; ignoring the shadow map there removes acne stripes.
  float drop = ( 1.0 - lit ) * smoothstep( -0.05, 0.25, nl );
  vec3 col = mix( base * uLight, base * uShadow, clamp( max( core, drop ), 0.0, 1.0 ) );
  float down = smoothstep( 0.1, -1.0, ( vec4( normal, 0.0 ) * viewMatrix ).y );
  col = mix( col, col * uBounce * 1.4, down * 0.45 );
  outgoingLight = col * uPower + totalEmissiveRadiance;
}
`;

const FOG = /* glsl */ `
#ifdef USE_FOG
  gl_FragColor.rgb = mix( gl_FragColor.rgb, jmSky() * uPower, smoothstep( fogNear, fogFar, vFogDepth ) );
#endif
`;

const patched = new WeakSet();

function patch(m) {
  patched.add(m);
  m.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, styleUniforms);
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', `#include <common>\n${COMMON}`)
      .replace('#include <opaque_fragment>', `${SHADE}\n#include <opaque_fragment>`)
      .replace('#include <fog_fragment>', FOG);
  };
  m.customProgramCacheKey = () => 'jm-stylized';
  m.needsUpdate = true;
}

/** Patch every standard material under `root` (idempotent). */
export function stylize(root) {
  root.traverse((o) => {
    for (const m of [o.material].flat()) if (m?.isMeshStandardMaterial && !patched.has(m)) patch(m);
  });
}

/** Background that uses the same gradient as the fog, so the horizon disappears. */
export function skyMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: styleUniforms,
    vertexShader: 'void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `${COMMON}\nvoid main(){ gl_FragColor = vec4(jmSky() * uPower, 1.0);\n#include <colorspace_fragment>\n}`,
  });
}
