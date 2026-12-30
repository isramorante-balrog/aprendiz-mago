import * as T from 'three';
import { molde } from '../src/tres/modelo';
import { Actor } from '../src/tres/actor';
import * as clips from '../src/tres/clips';
import { LUZ } from '../src/tres/material';

/** Mesa de trabajo: muestra modelos sueltos. ?m=a,b&g=giro&cerca=1&h=alto */
const q = new URLSearchParams(location.search);
T.ColorManagement.enabled = false;
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.LinearSRGBColorSpace;
r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap;
r.setPixelRatio(1); r.setSize(innerWidth, innerHeight); document.body.append(r.domElement);
const s = new T.Scene(); s.background = new T.Color(q.get('fondo') ?? '#7a6ab0');
LUZ.uNieblaD.value.set(100, 200);
const H = +(q.get('h') ?? 3.6);
const cam = new T.PerspectiveCamera(28, innerWidth / innerHeight, 0.1, 200);
const ids = (q.get('m') ?? 'kaiju0').split(',');
const luz = new T.DirectionalLight(); luz.position.copy(LUZ.uDir.value).multiplyScalar(20); luz.castShadow = true;
Object.assign(luz.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 }); luz.shadow.mapSize.set(2048, 2048); luz.shadow.normalBias = 0.03;
s.add(luz);
const giros = (q.get('g') ?? '-25').split(',').map(Number);
const paso = +(q.get('paso') ?? H);
const clip = q.get('clip'); const ts = (q.get('t') ?? '').split(',').filter(Boolean).map(Number);
const figs: Actor[] = [];
if (ts.length) giros.splice(0, 9, ...ts.map(() => giros[0]));
for (const [i, id] of ids.entries()) for (const [j, g] of giros.entries()) {
  const f = new Actor(await molde(id));
  if (clip) { f.vida = 0; f.haz((clips as unknown as Record<string, Parameters<Actor['haz']>[0]>)[clip], { cruce: 0 }); const n = Math.max(1, Math.round(ts[j] * 60)); for (let k = 0; k < n; k++) f.paso(1 / 60); }
  f.position.set((i * giros.length + j - (ids.length * giros.length - 1) / 2) * paso, 0, 0); f.rotation.y = (g * Math.PI) / 180;
  s.add(f); figs.push(f);
}
const ancho = paso * ids.length * giros.length;
const dist = Math.max(H * 0.62, (ancho * 0.52) / cam.aspect) / Math.tan((14 * Math.PI) / 180);
cam.position.set(0, H * 0.62, dist); cam.lookAt(0, H * 0.46, 0);
LUZ.uT.value = 1;
r.render(s, cam);
Object.assign(window, { listo: true, figs, s, cam, r, T });
