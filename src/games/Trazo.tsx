import { useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { usePerfil } from '../core/estado';
import { LETRAS } from '../data/trazos-letras';
import { estrella, Particulas } from '../scenes/particulas';
import type { PropsJuego } from './comun';
import { PIZARRA, pintar, salpicar, type Punto } from './pinceles';

const PASO = 2.4;
/** Tolerancia del dedo en unidades de letra: muy amplia a propósito. */
const TOLERA = 19;
/** Cuánto puede adelantarse el dedo sobre el camino, para no saltarse curvas. */
const ADELANTO = 13;

interface Trazado { ps: Punto[] }
function preparar(texto: string): { trazos: Trazado[]; w: number; y0: number; y1: number } {
  const camino = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  const trazos: Trazado[] = [];
  let x = 0;
  let y0 = 4;
  let y1 = 106;
  for (const ch of texto) {
    const L = LETRAS[ch];
    if (!L) continue;
    for (const d of L.t) {
      camino.setAttribute('d', d);
      const largo = camino.getTotalLength();
      const n = Math.max(1, Math.round(largo / PASO));
      const ps: Punto[] = [];
      for (let i = 0; i <= n; i++) {
        const q = camino.getPointAtLength((largo * i) / n);
        ps.push([q.x + x, q.y]);
        y0 = Math.min(y0, q.y - 8);
        y1 = Math.max(y1, q.y + 8);
      }
      trazos.push({ ps });
    }
    x += L.w + 10;
  }
  return { trazos, w: x - 10, y0, y1 };
}

/** Trazo Mágico: sigue el camino con el dedo. Salirse no se castiga, solo no avanza. */
export function Trazo({ reto, tema, onAcierto }: PropsJuego<'trazo'>) {
  const mayus = usePerfil()?.mayusculas ?? true;
  const texto = (reto.caso === 'preferido') === mayus ? reto.texto.toLocaleUpperCase('es-MX') : reto.texto;
  const datos = useMemo(() => preparar(texto), [texto]);
  const ref = useRef<HTMLCanvasElement>(null);
  const [hecho, setHecho] = useState(false);
  const avisar = useRef(onAcierto);
  avisar.current = onAcierto;

  useEffect(() => {
    const cv = ref.current!;
    const c = cv.getContext('2d')!;
    const { trazos, w, y0, y1 } = datos;
    const estilo = PIZARRA[tema.pincel];
    const ps = new Particulas(160);
    let W = 1;
    let H = 1;
    let k = 1;
    let ox = 0;
    let oy = 0;
    let actual = 0;
    let avance = 0;
    let dedo: Punto | null = null;
    let t = 0;
    let quieto = 0;
    let demo = -1;
    let sinAvance = 0;
    let demos = 0;
    let fin = -1;
    let raf = 0;
    let previo = performance.now();
    let aviso: ReturnType<typeof setTimeout> | undefined;

    const obs = new ResizeObserver(([e]) => {
      W = e.contentRect.width;
      H = e.contentRect.height;
      const d = Math.min(devicePixelRatio, 2.5);
      cv.width = Math.round(W * d);
      cv.height = Math.round(H * d);
      k = Math.min((W - 50) / (w + 24), (H - 24) / (y1 - y0 + 16)) * d;
      ox = (W * d - w * k) / 2;
      oy = (H * d - (y1 - y0) * k) / 2 - y0 * k;
    });
    obs.observe(cv);
    const aLetra = (e: PointerEvent): Punto => {
      const b = cv.getBoundingClientRect();
      const d = cv.width / b.width;
      return [((e.clientX - b.left) * d - ox) / k, ((e.clientY - b.top) * d - oy) / k];
    };
    const cerca = (a: Punto, b: Punto, r: number) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r;

    const avanzar = (p: Punto) => {
      if (actual >= trazos.length) return;
      const s = trazos[actual].ps;
      const antes = avance;
      let mejor = -1;
      for (let i = Math.floor(avance); i <= Math.min(s.length - 1, avance + ADELANTO); i++) if (cerca(s[i], p, TOLERA)) mejor = i;
      if (mejor > avance || (s.length <= 3 && mejor >= 0)) {
        avance = Math.max(mejor, avance);
        quieto = 0;
        demo = -1;
        sinAvance = 0;
        if (Math.floor(avance / 5) !== Math.floor(antes / 5)) { fx.trazo(avance / s.length); tacto.leve(); }
        salpicar(ps, tema.pincel, s[Math.floor(avance)][0], s[Math.floor(avance)][1]);
      }
      // El final se da por bueno un poquito antes, para dedos impacientes
      if (avance >= s.length - 3 || s.length <= 3 && mejor >= 0) {
        const z = s[s.length - 1];
        ps.emitir(12, z[0], z[1], { f: 'estrella', vel: 130, tam: 6, g: 160 });
        fx.encaja();
        tacto.medio();
        actual++;
        avance = 0;
        dedo = null;
        if (actual >= trazos.length) {
          fin = 0;
          setHecho(true);
          for (let i = 0; i < 5; i++) ps.emitir(9, (w * (i + 0.5)) / 5, 55, { f: 'estrella', vel: 210, tam: 7, g: 200 });
          aviso = setTimeout(() => avisar.current(demos < 2), 800);
        }
      }
    };
    const baja = (e: PointerEvent) => {
      if (fin >= 0) return;
      cv.setPointerCapture(e.pointerId);
      const p = aLetra(e);
      const s = trazos[actual].ps;
      quieto = 0;
      if (cerca(p, s[Math.floor(avance)], TOLERA * 1.5) || cerca(p, s[Math.min(s.length - 1, Math.floor(avance) + 8)], TOLERA)) {
        dedo = p;
        fx.toma();
        avanzar(p);
      } else {
        // Empezó en otro lado: se muestra el camino con cariño
        fx.suave();
        if (++sinAvance >= 2) { demo = 0; demos++; sinAvance = 0; void decir([{ voz: 'Empieza en la estrella grande' }]); }
      }
    };
    const mueve = (e: PointerEvent) => {
      if (!dedo) return;
      const juntos = e.getCoalescedEvents?.() ?? [];
      for (const q of juntos.length ? juntos : [e]) { if (!dedo) break; dedo = aLetra(q); avanzar(dedo); }
    };
    const sube = () => { dedo = null; };
    cv.addEventListener('pointerdown', baja);
    cv.addEventListener('pointermove', mueve);
    cv.addEventListener('pointerup', sube);
    cv.addEventListener('pointercancel', sube);

    const flecha = (x: number, y: number, a: number, r: number) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.beginPath();
      c.moveTo(r, 0);
      c.lineTo(-r * 0.7, -r * 0.85);
      c.lineTo(-r * 0.25, 0);
      c.lineTo(-r * 0.7, r * 0.85);
      c.closePath();
      c.fill();
      c.restore();
    };
    const paso = (ahora: number) => {
      const dt = Math.min(0.05, (ahora - previo) / 1000);
      previo = ahora;
      t += dt;
      if (fin >= 0) fin += dt;
      else if (!dedo) quieto += dt;
      if (quieto > 5 && demo < 0 && fin < 0) { demo = 0; quieto = 0; }
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      // Renglones escolares
      c.strokeStyle = estilo.renglon;
      c.lineWidth = 1.4 * k;
      [[10, []], [44, [5, 6]], [100, []]].forEach(([y, guion]) => {
        c.setLineDash((guion as number[]).map((q) => q * k));
        c.beginPath();
        c.moveTo(0, oy + (y as number) * k);
        c.lineTo(cv.width, oy + (y as number) * k);
        c.stroke();
      });
      c.setLineDash([]);
      const bota = fin >= 0 ? 1 + 0.09 * Math.sin(Math.min(1, fin * 2.2) * Math.PI) : 1;
      c.setTransform(k * bota, 0, 0, k * (2 - bota), ox - (w / 2) * k * (bota - 1), oy + 100 * k * (bota - 1));
      c.lineCap = c.lineJoin = 'round';
      // Riel completo de la letra
      for (const s of trazos) {
        c.strokeStyle = estilo.riel;
        c.lineWidth = 21;
        c.beginPath();
        s.ps.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
        c.stroke();
      }
      trazos.slice(0, actual).forEach((s) => pintar(c, tema.pincel, s.ps, t));
      if (actual < trazos.length) {
        const s = trazos[actual].ps;
        const i0 = Math.floor(avance);
        // Estrellas guía por recorrer
        for (let i = i0 + 6; i < s.length; i += 6) {
          c.fillStyle = estilo.guia;
          c.globalAlpha = 0.9;
          estrella(c, s[i][0], s[i][1], 3.2 + Math.sin(t * 5 - i * 0.35) * 0.9);
        }
        c.globalAlpha = 1;
        if (avance > 0 || dedo) pintar(c, tema.pincel, s.slice(0, i0 + 1), t);
        const [x, y] = s[i0];
        const q = s[Math.min(s.length - 1, i0 + 5)];
        const a = Math.atan2(q[1] - y, q[0] - x);
        // Punto de partida: estrella grande con flecha de dirección
        const r = 10 + Math.sin(t * 5) * 1.3;
        c.fillStyle = 'rgba(255,224,102,.45)';
        c.beginPath();
        c.arc(x, y, r + 5, 0, 6.3);
        c.fill();
        c.fillStyle = '#ffc72e';
        c.strokeStyle = '#fff';
        c.lineWidth = 2;
        estrella(c, x, y, r + 1);
        c.stroke();
        if (s.length > 3) { c.fillStyle = '#e8453c'; const z = s[Math.min(s.length - 1, i0 + 9)]; flecha(z[0], z[1], a, 6.5); }
        // Demostración: un dedito fantasma recorre el camino
        if (demo >= 0) {
          demo += dt * 34;
          const j = i0 + Math.floor(demo);
          if (j >= s.length + 8) demo = -1;
          else {
            const [gx, gy] = s[Math.min(s.length - 1, j)];
            c.globalAlpha = 0.5;
            pintar(c, tema.pincel, s.slice(i0, Math.min(s.length, j + 1)), t);
            c.globalAlpha = 0.95;
            c.fillStyle = '#fff';
            c.strokeStyle = '#2b2350';
            c.lineWidth = 2;
            c.beginPath();
            c.moveTo(gx - 1, gy - 1);
            c.quadraticCurveTo(gx + 3, gy - 6, gx + 7, gy + 1);
            c.lineTo(gx + 13, gy + 11);
            c.quadraticCurveTo(gx + 26, gy + 10, gx + 26, gy + 24);
            c.lineTo(gx + 14, gy + 32);
            c.quadraticCurveTo(gx + 2, gy + 26, gx - 1, gy - 1);
            c.fill();
            c.stroke();
            c.globalAlpha = 1;
          }
        }
      }
      ps.paso(dt);
      ps.dibujar(c);
      raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    if (import.meta.env.DEV) {
      // Permite que la prueba automática trace como un dedo de verdad
      (cv as unknown as { camino: () => Punto[][] }).camino = () => {
        const b = cv.getBoundingClientRect();
        const d = cv.width / b.width;
        return trazos.slice(actual).map((s) => s.ps.map(([x, y]) => [b.left + (x * k + ox) / d, b.top + (y * k + oy) / d]));
      };
    }
    return () => { cancelAnimationFrame(raf); clearTimeout(aviso); obs.disconnect(); cv.removeEventListener('pointerdown', baja); cv.removeEventListener('pointermove', mueve); cv.removeEventListener('pointerup', sube); cv.removeEventListener('pointercancel', sube); };
  }, [datos, tema]);

  const f = PIZARRA[tema.pincel].fondo;
  return (
    <div className="h-full w-full overflow-hidden rounded-[32px]" style={{ background: `linear-gradient(${f[0]}, ${f[1]})`, boxShadow: 'inset 0 0 0 6px rgba(255,255,255,.85), 0 10px 24px rgba(20,10,60,.25)' }}>
      <canvas ref={ref} data-trazo={hecho ? 'hecho' : 'si'} className="block h-full w-full" style={{ touchAction: 'none' }} role="img" aria-label={`Traza ${texto}`} />
    </div>
  );
}
