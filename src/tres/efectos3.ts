import * as T from 'three';
import { LUZ } from './material';

const M = new T.Matrix4(); const Q = new T.Quaternion(); const P = new T.Vector3(); const S = new T.Vector3(); const V = new T.Vector3(); const Y = new T.Vector3(0, 1, 0);
const az = (a: number, b: number) => a + Math.random() * (b - a);
export type Tipo = 'humo' | 'roca' | 'chispa' | 'estrella' | 'confeti' | 'gota';
interface Granito { p: T.Vector3; v: T.Vector3; g: number; roce: number; tam: number; vida: number; t: number; giro: T.Vector3; q: T.Quaternion; col: T.Color; rebota: boolean }
export interface Rafaga { n: number; vel?: number; arriba?: number; abre?: T.Vector3 | [number, number, number]; tam?: number; vida?: number; g?: number; roce?: number; c?: string[]; dir?: T.Vector3; cono?: number; rebota?: boolean }

function geometria(t: Tipo): T.BufferGeometry {
  if (t === 'humo' || t === 'gota') return new T.IcosahedronGeometry(1, 2);
  if (t === 'roca') { const g = new T.IcosahedronGeometry(1, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { P.fromBufferAttribute(p, i); const k = 0.75 + 0.45 * Math.abs(Math.sin(P.x * 7 + P.y * 13 + P.z * 5)); p.setXYZ(i, P.x * k, P.y * k * 0.85, P.z * k); } g.computeVertexNormals(); return g; }
  if (t === 'chispa') { const s = new T.Shape(); s.moveTo(0, -1); s.lineTo(0.09, 0); s.lineTo(0, 0.45); s.lineTo(-0.09, 0); return new T.ShapeGeometry(s); }
  if (t === 'estrella') { const s = new T.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.45 : 1; const a = (i * Math.PI) / 5 + Math.PI / 2; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } return new T.ExtrudeGeometry(s, { depth: 0.25, bevelEnabled: false }); }
  return new T.PlaneGeometry(1, 0.6);
}
/** Cientos de granitos con la misma forma en una sola llamada de dibujo. */
export class Enjambre extends T.Group {
  private xs: Granito[] = [];
  private malla: T.InstancedMesh; private tinta?: T.InstancedMesh;
  constructor(readonly tipo: Tipo, private max = 90) {
    super();
    const luz = tipo === 'humo' || tipo === 'roca' || tipo === 'gota' ? 1 : tipo === 'estrella' ? 0.5 : 0;
    const v = (gordo: number) => `varying vec3 vN; varying vec3 vC; varying vec3 vP; void main(){ vC=instanceColor; mat4 m=modelMatrix*instanceMatrix; vN=normalize(mat3(m)*normal); vec4 w=m*vec4(position,1.0); w.xyz+=vN*min(${gordo.toFixed(4)}*clamp(length(cameraPosition-w.xyz),2.0,26.0), 0.14*length(m[0].xyz)); vP=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
    const g = geometria(tipo);
    const mat = new T.ShaderMaterial({ side: luz === 1 ? T.FrontSide : T.DoubleSide, vertexShader: v(0), fragmentShader: `uniform vec3 uDir,uSombra; uniform float uImpacto; uniform vec3 uImpA,uImpB; varying vec3 vN; varying vec3 vC; varying vec3 vP; void main(){ float l=dot(normalize(vN),uDir)*0.5+0.5; float d=smoothstep(0.42,0.48,l); vec3 c=mix(vC, mix(vC*mix(uSombra,vec3(1.0),0.35),vC,d)+0.10*smoothstep(0.8,0.86,l), ${luz.toFixed(1)}); if(uImpacto>0.5) c=dot(c,vec3(0.33))>0.5?uImpA:uImpB; gl_FragColor=vec4(c,1.0);} ` });
    Object.assign(mat.uniforms, LUZ);
    this.malla = new T.InstancedMesh(g, mat, max);
    this.malla.setColorAt(0, new T.Color(1, 1, 1));
    if (luz) {
      const mt = new T.ShaderMaterial({ side: T.BackSide, vertexShader: v(0.0026), fragmentShader: 'uniform vec3 uTinta; void main(){ gl_FragColor=vec4(uTinta,1.0);} ' });
      Object.assign(mt.uniforms, LUZ);
      this.tinta = new T.InstancedMesh(g, mt, max); this.tinta.instanceMatrix = this.malla.instanceMatrix; this.tinta.instanceColor = this.malla.instanceColor;
      this.add(this.tinta);
    }
    for (const x of [this.malla, this.tinta]) if (x) { x.frustumCulled = false; x.count = 0; }
    this.add(this.malla);
  }
  lanza(en: T.Vector3, o: Rafaga) {
    const { n, vel = 4, arriba = 0.5, tam = 0.2, vida = 0.9, g = 0, roce = 2, c = ['#ffffff'], cono = 1 } = o;
    const a = Array.isArray(o.abre) ? new T.Vector3(...o.abre) : o.abre ?? new T.Vector3();
    for (let i = 0; i < n; i++) {
      if (this.xs.length >= this.max) this.xs.shift();
      const v = o.dir ? o.dir.clone().multiplyScalar(vel * az(0.5, 1.1)).add(new T.Vector3(az(-1, 1), az(-1, 1), az(-1, 1)).multiplyScalar(vel * 0.5 * cono)) : new T.Vector3(az(-1, 1), az(-0.3, 1) * arriba * 2, az(-1, 1)).normalize().multiplyScalar(vel * az(0.4, 1));
      this.xs.push({ p: en.clone().add(new T.Vector3(az(-a.x, a.x), az(-a.y, a.y), az(-a.z, a.z))), v, g, roce, tam: tam * az(0.55, 1.25), vida: vida * az(0.6, 1.2), t: 0, giro: new T.Vector3(az(-7, 7), az(-7, 7), az(-7, 7)), q: new T.Quaternion().random(), col: new T.Color(c[Math.floor(Math.random() * c.length)]), rebota: o.rebota ?? this.tipo === 'roca' });
    }
  }
  paso(dt: number, cam: T.Camera) {
    let n = 0;
    this.xs = this.xs.filter((x) => (x.t += dt) < x.vida);
    for (const x of this.xs) {
      const k = x.t / x.vida;
      x.v.multiplyScalar(Math.max(0, 1 - x.roce * dt)); x.v.y -= x.g * dt; x.p.addScaledVector(x.v, dt);
      if (x.rebota && x.p.y < x.tam * 0.6 && x.v.y < 0) { x.p.y = x.tam * 0.6; x.v.y *= -0.35; x.v.x *= 0.6; x.v.z *= 0.6; x.giro.multiplyScalar(0.5); }
      let e = x.tam;
      if (this.tipo === 'humo') { e *= Math.min(1, 0.35 + k * 6) * (1 - k * k) * 1.2; Q.copy(x.q); S.setScalar(e); }
      else if (this.tipo === 'chispa') { V.copy(x.v); const l = V.length(); Q.setFromUnitVectors(Y, V.normalize()); S.set(e * (1 - k), e * (0.5 + l * 0.12) * (1 - k), e); }
      else if (this.tipo === 'gota') { Q.identity(); S.setScalar(e * (1 - k * 0.7)); }
      else { Q.setFromAxisAngle(V.copy(x.giro).normalize(), x.t * x.giro.length()).multiply(x.q); S.setScalar(e * Math.min(1, (1 - k) * 4)); }
      if (this.tipo === 'chispa') { P.copy(cam.position).sub(x.p); /* el plano mira a la cámara girando sobre su eje */ const lado = new T.Vector3().crossVectors(V, P).normalize(); const fr = new T.Vector3().crossVectors(lado, V); M.makeBasis(lado.multiplyScalar(S.x), V.multiplyScalar(S.y), fr); M.setPosition(x.p); } else M.compose(x.p, Q, S);
      this.malla.setMatrixAt(n, M); this.malla.setColorAt(n, x.col); n++;
    }
    this.malla.count = n; if (this.tinta) this.tinta.count = n;
    this.malla.instanceMatrix.needsUpdate = true; if (this.malla.instanceColor) this.malla.instanceColor.needsUpdate = true;
    this.visible = n > 0;
  }
  limpia() { this.xs = []; }
}

const RUIDO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const plano = (frag: string, u: Record<string, T.IUniform>, extra: Partial<T.ShaderMaterialParameters> = {}) => {
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ', fragmentShader: RUIDO + 'uniform float uT; varying vec2 vUv;' + frag, ...extra });
  Object.assign(m.uniforms, u); m.uniforms.uT = LUZ.uT;
  return m;
};

/** Rayo de energía de orillas duras: núcleo blanco, color y borde que hierve. */
export class Rayo extends T.Group {
  private a: T.Mesh; private b: T.Mesh; private c: T.Mesh; k = 0; ancho = 0.5;
  constructor(color: string) {
    super();
    const g = new T.CylinderGeometry(1, 1, 1, 20, 1, true); g.translate(0, 0.5, 0);
    const capa = (col: T.Color, hierve: number) => plano(`uniform vec3 uC; void main(){ float r=n2(vec2(vUv.x*14.0,vUv.y*9.0-uT*16.0)); if(r<${hierve.toFixed(2)}) discard; gl_FragColor=vec4(uC,1.0);} `, { uC: { value: col } }, { transparent: false, depthWrite: true });
    const base = new T.Color(color);
    this.a = new T.Mesh(g, capa(new T.Color(1, 1, 1), 0)); this.b = new T.Mesh(g, capa(base.clone().lerp(new T.Color(1, 1, 1), 0.35), 0.34)); this.c = new T.Mesh(g, capa(base, 0.52));
    this.add(this.a, this.b, this.c); this.visible = false;
  }
  /** Cambia el color del rayo mientras dispara. */
  tine(c: string) { const col = new T.Color(c); ((this.b.material as T.ShaderMaterial).uniforms.uC.value as T.Color).copy(col).lerp(new T.Color(1, 1, 1), 0.35); ((this.c.material as T.ShaderMaterial).uniforms.uC.value as T.Color).copy(col); }
  pon(de: T.Vector3, a: T.Vector3, t: number) {
    this.visible = this.k > 0.01; if (!this.visible) return;
    const d = a.clone().sub(de); const L = d.length();
    this.position.copy(de); this.quaternion.setFromUnitVectors(Y, d.normalize());
    const w = this.ancho * this.k * (1 + Math.sin(t * 60) * 0.07);
    this.a.scale.set(w * 0.62, L, w * 0.62); this.b.scale.set(w * 0.85, L, w * 0.85); this.c.scale.set(w * 1.15, L, w * 1.15);
  }
}

/** Anillo que se abre: onda de choque o rugido. */
export class Onda extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  t = 9; dur = 0.6; r = 4;
  constructor() { super(new T.PlaneGeometry(2, 2), plano(`uniform float uK; uniform vec3 uC; void main(){ vec2 p=vUv*2.0-1.0; float r=length(p); float a=atan(p.y,p.x); float g=mix(0.13,0.015,uK)+0.05*n2(vec2(a*4.0,uK*6.0)); float x=abs(r-(1.0-g*1.3)); if(x>g) discard; gl_FragColor=vec4(mix(uC,vec3(1.0),step(x,g*0.45)),1.0);} `, { uK: { value: 0 }, uC: { value: new T.Color() } })); this.visible = false; }
  abre(en: T.Vector3, r: number, dur: number, color: string, parada?: T.Vector3) { this.position.copy(en); this.r = r; this.dur = dur; this.t = 0; (this.material.uniforms.uC.value as T.Color).set(color); if (parada) this.lookAt(parada); else this.rotation.set(-Math.PI / 2, 0, 0); this.visible = true; }
  paso(dt: number) { if (!this.visible) return; this.t += dt; const k = Math.min(1, this.t / this.dur); if (k >= 1) this.visible = false; const s = this.r * (1 - (1 - k) ** 3); this.scale.setScalar(Math.max(0.01, s)); this.material.uniforms.uK.value = k; }
}

/** Estela que deja un arma: une las posiciones de su base y su punta. */
export class Estela extends T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  private n = 22; private pts: T.Vector3[] = []; activa = false;
  constructor(color: string) {
    const g = new T.BufferGeometry(); const n = 22;
    g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 4), 2));
    const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    super(g, plano('uniform vec3 uC; void main(){ float r=n2(vec2(vUv.x*3.0,vUv.y*16.0)); float e=vUv.y*(0.45+0.75*r); if(e<vUv.x+0.05) discard; vec3 c=mix(uC,vec3(1.0),step(0.72,vUv.y)); gl_FragColor=vec4(c,1.0);} ', { uC: { value: new T.Color(color) } }));
    this.frustumCulled = false; this.visible = false;
  }
  paso(base: T.Vector3, punta: T.Vector3) {
    if (this.activa) this.pts.unshift(base.clone(), punta.clone()); else this.pts.splice(-4, 4);
    if (this.pts.length > this.n * 2) this.pts.length = this.n * 2;
    const c = this.pts.length / 2; this.visible = c > 2; if (!this.visible) return;
    const p = this.geometry.attributes.position as T.BufferAttribute; const u = this.geometry.attributes.uv as T.BufferAttribute;
    for (let i = 0; i < this.n; i++) { const j = Math.min(c - 1, i) * 2; const a = this.pts[j]; const b = this.pts[j + 1]; const k = i / (c - 1); p.setXYZ(i * 2, a.x, a.y, a.z); p.setXYZ(i * 2 + 1, b.x, b.y, b.z); u.setXY(i * 2, k, 0); u.setXY(i * 2 + 1, k, 1); }
    p.needsUpdate = u.needsUpdate = true;
  }
}

/** Relámpago quebrado que se redibuja varias veces por segundo. */
export class Relampago extends T.Mesh<T.BufferGeometry, T.ShaderMaterial> {
  private t = 0;
  constructor(color: string, private grosor = 0.12, private n = 12) {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(n * 6), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array(n * 4), 2));
    const ix: number[] = []; for (let i = 0; i < n - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); g.setIndex(ix);
    super(g, plano('uniform vec3 uC; void main(){ gl_FragColor=vec4(mix(uC,vec3(1.0),step(abs(vUv.y-0.5),0.24)),1.0);} ', { uC: { value: new T.Color(color) } })); this.frustumCulled = false; this.visible = false;
  }
  pon(a: T.Vector3, b: T.Vector3, cam: T.Camera, dt: number, caos = 0.35) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.045;
    const p = this.geometry.attributes.position as T.BufferAttribute; const u = this.geometry.attributes.uv as T.BufferAttribute;
    const d = b.clone().sub(a); const L = d.length(); const lado = new T.Vector3().crossVectors(d, cam.position.clone().sub(a)).normalize();
    for (let i = 0; i < this.n; i++) { const k = i / (this.n - 1); const q = a.clone().addScaledVector(d, k); const s = Math.sin(k * Math.PI); q.add(new T.Vector3(az(-1, 1), az(-1, 1), az(-1, 1)).multiplyScalar(caos * L * 0.16 * s)); const g = this.grosor * (0.4 + s); p.setXYZ(i * 2, q.x + lado.x * g, q.y + lado.y * g, q.z + lado.z * g); p.setXYZ(i * 2 + 1, q.x - lado.x * g, q.y - lado.y * g, q.z - lado.z * g); u.setXY(i * 2, k, 0); u.setXY(i * 2 + 1, k, 1); }
    p.needsUpdate = u.needsUpdate = true;
  }
}

/** Llamarada de energía alrededor de un personaje. */
export class Aura extends T.Mesh<T.CylinderGeometry, T.ShaderMaterial> {
  constructor(color: string) {
    super(new T.CylinderGeometry(0.5, 1, 1, 28, 1, true).translate(0, 0.5, 0) as T.CylinderGeometry, plano('uniform vec3 uC; uniform float uK; void main(){ float x=vUv.x*20.0; float f=n2(vec2(x,vUv.y*3.0-uT*6.5))*0.6+n2(vec2(x*2.0,vUv.y*6.0-uT*11.0))*0.4; float e=f*1.25-vUv.y; if(e<0.12+(1.0-uK)) discard; vec3 c=mix(uC,vec3(1.0),step(0.42,e)); gl_FragColor=vec4(c,0.8);} ', { uC: { value: new T.Color(color) }, uK: { value: 0 } }, { side: T.BackSide })); this.visible = false;
  }
  set fuerza(k: number) { this.material.uniforms.uK.value = k; this.visible = k > 0.02; }
}

/** Estallido de picos que marca el golpe. */
export class Destello extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  private t = 9; private dur = 0.2; private r = 1;
  constructor() { super(new T.PlaneGeometry(2, 2), plano('uniform float uK,uS; uniform vec3 uC; void main(){ vec2 p=vUv*2.0-1.0; float r=length(p); float a=atan(p.y,p.x); float q=0.28+0.72*pow(abs(sin(a*5.0+uS)),3.0)*(0.55+0.45*sin(a*3.0+uS*2.0)); q*=1.0-uK*uK; if(r>q||r<uK*0.55*q) discard; gl_FragColor=vec4(mix(vec3(1.0),uC,smoothstep(q*0.55,q*0.6,r)),1.0);} ', { uK: { value: 0 }, uS: { value: 0 }, uC: { value: new T.Color() } }, { depthTest: false })); this.renderOrder = 5; this.visible = false; }
  pega(en: T.Vector3, r: number, color: string, dur = 0.24) { this.position.copy(en); this.r = r; this.dur = dur; this.t = 0; this.material.uniforms.uS.value = Math.random() * 9; (this.material.uniforms.uC.value as T.Color).set(color); this.visible = true; }
  paso(dt: number, cam: T.Camera) { if (!this.visible) return; this.t += dt; const k = this.t / this.dur; if (k >= 1) { this.visible = false; return; } this.quaternion.copy(cam.quaternion); this.scale.setScalar(this.r * (0.6 + 0.4 * Math.min(1, k * 4))); this.material.uniforms.uK.value = k; }
}

/** Capa sobre toda la imagen: líneas de velocidad, destello, franjas de cine y viñeta. */
export class Velo extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  readonly u = { uLineas: { value: 0 }, uPlanas: { value: 0 }, uDestello: { value: 0 }, uDC: { value: new T.Color(1, 1, 1) }, uLC: { value: new T.Color(1, 1, 1) }, uFranja: { value: 0 }, uAsp: { value: 1 }, uCentro: { value: new T.Vector2(0.5, 0.5) }, uIris: { value: 2 }, uT: LUZ.uT };
  constructor() {
    super(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, vertexShader: 'varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0);} ',
      fragmentShader: RUIDO + `varying vec2 vUv; uniform float uLineas,uPlanas,uDestello,uFranja,uAsp,uT,uIris; uniform vec3 uDC,uLC; uniform vec2 uCentro;
void main(){ vec4 c=vec4(0.0); vec2 p=vUv-uCentro; p.x*=uAsp; float r=length(p); float q=floor(uT*18.0);
 if(uLineas>0.0){ float a=atan(p.y,p.x)*22.0; float n=h(vec2(floor(a),q)); float g=abs(fract(a)-0.5)*2.0; float b=mix(0.95,0.34,uLineas)+n*0.3; if(n>0.42&&r>b&&g<smoothstep(b,b+0.7,r)*1.4) c=vec4(uLC,0.92); }
 if(uPlanas>0.0){ float y=vUv.y*46.0; float n=h(vec2(floor(y),3.0)); float s=fract(vUv.x*(0.5+n)+n*7.0+uT*(2.4+n*3.0)); float g=abs(fract(y)-0.5)*2.0; if(n>0.5&&s<0.55*uPlanas&&g<0.55*(1.0-s/0.6)) c=vec4(uLC,0.85); }
 float v=smoothstep(0.55,1.05,length((vUv-0.5)*vec2(1.15,1.1)))*0.34; c=mix(c,vec4(0.05,0.02,0.14,1.0),v*(1.0-c.a));
 if(uDestello>0.0){ float q2=uDestello+c.a*(1.0-uDestello); c=vec4((uDC*uDestello+c.rgb*c.a*(1.0-uDestello))/q2,q2); }
 float f=uFranja*0.1; if(vUv.y<f||vUv.y>1.0-f) c=vec4(0.03,0.02,0.08,1.0);
 if(uIris<1.9&&r>uIris) c=vec4(0.07,0.04,0.16,1.0);
 gl_FragColor=c; }` })); Object.assign(this.material.uniforms, this.u); this.frustumCulled = false; this.renderOrder = 99;
  }
}
