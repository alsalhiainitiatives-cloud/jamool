/**
 * Shared look: soft toon shading, a warm rim light, a gently curved world
 * (the road bends down and sways left and right in the distance, so the
 * horizon feels alive) and wind for leaves. Every material is created here so
 * the whole game shares one set of uniforms and compiles few shader programs.
 */
import * as THREE from "three";

export const shared = {
  /** x: how fast the road drops away, y: sideways sway amount. */
  bend: { value: new THREE.Vector2(0.0016, 0) },
  time: { value: 0 },
  rim: { value: new THREE.Color("#fff2d6") },
  rimStrength: { value: 0.35 },
};

let gradient: THREE.DataTexture | null = null;
/** Five soft bands: cartoon shading that still reads as round. */
function toonGradient() {
  if (gradient) return gradient;
  const steps = [90, 150, 200, 235, 255];
  const data = new Uint8Array(steps.length * 4);
  steps.forEach((v, i) => data.set([v, v, v, 255], i * 4));
  gradient = new THREE.DataTexture(data, steps.length, 1, THREE.RGBAFormat);
  gradient.minFilter = THREE.LinearFilter;
  gradient.magFilter = THREE.LinearFilter;
  gradient.needsUpdate = true;
  return gradient;
}

const BEND_VERTEX = /* glsl */ `
vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_INSTANCING
  mvPosition = instanceMatrix * mvPosition;
#endif
vec4 tbWorld = modelMatrix * mvPosition;
#ifdef TB_SWAY
  float tbH = max(0.0, transformed.y);
  float tbPhase = tbWorld.x * 0.35 + tbWorld.z * 0.21;
  tbWorld.x += sin(tbTime * 1.7 + tbPhase) * 0.035 * tbH;
  tbWorld.z += cos(tbTime * 1.3 + tbPhase) * 0.02 * tbH;
#endif
float tbAhead = max(0.0, cameraPosition.z - tbWorld.z - 4.0);
tbWorld.y -= tbBend.x * tbAhead * tbAhead;
tbWorld.x += tbBend.y * tbAhead * tbAhead;
mvPosition = viewMatrix * tbWorld;
gl_Position = projectionMatrix * mvPosition;
`;

type Opts = { sway?: boolean; rim?: boolean; bend?: boolean };

/** Adds the world bend (and optional wind and rim light) to any built-in material. */
export function patch<M extends THREE.Material>(m: M, o: Opts = {}): M {
  const bend = o.bend !== false;
  m.onBeforeCompile = (shader) => {
    shader.uniforms.tbBend = bend ? shared.bend : { value: new THREE.Vector2(0, 0) };
    shader.uniforms.tbTime = shared.time;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nuniform vec2 tbBend;\nuniform float tbTime;")
      .replace("#include <project_vertex>", (o.sway ? "#define TB_SWAY\n" : "") + BEND_VERTEX);
    if (o.rim) {
      shader.uniforms.tbRim = shared.rim;
      shader.uniforms.tbRimStrength = shared.rimStrength;
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\nuniform vec3 tbRim;\nuniform float tbRimStrength;")
        .replace(
          "#include <dithering_fragment>",
          `#include <dithering_fragment>
          float tbFres = pow(1.0 - clamp(dot(normalize(vViewPosition), -normal), 0.0, 1.0), 2.6);
          gl_FragColor.rgb += tbRim * tbFres * tbRimStrength;`,
        );
    }
  };
  m.customProgramCacheKey = () => `tb-${bend ? 1 : 0}${o.sway ? 1 : 0}${o.rim ? 1 : 0}`;
  return m;
}

const cache = new Map<string, THREE.Material>();

/** Toon material with vertex colours (most props) or one colour. */
export function toon(key: string, p: { color?: THREE.ColorRepresentation; vertexColors?: boolean; map?: THREE.Texture | null; emissive?: THREE.ColorRepresentation; emissiveIntensity?: number; sway?: boolean; rim?: boolean; transparent?: boolean; opacity?: number; side?: THREE.Side; bend?: boolean } = {}) {
  const hit = cache.get(key);
  if (hit) return hit as THREE.MeshToonMaterial;
  const m = new THREE.MeshToonMaterial({
    color: p.color ?? 0xffffff,
    vertexColors: !!p.vertexColors,
    gradientMap: toonGradient(),
    map: p.map ?? null,
    emissive: p.emissive ?? 0x000000,
    emissiveIntensity: p.emissiveIntensity ?? 1,
    transparent: !!p.transparent,
    opacity: p.opacity ?? 1,
    side: p.side ?? THREE.FrontSide,
  });
  patch(m, { sway: p.sway, rim: p.rim ?? true, bend: p.bend });
  cache.set(key, m);
  return m;
}

/** Unlit material (glows, water, sky details). */
export function basic(key: string, p: THREE.MeshBasicMaterialParameters & { bend?: boolean } = {}) {
  const hit = cache.get(key);
  if (hit) return hit as THREE.MeshBasicMaterial;
  const { bend, ...rest } = p;
  const m = patch(new THREE.MeshBasicMaterial(rest), { bend });
  cache.set(key, m);
  return m;
}

export function disposeMaterials() {
  for (const m of cache.values()) m.dispose();
  cache.clear();
  gradient?.dispose();
  gradient = null;
}
