import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { LUZ, materiales } from './material';

/** Número fijo por índice: el decorado no cambia entre visitas. */
export const az = (i: number) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export interface Pieza { g: T.BufferGeometry; c: string; en?: [number, number, number]; giro?: [number, number, number]; esc?: number | [number, number, number]; brillo?: number; lustre?: number; grieta?: number; pincel?: number; liso?: boolean }

/** Junta muchas formas simples en una sola malla pintada con el mismo material de los personajes. */
export function arma(ps: Pieza[]): T.BufferGeometry {
  const gs = ps.map((p) => {
    let g = p.g.clone(); if (g.index) g = g.toNonIndexed();
    const m = new T.Matrix4().compose(new T.Vector3(...(p.en ?? [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...((p.giro ?? [0, 0, 0]).map((x) => (x * Math.PI) / 180) as [number, number, number]))), typeof p.esc === 'number' ? new T.Vector3(p.esc, p.esc, p.esc) : new T.Vector3(...(p.esc ?? [1, 1, 1])));
    const suave0 = g.attributes.normal.clone();
    if (!p.liso) g.computeVertexNormals();
    g.setAttribute('suave', suave0); g.applyMatrix4(m);
    const nm = new T.Matrix3().getNormalMatrix(m); (g.attributes.suave as T.BufferAttribute).applyNormalMatrix(nm);
    const n = g.attributes.position.count; const c = new T.Color(p.c);
    const col = new Uint8Array(n * 4); const dat = new Uint8Array(n * 4);
    const h = new T.Box3().setFromBufferAttribute(g.attributes.position as T.BufferAttribute); const al = Math.max(0.01, h.max.y - h.min.y);
    for (let i = 0; i < n; i++) {
      col.set([c.r * 255, c.g * 255, c.b * 255, (p.brillo ?? 0) * 255], i * 4);
      const k = (g.attributes.position.getY(i) - h.min.y) / al;
      dat.set([255 * (0.72 + 0.28 * Math.min(1, k * 2)), (p.grieta ?? 0) * 255, (p.lustre ?? 0.1) * 255, (p.pincel ?? 0.9) * 255], i * 4);
    }
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'suave'].includes(k)) g.deleteAttribute(k);
    g.setAttribute('colorB', new T.BufferAttribute(col, 4, true)); g.setAttribute('dato', new T.BufferAttribute(dat, 4, true));
    return g;
  });
  return mergeGeometries(gs)!;
}
/** Malla con contorno de tinta, lista para la escena. */
export function objeto(ps: Pieza[], o: { tinta?: boolean; sombra?: boolean; escala?: number; grieta?: string; grueso?: number } = {}): T.Group & { u: ReturnType<typeof materiales>['u'] } {
  const g = arma(ps); const m = materiales({ escala: o.escala ?? 0.2, grieta: o.grieta, grueso: o.grueso });
  const r = new T.Group() as T.Group & { u: typeof m.u };
  const a = new T.Mesh(g, m.piel); a.castShadow = o.sombra ?? true; a.receiveShadow = true; r.add(a);
  if (o.tinta ?? true) r.add(new T.Mesh(g, m.tinta));
  r.u = m.u; return r;
}
export const F = {
  caja: (w = 1, h = 1, d = 1) => new T.BoxGeometry(w, h, d).translate(0, h / 2, 0),
  cono: (r = 1, h = 1, n = 7) => new T.ConeGeometry(r, h, n).translate(0, h / 2, 0),
  cil: (a = 1, b = 1, h = 1, n = 12) => new T.CylinderGeometry(a, b, h, n).translate(0, h / 2, 0),
  bola: (r = 1, n = 2) => new T.IcosahedronGeometry(r, n),
  roca: (s: number, r = 1) => { const g = new T.IcosahedronGeometry(r, 1); const p = g.attributes.position; const vis = new Map<string, number>(); for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(2)},${p.getY(i).toFixed(2)},${p.getZ(i).toFixed(2)}`; if (!vis.has(k)) vis.set(k, 0.74 + 0.42 * az(s * 31 + vis.size)); const e = vis.get(k)!; p.setXYZ(i, p.getX(i) * e, p.getY(i) * e * 0.8, p.getZ(i) * e); } g.computeVertexNormals(); return g; },
  /** Montaña de aristas rotas. */
  monte: (s: number, r: number, h: number, n = 9) => { const g = new T.ConeGeometry(r, h, n, 4).translate(0, h / 2, 0); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) / h; if (y > 0.98 || y < 0.01) continue; const a = Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 10); const k = 0.72 + 0.6 * az(s + Math.round(y * 9) * 7 + a * 3); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return g; },
};

/** Cúpula de cielo pintada: degradado, sol o luna, nubes de anime y estrellas. */
export function cielo(o: { c: [string, string, string]; sol?: string; solEn?: [number, number]; solR?: number; nube?: string; nubeS?: string; nubes?: number; estrellas?: number; rayos?: number }): T.Mesh {
  const m = new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
    fragmentShader: `varying vec3 vP; uniform vec3 a,b,d,uSol,uNub,uNubS,uImpB; uniform vec2 uSE; uniform float uSR,uNN,uEs,uT,uRa,uImpacto;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return n(p)*0.55+n(p*2.1+3.0)*0.28+n(p*4.3+9.0)*0.17;}
void main(){ float y=vP.y; vec2 s=vec2(atan(vP.x,-vP.z),asin(y)); vec3 c=mix(d,b,smoothstep(-0.02,0.2,y)); c=mix(c,a,smoothstep(0.16,0.62,y));
 vec2 q=s-uSE; float r=length(q);
 if(uRa>0.0){ float g=step(0.5,fract(atan(q.y,q.x)*3.5+uT*0.03)); c=mix(c,mix(c,uSol,0.35),g*uRa*smoothstep(1.6,0.1,r)); }
 c=mix(c,uSol,(1.0-smoothstep(uSR,uSR*2.6,r))*0.35); c=mix(c,uSol,1.0-smoothstep(uSR*0.98,uSR,r));
 if(uEs>0.0){ vec2 g=floor(s*46.0); float e=h(g); vec2 f=fract(s*46.0)-0.5; if(e>0.93) c=mix(c,vec3(1.0),smoothstep(0.16*fract(e*77.0)+0.05,0.0,length(f))*uEs*(0.6+0.4*sin(uT*2.0+e*90.0))); }
 if(uNN>0.0){ vec2 p=vec2(s.x*2.2+uT*0.012,s.y*5.2); float k=fb(p*1.6); float base=smoothstep(0.02,0.1,y)*smoothstep(0.62,0.2,y); float t=1.0-uNN*0.62; float e=k*base; if(e>t){ float l=fb(p*1.6+vec2(-0.12,0.24)); vec3 z=mix(uNubS,uNub,step(l,k+0.02)); z=mix(z,mix(uNub,vec3(1.0),0.4),step(l+0.07,k)); c=mix(c,z,0.95);} }
 if(uImpacto>0.5) c=uImpB; gl_FragColor=vec4(c,1.0);} `,
    uniforms: { a: { value: new T.Color(o.c[0]) }, b: { value: new T.Color(o.c[1]) }, d: { value: new T.Color(o.c[2]) }, uSol: { value: new T.Color(o.sol ?? '#fff6d0') }, uSE: { value: new T.Vector2(...(o.solEn ?? [0.35, 0.3])) }, uSR: { value: o.solR ?? 0.08 }, uNub: { value: new T.Color(o.nube ?? '#ffffff') }, uNubS: { value: new T.Color(o.nubeS ?? '#c9c4ee') }, uNN: { value: o.nubes ?? 0.8 }, uEs: { value: o.estrellas ?? 0 }, uRa: { value: o.rayos ?? 0 } },
  });
  m.uniforms.uT = LUZ.uT; m.uniforms.uImpacto = LUZ.uImpacto; m.uniforms.uImpB = LUZ.uImpB;
  const e = new T.Mesh(new T.SphereGeometry(120, 32, 20), m); e.renderOrder = -5; e.frustumCulled = false;
  return e;
}
/** Líquido con espuma de caricatura: mar, lava o pantano. */
export function liquido(o: { hondo: string; claro: string; espuma: string; w: number; d: number; vel?: number; escala?: number }): T.Mesh {
  const m = new T.ShaderMaterial({
    vertexShader: 'varying vec3 vW; uniform float uT; void main(){ vec4 w=modelMatrix*vec4(position,1.0); w.y+=sin(w.x*0.8+uT*1.4)*0.05+cos(w.z*0.7+uT)*0.05; vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;} ',
    fragmentShader: `varying vec3 vW; uniform vec3 A,B,C,uNiebla,uImpA,uImpB; uniform vec2 uNieblaD; uniform float uT,uV,uE,uImpacto; vec2 h2(vec2 p){return fract(sin(vec2(dot(p,vec2(127.1,311.7)),dot(p,vec2(269.5,183.3))))*43758.5453);}
void main(){ vec2 p=vW.xz*uE; vec2 i=floor(p),f=fract(p); float d1=9.0,d2=9.0; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 g=vec2(float(x),float(y)); vec2 o=0.5+0.42*sin(uT*uV+6.2831*h2(i+g)); float e=length(g+o-f); if(e<d1){d2=d1;d1=e;}else if(e<d2)d2=e; }
 float k=d2-d1; vec3 c=mix(B,A,smoothstep(0.12,0.62,k)); c=mix(C,c,smoothstep(0.045,0.075,k)); float nb=smoothstep(uNieblaD.x,uNieblaD.y,length(cameraPosition-vW)); c=mix(c,uNiebla,nb); if(uImpacto>0.5)c=uImpB; gl_FragColor=vec4(c,1.0);} `,
    uniforms: { A: { value: new T.Color(o.hondo) }, B: { value: new T.Color(o.claro) }, C: { value: new T.Color(o.espuma) }, uV: { value: o.vel ?? 0.9 }, uE: { value: o.escala ?? 0.55 } },
  });
  for (const k of ['uT', 'uNiebla', 'uNieblaD', 'uImpacto', 'uImpA', 'uImpB'] as const) m.uniforms[k] = LUZ[k];
  const e = new T.Mesh(new T.PlaneGeometry(o.w, o.d, 40, 24).rotateX(-Math.PI / 2), m); return e;
}
