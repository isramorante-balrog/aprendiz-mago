import * as T from 'three';
import { LUZ } from './material';

const GIRO = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;

/** Puerta mágica: remolino de tinta con un aro de chispas. Mira hacia +z. */
export class Portal extends T.Mesh<T.PlaneGeometry, T.ShaderMaterial> {
  constructor(a: string, b: string) {
    super(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, side: T.DoubleSide,
      vertexShader: 'varying vec2 v; void main(){ v=uv*2.0-1.0; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} ',
      fragmentShader: `${GIRO} varying vec2 v; uniform float uT; uniform vec3 A,B; void main(){ float r=length(v); float a=atan(v.y,v.x); float o=0.9+0.05*sin(a*9.0+uT*5.0)+0.04*n2(vec2(a*3.0,uT*3.0)); if(r>o) discard;
 float s=fract(a*0.4775*2.0+log(r+0.04)*1.5+uT*0.9); vec3 c=mix(A,B,step(0.5,s)); c=mix(c,A*0.6,step(0.86,s)); c=mix(c,vec3(1.0),step(s,0.12)*step(0.2,r)); c=mix(vec3(1.0,0.98,0.86),c,smoothstep(0.16,0.2,r+0.03*sin(uT*9.0)));
 float e=o-r; if(e<0.2) c=mix(vec3(1.0,0.86,0.36),vec3(1.0),step(0.07,e)*step(e,0.13)); if(e<0.035) c=vec3(0.12,0.07,0.22); gl_FragColor=vec4(c,1.0);} `,
      uniforms: { A: { value: new T.Color(a) }, B: { value: new T.Color(b) } } }));
    this.material.uniforms.uT = LUZ.uT; this.visible = false;
  }
  tinte(a: string, b: string) { (this.material.uniforms.A.value as T.Color).set(a); (this.material.uniforms.B.value as T.Color).set(b); }
}

/** Túnel por el que se viaja entre mundos; se recorre hacia +x. */
export class Tunel extends T.Mesh<T.CylinderGeometry, T.ShaderMaterial> {
  constructor() {
    super(new T.CylinderGeometry(3.6, 3.6, 90, 40, 1, false).rotateZ(Math.PI / 2) as T.CylinderGeometry, new T.ShaderMaterial({ side: T.BackSide,
      vertexShader: 'varying vec2 v; varying vec3 p; void main(){ v=uv; vec4 w=modelMatrix*vec4(position,1.0); p=w.xyz; gl_Position=projectionMatrix*viewMatrix*w;} ',
      fragmentShader: `${GIRO} varying vec2 v; varying vec3 p; uniform float uT; uniform vec3 A,B; void main(){ float d=length(cameraPosition-p); float x=v.y*26.0+uT*7.0; float s=fract(v.x*3.0+x*0.23); vec3 c=mix(A,B,smoothstep(0.48,0.5,s)); c=mix(c,A*0.62,step(0.9,s));
 float l=floor(v.x*44.0); float k=fract(v.y*3.0+uT*(0.8+h(vec2(l,2.0)))+h(vec2(l,7.0))); float g=abs(fract(v.x*44.0)-0.5); if(h(vec2(l,1.0))>0.55&&k<0.2&&g<0.28*(1.0-k/0.2)) c=mix(vec3(1.0),vec3(1.0,0.9,0.5),step(0.6,h(vec2(l,4.0))));
 c=mix(c,vec3(1.0,0.98,0.88),smoothstep(22.0,46.0,d)); gl_FragColor=vec4(c,1.0);} `,
      uniforms: { A: { value: new T.Color('#5a3fd0') }, B: { value: new T.Color('#a06cf0') } } }));
    this.material.uniforms.uT = LUZ.uT; this.visible = false; this.frustumCulled = false;
  }
  tinte(a: string, b: string) { (this.material.uniforms.A.value as T.Color).set(a); (this.material.uniforms.B.value as T.Color).set(b); }
}

/** Letra gorda con orilla de tinta que siempre mira a la cámara. */
export function letra3(q: string, color: string): T.Sprite {
  const l = document.createElement('canvas'); l.width = l.height = 256; const c = l.getContext('2d')!;
  c.font = '700 190px Fredoka'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.strokeStyle = '#24154a'; c.lineWidth = 44; c.strokeText(q, 128, 138); c.lineWidth = 26; c.strokeStyle = '#ffffff'; c.strokeText(q, 128, 134);
  c.fillStyle = color; c.fillText(q, 128, 134);
  c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.28; c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(108, 70, 130, 58, -0.2, 0, 6.3); c.fill();
  const x = new T.CanvasTexture(l); x.anisotropy = 4;
  return new T.Sprite(new T.SpriteMaterial({ map: x, transparent: true, depthWrite: false }));
}
