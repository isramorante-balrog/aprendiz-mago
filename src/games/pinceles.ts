import { estrella, type Particulas } from '../scenes/particulas';
import type { InfoTema } from '../scenes/temas';

export type Punto = [x: number, y: number];
export type Pincel = InfoTema['pincel'];
/** Color de la pizarra y de la guía para que cada pincel luzca. */
export const PIZARRA: Record<Pincel, { fondo: [string, string]; riel: string; guia: string; renglon: string }> = {
  llanta: { fondo: ['#ffe9bd', '#f3cf8e'], riel: 'rgba(255,255,255,.85)', guia: '#f0962e', renglon: 'rgba(160,100,40,.28)' },
  huellas: { fondo: ['#e6f3c4', '#bfdc92'], riel: 'rgba(255,255,255,.8)', guia: '#4c9a3f', renglon: 'rgba(60,110,40,.28)' },
  laser: { fondo: ['#26305e', '#182046'], riel: 'rgba(140,170,255,.26)', guia: '#ffe066', renglon: 'rgba(140,170,255,.25)' },
  estrellas: { fondo: ['#3a2a78', '#1d1650'], riel: 'rgba(200,180,255,.26)', guia: '#ffe066', renglon: 'rgba(200,180,255,.25)' },
  fuego: { fondo: ['#4a2347', '#2b1536'], riel: 'rgba(255,190,150,.26)', guia: '#ffe066', renglon: 'rgba(255,190,150,.25)' },
};

function linea(c: CanvasRenderingContext2D, ps: Punto[], ancho: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = ancho;
  c.beginPath();
  ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (ps.length === 1) c.lineTo(ps[0][0] + 0.1, ps[0][1]);
  c.stroke();
}
/** Recorre el trazo cada `paso` unidades con posición y ángulo. */
function cada(ps: Punto[], paso: number, f: (x: number, y: number, a: number, i: number) => void) {
  let falta = paso * 0.5;
  let n = 0;
  if (ps.length < 3) { f(ps[0][0], ps[0][1], 0, 0); return; }
  for (let i = 1; i < ps.length; i++) {
    const [x0, y0] = ps[i - 1];
    const [x1, y1] = ps[i];
    const d = Math.hypot(x1 - x0, y1 - y0);
    falta -= d;
    if (falta <= 0) { f(x1, y1, Math.atan2(y1 - y0, x1 - x0), n++); falta += paso; }
  }
}
/** Pinta un tramo con el pincel de la temática. Ancho base: 15 unidades. */
export function pintar(c: CanvasRenderingContext2D, pincel: Pincel, ps: Punto[], t: number) {
  if (!ps.length) return;
  c.lineCap = c.lineJoin = 'round';
  switch (pincel) {
    case 'llanta':
      linea(c, ps, 16, '#3a3446');
      linea(c, ps, 11, '#57506a');
      cada(ps, 5, (x, y, a) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.strokeStyle = '#26212f';
        c.lineWidth = 1.7;
        c.beginPath();
        c.moveTo(-1.6, -7);
        c.lineTo(1.4, 0);
        c.lineTo(-1.6, 7);
        c.stroke();
        c.restore();
      });
      break;
    case 'huellas':
      linea(c, ps, 15, 'rgba(120,170,70,.55)');
      cada(ps, 9, (x, y, a, i) => {
        c.save();
        c.translate(x, y);
        c.rotate(a);
        c.translate(0, i % 2 ? 3.6 : -3.6);
        c.fillStyle = '#2c6b35';
        c.beginPath();
        c.ellipse(-1.4, 0, 3, 2.6, 0, 0, 6.3);
        [-0.6, 0, 0.6].forEach((q) => { c.moveTo(4, 0); c.ellipse(2.6 * Math.cos(q), 3 * Math.sin(q) * 1.1, 2.5, 1.1, q, 0, 6.3); });
        c.fill();
        c.restore();
      });
      break;
    case 'laser':
      linea(c, ps, 19 + Math.sin(t * 11) * 1.6, 'rgba(70,200,255,.22)');
      linea(c, ps, 13, 'rgba(70,200,255,.5)');
      linea(c, ps, 8, '#7ff0ff');
      linea(c, ps, 3.4, '#fff');
      break;
    case 'estrellas':
      linea(c, ps, 17, 'rgba(190,140,255,.3)');
      linea(c, ps, 10, '#b58cf7');
      linea(c, ps, 5, '#e9d8ff');
      cada(ps, 8, (x, y, _a, i) => {
        c.fillStyle = i % 3 ? '#fff3a8' : '#8ff0ff';
        estrella(c, x + Math.sin(i * 5.3) * 5, y + Math.cos(i * 3.7) * 5, 2.4 + Math.sin(t * 5 + i * 1.7) * 1.1, i);
      });
      break;
    case 'fuego':
      linea(c, ps, 18 + Math.sin(t * 17) * 1.4, 'rgba(255,90,40,.4)');
      linea(c, ps, 13, '#f2542d');
      linea(c, ps, 8.5, '#ff9a2e');
      linea(c, ps, 4, '#ffe98a');
      cada(ps, 7, (x, y, _a, i) => {
        const h = 6 + Math.sin(t * 13 + i * 2.1) * 3;
        c.fillStyle = i % 2 ? '#ff9a2e' : '#ffcf4a';
        c.beginPath();
        c.moveTo(x - 2.8, y - 2);
        c.quadraticCurveTo(x - 2, y - h * 0.8, x + Math.sin(t * 9 + i) * 2, y - 4 - h);
        c.quadraticCurveTo(x + 2.4, y - h * 0.7, x + 2.8, y - 2);
        c.fill();
      });
      break;
  }
}
/** Chispas que suelta la punta al avanzar. */
export function salpicar(ps: Particulas, pincel: Pincel, x: number, y: number) {
  const o = {
    llanta: { f: 'humo', c: ['#c9ae86', '#e2cda6'], vel: 60, tam: 4, vida: 0.6 },
    huellas: { f: 'tierra', c: ['#7a5a35', '#5f9a3e'], vel: 110, tam: 2.4, vida: 0.5 },
    laser: { f: 'chispa', c: ['#7ff0ff', '#fff'], vel: 150, tam: 2.6, vida: 0.45, g: 100 },
    estrellas: { f: 'estrella', c: ['#fff3a8', '#8ff0ff', '#ffb3e6'], vel: 90, tam: 5, vida: 0.9, g: 60 },
    fuego: { f: 'chispa', c: ['#ffcf4a', '#ff7a2e'], vel: 90, tam: 4, vida: 0.6, g: -160 },
  }[pincel] as Parameters<Particulas['emitir']>[3];
  ps.emitir(2, x, y, o);
}
