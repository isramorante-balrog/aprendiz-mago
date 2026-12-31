import * as T from 'three';

/** Textura repetible con lo que un pincel le agrega a una superficie. R: grietas, G: manchas, B: trazo fino. */
function pinceles(): T.DataTexture {
  const n = 128;
  const d = new Uint8Array(n * n * 4);
  const az = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const celdas = 6;
  const ruido = (x: number, y: number, f: number, s: number) => {
    const u = (x / n) * f; const v = (y / n) * f;
    const i = Math.floor(u); const j = Math.floor(v);
    const a = u - i; const b = v - j;
    const q = (p: number, r: number) => az(((p + f) % f) + ((r + f) % f) * 57 + s);
    const h = (t: number) => t * t * (3 - 2 * t);
    const l1 = q(i, j) + (q(i + 1, j) - q(i, j)) * h(a);
    const l2 = q(i, j + 1) + (q(i + 1, j + 1) - q(i, j + 1)) * h(a);
    return l1 + (l2 - l1) * h(b);
  };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const wx = x + (ruido(x, y, 8, 3) - 0.5) * 9; const wy = y + (ruido(x, y, 8, 91) - 0.5) * 9;
    let d1 = 9; let d2 = 9;
    const u = (wx / n) * celdas; const v = (wy / n) * celdas;
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
      const ci = Math.floor(u) + i; const cj = Math.floor(v) + j;
      const k = ((ci + celdas * 2) % celdas) + ((cj + celdas * 2) % celdas) * 17;
      const e = Math.hypot(ci + 0.15 + 0.7 * az(k) - u, cj + 0.15 + 0.7 * az(k + 400) - v);
      if (e < d1) { d2 = d1; d1 = e; } else if (e < d2) d2 = e;
    }
    const o = (y * n + x) * 4;
    d[o] = 255 * Math.min(1, (d2 - d1) * 1.6);
    d[o + 1] = 255 * (0.5 * ruido(x, y, 4, 7) + 0.3 * ruido(x, y, 9, 23) + 0.2 * ruido(x, y, 21, 51));
    d[o + 2] = 255 * (0.6 * ruido(x * 4, y, 32, 5) + 0.4 * ruido(x, y, 40, 77));
    d[o + 3] = 255;
  }
  const t = new T.DataTexture(d, n, n);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true; t.needsUpdate = true;
  return t;
}
let textura: T.DataTexture | undefined;

/** Luz de la escena, compartida por todos los materiales. */
export const LUZ = {
  uDir: { value: new T.Vector3(0.5, 0.8, 0.6).normalize() },
  uSombra: { value: new T.Color(0.45, 0.42, 0.78) },
  uClara: { value: new T.Color(1.08, 1.02, 0.94) },
  uContra: { value: new T.Color(0.6, 0.85, 1) },
  uSuelo: { value: new T.Color(0.4, 0.3, 0.4) },
  uNiebla: { value: new T.Color(0.6, 0.5, 0.8) },
  uNieblaD: { value: new T.Vector2(14, 60) },
  uT: { value: 0 },
  uTinta: { value: new T.Color(0.11, 0.07, 0.2) },
  /** Cuadro de impacto: la imagen entera pasa a dos tintas por un instante. */
  uImpacto: { value: 0 },
  uImpA: { value: new T.Color(1, 1, 1) },
  uImpB: { value: new T.Color(0.06, 0.03, 0.12) },
};

const VERT = /* glsl */`
attribute vec4 colorB; attribute vec4 dato;
varying vec3 vN; varying vec3 vW; varying vec3 vR; varying vec3 vRN; varying vec4 vCol; varying vec4 vDato;
#include <common>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <defaultnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  #include <project_vertex>
  #include <worldpos_vertex>
  #include <shadowmap_vertex>
  vW = (modelMatrix * vec4(transformed, 1.0)).xyz;
  vN = normalize(mat3(modelMatrix) * objectNormal);
  vR = position; vRN = normal; vCol = colorB; vDato = dato;
}`;

const FRAG = /* glsl */`
uniform float uImpacto; uniform vec3 uImpA, uImpB; uniform vec3 uDir, uSombra, uClara, uContra, uSuelo, uNiebla, uGrieta, uDestelloC; uniform vec2 uNieblaD;
uniform float uT, uDestello, uEnergia, uEscala, uAlfa, uDisuelve, uTono, uPeloK, uGris; uniform vec3 uPelo;
uniform sampler2D uPincel;
vec3 giraTono(vec3 c, float a){ const vec3 k=vec3(0.57735); return c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.0-cos(a)); }
varying vec3 vN; varying vec3 vW; varying vec3 vR; varying vec3 vRN; varying vec4 vCol; varying vec4 vDato;
#include <common>
#include <packing>
#include <bsdfs>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
  vec3 N = normalize(vN); vec3 V = normalize(cameraPosition - vW);
  // La pintura sigue al cuerpo en reposo: no se desliza cuando el personaje se mueve
  vec3 w = pow(abs(vRN), vec3(4.0)); w /= (w.x + w.y + w.z);
  vec3 q = vR * uEscala;
  vec3 pin = texture2D(uPincel, q.zy).rgb * w.x + texture2D(uPincel, q.xz).rgb * w.y + texture2D(uPincel, q.xy).rgb * w.z;
  if (uDisuelve > 0.0 && pin.g < uDisuelve) discard;
  float ao = vDato.x; float grieta = vDato.y; float lustre = vDato.z; float trazo = vDato.w;
  vec3 tinte = uTono == 0.0 ? vCol.rgb : clamp(giraTono(vCol.rgb, uTono), 0.0, 1.0);
  // Pelaje: solo tiñe el blanco azulado del cuerpo; 2 es arcoíris
  if (uPeloK > 0.0) { float b = step(0.8, min(vCol.r, vCol.g)) * step(0.008, vCol.b - vCol.r); vec3 pe = uPeloK > 1.5 ? 0.74 + 0.26 * cos(6.283 * (vR.y * 0.5 + vR.z * 0.2 + vec3(0.0, 0.33, 0.67))) : uPelo; tinte = mix(tinte, tinte * pe, b * min(uPeloK, 1.0)); }
  if (uGris > 0.0) { float g = dot(tinte, vec3(0.3, 0.59, 0.11)); tinte = mix(tinte, vec3(g * 0.62 + 0.2, g * 0.62 + 0.2, g * 0.66 + 0.26), uGris); }
  vec3 col = tinte;
  float manchas = (pin.g - 0.5) * 2.0; float fino = (pin.b - 0.5) * 2.0;
  col *= 1.0 + trazo * (manchas * 0.16 + fino * 0.07);
  float raja = (1.0 - smoothstep(0.05, 0.2, pin.r)) * step(0.02, grieta) * grieta;
  float vena = (1.0 - smoothstep(0.02, 0.10, pin.r)) * grieta;
  col = mix(col, col * 0.42, raja);
  // Luz de caricatura en tres pasos, con el borde movido por el pincel
  float sol = getShadowMask();
  float nl = dot(N, uDir) * 0.5 + 0.5;
  float x = nl + (manchas * 0.05 + fino * 0.03) * trazo - (1.0 - ao) * 0.42;
  x = min(x, mix(0.42, 1.0, sol));
  float b1 = smoothstep(0.40, 0.47, x); float b2 = smoothstep(0.72, 0.80, x);
  vec3 honda = col * uSombra * 0.72; vec3 media = col * mix(uSombra, vec3(1.0), 0.72); vec3 alta = col * uClara * 1.1 + 0.03;
  vec3 c = mix(honda, media, b1); c = mix(c, alta, b2);
  c += col * uSuelo * max(0.0, -N.y) * 0.35 * ao;
  c *= mix(0.62, 1.0, smoothstep(0.1, 0.75, ao));
  // Brillo
  vec3 H = normalize(uDir + V); float e = pow(max(dot(N, H), 0.0), mix(18.0, 90.0, lustre));
  c += uClara * smoothstep(0.35, 0.5, e + fino * 0.05) * lustre * 0.65 * sol;
  // Contraluz: recorta la silueta contra el fondo
  float r = 1.0 - max(dot(N, V), 0.0);
  float cr = smoothstep(0.58, 0.74, r * (0.55 + 0.6 * max(0.0, dot(N, normalize(vec3(-uDir.x, 0.35, -uDir.z))))));
  c = mix(c, uContra * (0.55 + 0.6 * col) + 0.1, cr * 0.85 * ao);
  // Lo que brilla por dentro
  float pulso = 0.75 + 0.25 * sin(uT * 3.0 + vR.y * 4.0 + vR.x * 2.0);
  c = mix(c, uGrieta * (0.9 + uEnergia), clamp(vena * pulso * (0.8 + uEnergia), 0.0, 1.0));
  c += uGrieta * raja * 0.35 * (0.4 + uEnergia) * pulso;
  c = mix(c, tinte * (1.0 + 0.35 * uEnergia) + 0.12 * pulso, vCol.a);
  c = mix(c, uDestelloC, uDestello);
  float nb = smoothstep(uNieblaD.x, uNieblaD.y, length(cameraPosition - vW));
  c = mix(c, uNiebla, nb);
  if (uImpacto > 0.5) c = dot(c, vec3(0.35, 0.5, 0.15)) > 0.42 ? uImpA : uImpB;
  gl_FragColor = vec4(c, uAlfa);
}`;

const VERT_T = /* glsl */`
attribute vec3 suave; uniform float uGrueso;
varying vec3 vW; varying vec3 vR; varying vec3 vRN;
#include <common>
#include <skinning_pars_vertex>
void main() {
  vec3 objectNormal = suave;
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  #include <skinning_vertex>
  vec4 m = modelMatrix * vec4(transformed, 1.0);
  vec3 n = normalize(mat3(modelMatrix) * objectNormal);
  float d = length(cameraPosition - m.xyz);
  m.xyz += n * uGrueso * clamp(d, 2.0, 26.0);
  vW = m.xyz; vR = position; vRN = suave;
  gl_Position = projectionMatrix * viewMatrix * m;
}`;
const FRAG_T = /* glsl */`
uniform vec3 uTinta, uNiebla; uniform vec2 uNieblaD; uniform float uDisuelve, uEscala; uniform sampler2D uPincel;
varying vec3 vW; varying vec3 vR; varying vec3 vRN;
void main() {
  if (uDisuelve > 0.0 && texture2D(uPincel, vR.xy * uEscala).g < uDisuelve) discard;
  float nb = smoothstep(uNieblaD.x, uNieblaD.y, length(cameraPosition - vW));
  gl_FragColor = vec4(mix(uTinta, uNiebla, nb), 1.0);
}`;

export interface Propio { uGrieta: { value: T.Color }; uDestello: { value: number }; uDestelloC: { value: T.Color }; uEnergia: { value: number }; uDisuelve: { value: number }; uAlfa: { value: number }; uEscala: { value: number }; uGrueso: { value: number }; /** Giro de color en radianes: el mismo modelo en otra pintura. */ uTono: { value: number }; /** Color del pelaje y cuánto pinta: 0 blanco, 1 color, 2 arcoíris. */ uPelo: { value: T.Color }; uPeloK: { value: number }; /** Sin color: 0 normal, 1 gris. */ uGris: { value: number } }

/** Material pintado y su contorno de tinta. */
export function materiales(o: { grieta?: string; escala?: number; grueso?: number } = {}): { piel: T.ShaderMaterial; tinta: T.ShaderMaterial; u: Propio } {
  textura ??= pinceles();
  const u: Propio = {
    uGrieta: { value: new T.Color(o.grieta ?? '#ffffff') }, uDestello: { value: 0 }, uDestelloC: { value: new T.Color(1, 1, 1) },
    uEnergia: { value: 0 }, uDisuelve: { value: 0 }, uAlfa: { value: 1 }, uEscala: { value: o.escala ?? 0.34 }, uGrueso: { value: o.grueso ?? 0.0026 }, uTono: { value: 0 }, uPelo: { value: new T.Color(1, 1, 1) }, uPeloK: { value: 0 }, uGris: { value: 0 },
  };
  const piel = new T.ShaderMaterial({
    vertexShader: VERT, fragmentShader: FRAG, lights: true,
    uniforms: { ...T.UniformsUtils.clone(T.UniformsLib.lights), receiveShadow: { value: true }, uPincel: { value: textura } },
  });
  Object.assign(piel.uniforms, LUZ, u);
  const tinta = new T.ShaderMaterial({ vertexShader: VERT_T, fragmentShader: FRAG_T, side: T.BackSide, uniforms: { uPincel: { value: textura } } });
  Object.assign(tinta.uniforms, LUZ, u);
  return { piel, tinta, u };
}
