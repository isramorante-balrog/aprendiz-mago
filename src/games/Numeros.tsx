import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { digo, type RetoNum } from '../core/numeros';
import { Despegue, DURA_DESPEGUE } from '../scenes/despegue';
import { EscenaCanvas } from '../scenes/EscenaCanvas';
import type { InfoTema } from '../scenes/temas';
import { Arte } from '../ui/Arte';
import { Boton, chispear, chispearEn } from '../ui/basicos';
import { useVentana } from '../ui/util';
import { useDespues, useIntentos } from './comun';
import { Trazo } from './Trazo';

type De<M extends RetoNum['m']> = Extract<RetoNum, { m: M }>;
interface Props<M extends RetoNum['m']> { r: De<M>; onAcierto: (alPrimero: boolean) => void }

const TINTAS = ['#2f7fe0', '#e6503a', '#2f9e55', '#8a4fc4'];
/** Color de cada lugar: unidades, decenas, centenas y millares. */
export const LUGAR: Record<number, { nombre: string; color: string; claro: string; oscuro: string }> = {
  1: { nombre: 'unidades', color: '#ffb52e', claro: '#ffe08a', oscuro: '#c77a08' }, 10: { nombre: 'decenas', color: '#3f9ff0', claro: '#a8d8ff', oscuro: '#1f62b0' },
  100: { nombre: 'centenas', color: '#4cc06a', claro: '#b0f0b8', oscuro: '#238040' }, 1000: { nombre: 'millares', color: '#e8609a', claro: '#ffc0dc', oscuro: '#a82a62' },
};

/** Bloque de base diez: cubito, barra de diez, placa de cien o cubo de mil. */
export function Bloque({ v, className = '', style }: { v: number; className?: string; style?: React.CSSProperties }) {
  const { color, claro, oscuro } = LUGAR[v]; const t = { fill: color, stroke: oscuro, strokeWidth: 1.6, strokeLinejoin: 'round' as const };
  if (v === 1) return <svg viewBox="0 0 26 26" className={className} style={style} aria-hidden><path d="M2 8L8 2H24V18L18 24H2Z" {...t} /><path d="M2 8L8 2H24L18 8Z" fill={claro} /><path d="M2 8H18V24M18 8L24 2" fill="none" stroke={oscuro} strokeWidth="1.6" /></svg>;
  if (v === 10) return <svg viewBox="0 0 26 106" preserveAspectRatio="xMidYMax meet" className={className} style={style} aria-hidden><path d="M2 8L8 2H24V98L18 104H2Z" {...t} /><path d="M2 8L8 2H24L18 8Z" fill={claro} /><path d={`M18 8L24 2M18 8V104${Array.from({ length: 9 }, (_, i) => `M2 ${17.6 + i * 9.6}H18L24 ${11.6 + i * 9.6}`).join('')}`} fill="none" stroke={oscuro} strokeWidth="1.3" /></svg>;
  const mil = v === 1000; const f = mil ? 26 : 8; const L = 100;
  return <svg viewBox={`0 0 ${L + f + 4} ${L + f + 4}`} className={className} style={style} aria-hidden><path d={`M2 ${2 + f}L${2 + f} 2H${L + f + 2}V${L + 2}L${L + 2} ${L + f + 2}H2Z`} {...t} strokeWidth="2.4" /><path d={`M2 ${2 + f}L${2 + f} 2H${L + f + 2}L${L + 2} ${2 + f}Z`} fill={claro} /><path d={`M${L + 2} ${2 + f}L${L + f + 2} 2M2 ${2 + f}H${L + 2}V${L + f + 2}${Array.from({ length: 9 }, (_, i) => `M${12 + i * 10} ${2 + f}V${L + f + 2}M2 ${12 + f + i * 10}H${L + 2}${mil ? `L${L + f + 2} ${12 + i * 10}M${12 + i * 10} ${2 + f}L${12 + f + i * 10} 2` : ''}`).join('')}`} fill="none" stroke={oscuro} strokeWidth="1.3" /></svg>;
}
/** Un número ya armado con sus bloques, agrupado por lugar. */
function Bloques({ n, alto = 30 }: { n: number; alto?: number }) {
  const s = [1000, 100, 10, 1].map((v) => [v, Math.floor(n / v) % 10] as const).filter(([, k]) => k);
  return (
    <div className="flex max-w-full items-end justify-center gap-[3cqmin]">
      {s.map(([v, k]) => (
        <div key={v} className={v === 10 ? 'flex items-end gap-[.5cqmin]' : 'grid gap-[.6cqmin]'} style={v === 10 ? undefined : { gridTemplateColumns: `repeat(${v === 1 ? Math.min(2, k) : s.length > 2 ? Math.min(2, k) : Math.min(3, k)}, auto)` }}>
          {Array.from({ length: k }, (_, i) => <Bloque key={i} v={v} className="a-brotar" style={{ height: `${alto * (v === 10 ? 1 : v === 1 ? 0.215 : k > 6 ? 0.3 : k > 4 ? 0.34 : k > 2 ? 0.46 : 0.62)}cqmin`, animationDelay: `${i * 30}ms` }} />)}
        </div>
      ))}
    </div>
  );
}

/** Tarjetas con números para contestar. */
function Opciones({ xs, n, onBien, repite, apagado }: { xs: number[]; n: number; onBien: (alPrimero: boolean) => void; repite: De<'cual'>['repite']; apagado?: boolean }) {
  const { fallo, ayuda, alPrimero } = useIntentos(repite); const [malas, setMalas] = useState<number[]>([]); const [lista, setLista] = useState(false); const despues = useDespues(); const espera = useRef(false);
  const largo = Math.max(...xs.map((x) => String(x).length));
  const toca = (x: number, el: HTMLElement) => {
    if (lista || espera.current) return;
    if (x === n) { setLista(true); fx.encaja(); tacto.medio(); chispearEn(el, 22); void decir(digo(n)); return despues(950, () => onBien(alPrimero)); }
    espera.current = true; despues(1200, () => { espera.current = false; }); setMalas((m) => [...m, x]); fallo();
  };
  return (
    <div className={`flex w-full flex-wrap items-stretch justify-center gap-[3cqmin] transition-opacity ${apagado ? 'pointer-events-none opacity-30' : ''}`}>
      {xs.map((x, i) => {
        const mala = malas.includes(x);
        return <button key={x} type="button" data-num={x} disabled={mala} aria-label={String(x)} onClick={(e) => toca(x, e.currentTarget)} className={`carta lee flex items-center justify-center tabular-nums transition-transform active:scale-95 ${mala ? 'a-sacudir' : 'a-brotar'} ${ayuda && x === n ? 'a-brillar' : ''} ${lista && x === n ? 'scale-110' : ''}`}
          style={{ color: TINTAS[i % 4], animationDelay: `${i * 70}ms`, opacity: mala ? 0.35 : 1, minWidth: 'max(76px, 24cqmin)', minHeight: 'max(72px, 21cqmin)', padding: '0 3cqmin', fontSize: `min(${largo > 3 ? 12 : largo > 2 ? 14 : 17}cqmin, ${78 / xs.length / largo}cqw)` }}>{x}</button>;
      })}
    </div>
  );
}

/** Cosas acomodadas en filas de cinco, que es como mejor se cuentan. */
function Monton({ n, arte, tocadas, onTocar, W, H, tachadas = 0, max = 5, marca }: { n: number; arte: string; tocadas?: number[]; onTocar?: (i: number, el: HTMLElement) => void; /** Espacio disponible, en centésimas del tablero. */ W: number; H: number; tachadas?: number; max?: number; /** Número que lleva cada cosa ya contada, o -1. */ marca?: (i: number) => number }) {
  const cols = Math.min(max, n) || 1; const filas = Math.ceil(n / cols); const lado = `min(${(W / cols - 1.4).toFixed(1)}cqw, ${(H / filas - 1.4).toFixed(1)}cqh, 32cqmin)`; const Cosa = onTocar ? 'button' : 'span';
  return (
    <span className="grid place-content-center gap-[1cqmin]" style={{ gridTemplateColumns: `repeat(${cols}, auto)`, ['--l' as string]: lado }}>
      {Array.from({ length: n }, (_, i) => {
        const k = marca ? marca(i) : tocadas?.indexOf(i) ?? -1; const va = i >= n - tachadas;
        return (
          <Cosa key={i} type={onTocar && 'button'} tabIndex={onTocar && -1} data-cosa={i} aria-label={onTocar && arte} onClick={onTocar && ((e: React.MouseEvent<HTMLElement>) => onTocar(i, e.currentTarget))} className="a-brotar relative block rounded-2xl transition-transform active:scale-90" style={{ width: 'var(--l)', height: 'var(--l)', animationDelay: `${i * 35}ms`, opacity: va ? 0.34 : 1 }}>
            <Arte id={arte} vivo={!va} className={`h-full w-full ${k >= 0 ? 'scale-90' : ''}`} />
            {va && <svg viewBox="0 0 40 40" className="absolute inset-0 h-full w-full" aria-hidden><path d="M6 34L34 6" stroke="#e6344a" strokeWidth="5" strokeLinecap="round" /></svg>}
            {k >= 0 && <span className="a-brotar absolute -right-[6%] -top-[6%] flex items-center justify-center rounded-full bg-uva font-bold text-white shadow" style={{ width: 'max(24px, calc(var(--l) * .42))', height: 'max(24px, calc(var(--l) * .42))', fontSize: 'max(15px, calc(var(--l) * .28))' }}>{k + 1}</span>}
          </Cosa>
        );
      })}
    </span>
  );
}
const CAJA = 'flex h-full w-full flex-col items-center justify-evenly gap-2';
/** Va diciendo la cuenta con cada toque. */
function useCuenta() {
  const [ts, setTs] = useState<number[]>([]);
  return { ts, toca: (i: number, el: HTMLElement) => { if (ts.includes(i)) return; const k = [...ts, i]; setTs(k); fx.gota(); tacto.leve(); chispearEn(el, 6); void decir(digo(k.length)); } };
}

function Contar({ r, onAcierto }: Props<'contar'>) {
  const { ts, toca } = useCuenta();
  return <div className={CAJA}><div className="carta px-[4cqmin] py-[2.5cqmin]"><Monton n={r.n} arte={r.arte} tocadas={ts} onTocar={toca} W={86} H={44} /></div><Opciones xs={r.opciones} n={r.n} repite={r.repite} onBien={onAcierto} /></div>;
}

/** Dar justo la cantidad que se pide: la prueba de que ya sabe contar. */
function Junta({ r, onAcierto }: Props<'junta'>) {
  const total = Math.min(12, r.n + 3); const [en, setEn] = useState<number[]>([]); const { fallo, ayuda, alPrimero } = useIntentos(r.repite); const [lista, setLista] = useState(false); const despues = useDespues(); const canasta = useRef(null);
  const toca = (i: number) => { if (lista) return; const ya = en.includes(i); const k = ya ? en.filter((x) => x !== i) : [...en, i]; setEn(k); tacto.leve(); (ya ? fx.pop : fx.gota)(); if (k.length) void decir(digo(k.length)); };
  const revisa = () => { if (lista) return; if (en.length === r.n) { setLista(true); fx.encaja(); tacto.medio(); chispearEn(canasta.current, 30); despues(700, () => onAcierto(alPrimero)); } else fallo([{ voz: en.length > r.n ? 'Hay de más' : 'Faltan algunos' }]); };
  const cosa = (i: number, d: string) => <button key={i} type="button" data-cosa={i} aria-label={r.arte} onClick={() => toca(i)} className="a-brotar transition-transform active:scale-90" style={{ width: d, height: d, minWidth: 44, minHeight: 44 }}><Arte id={r.arte} vivo className="h-full w-full" /></button>;
  return (
    <div className={CAJA}>
      <div className="flex w-full items-center justify-center gap-[3cqmin]">
        <span className="lee rounded-3xl bg-white/90 px-[4cqmin] text-uva" style={{ fontSize: '17cqmin', lineHeight: 1.2 }}>{r.n}</span>
        <div className="flex max-w-[72cqw] flex-wrap items-center justify-center gap-[.5cqmin]">{Array.from({ length: total }, (_, i) => (en.includes(i) ? <span key={i} style={{ width: 'min(13cqw, 17cqh)', height: 'min(13cqw, 17cqh)', minWidth: 44, minHeight: 44 }} /> : cosa(i, 'min(13cqw, 17cqh)')))}</div>
      </div>
      <div className="flex w-full items-center justify-center gap-[3cqmin]">
        <div ref={canasta} data-canasta className={`relative flex flex-wrap content-center items-center justify-center rounded-b-[40px] rounded-t-xl border-[5px] border-[#8a5426] px-[2cqmin] py-[1.5cqmin] ${ayuda ? 'a-brillar' : ''}`} style={{ width: '66cqmin', minHeight: '29cqmin', background: 'repeating-linear-gradient(90deg, #d99a55 0 14px, #c98644 14px 28px)', boxShadow: 'inset 0 10px 0 rgba(80,40,10,.25), 0 8px 0 #7a4a20' }}>
          {en.map((i) => cosa(i, 'min(11.6cqw, 15cqh)'))}
          {ayuda && <span className="absolute -right-3 -top-4 flex h-12 min-w-12 items-center justify-center rounded-full bg-uva px-2 text-2xl font-bold text-white">{en.length}</span>}
        </div>
        <Boton color="verde" data-listo onClick={revisa} className={en.length === r.n && ayuda ? 'a-latir' : ''} aria-label="Ya está">¡Listo!</Boton>
      </div>
    </div>
  );
}

function Compara({ r, onAcierto }: Props<'compara'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(r.repite); const [bien, setBien] = useState(false); const despues = useDespues(); const espera = useRef(false);
  const toca = (x: number, el: HTMLElement) => { if (bien || espera.current) return; if (x === r.n) { setBien(true); fx.encaja(); tacto.medio(); chispearEn(el, 28); void decir(digo(x)); despues(1100, () => onAcierto(alPrimero)); } else { espera.current = true; despues(1200, () => { espera.current = false; }); fallo(); } };
  return (
    <div className="flex h-full w-full items-center justify-center gap-[4cqw]">
      {[r.a, r.b].map((x, i) => (
        <button key={i} type="button" data-num={x} aria-label={String(x)} onClick={(e) => toca(x, e.currentTarget)} className={`carta a-brotar flex flex-1 flex-col items-center justify-center gap-[2cqmin] p-[1.5cqmin] transition-transform active:scale-95 ${ayuda && x === r.n ? 'a-brillar' : ''}`} style={{ height: '78cqh', maxWidth: '46cqw', scale: bien ? (x === r.n ? '1.05' : '.9') : undefined, opacity: bien && x !== r.n ? 0.5 : 1, animationDelay: `${i * 90}ms` }}>
          {r.arte ? <Monton n={x} arte={r.arte} W={40} H={56} max={x > 4 ? 3 : 2} /> : <span className="lee tabular-nums" style={{ color: TINTAS[i], fontSize: `min(32cqmin, ${52 / String(x).length}cqw)`, lineHeight: 1 }}>{x}</span>}
          {!r.arte && x <= 99 && (ayuda || x > 10) && <Bloques n={x} alto={15} />}
          {!r.arte && x > 99 && ayuda && <Bloques n={x} alto={15} />}
          {(bien || ayuda) && r.arte && <span className="lee text-uva" style={{ fontSize: '10cqmin', lineHeight: 1 }}>{x}</span>}
        </button>
      ))}
    </div>
  );
}

/** Los números van en vagones; uno llega vacío. */
function Sigue({ r, onAcierto }: Props<'sigue'>) {
  const [bien, setBien] = useState(false); const despues = useDespues();
  return (
    <div className={CAJA}>
      <div className="flex w-full items-end justify-center" style={{ transform: bien ? 'translateX(110cqw)' : undefined, transition: 'transform 1.1s cubic-bezier(.7,0,1,.6)' }}>
        {r.serie.map((x, i) => (
          <button key={i} type="button" tabIndex={-1} aria-label={i === r.falta ? 'Falta' : String(x)} onClick={() => { fx.toque(); if (i !== r.falta || bien) void decir(digo(x)); }} className="relative mx-[.4cqw] flex flex-1 flex-col items-center" style={{ maxWidth: '19cqw' }}>
            <span className={`lee flex w-full items-center justify-center rounded-t-2xl rounded-b-md border-4 tabular-nums ${i === r.falta && !bien ? 'a-latir border-dashed border-white bg-white/35 text-white' : 'border-white/80 text-white'}`} style={{ height: '24cqmin', background: i === r.falta && !bien ? undefined : ['#e6503a', '#2f7fe0', '#2f9e55', '#e8952a', '#8a4fc4'][i], fontSize: `min(13cqmin, ${15 / String(Math.max(...r.serie)).length}cqw)` }}>{i === r.falta && !bien ? '?' : x}</span>
            <span className="-mt-1 flex w-4/5 justify-between">{[0, 1].map((k) => <i key={k} className="block rounded-full border-4 border-[#dfe6ff] bg-tinta" style={{ width: '6cqmin', height: '6cqmin', animation: bien ? 'girar .5s linear infinite' : undefined }} />)}</span>
          </button>
        ))}
        <span style={{ width: '17cqmin', height: '24cqmin' }}><Arte id="tren" vivo={bien} className="h-full w-full" /></span>
      </div>
      <Opciones xs={r.opciones} n={r.n} repite={r.repite} onBien={(p) => { setBien(true); fx.motor(); void decir(r.serie.flatMap(digo)); despues(1300, () => onAcierto(p)); }} />
    </div>
  );
}

const Cual = ({ r, onAcierto }: Props<'cual'>) => (
  <div className={CAJA}><button type="button" className="a-flotar" aria-label="Escuchar otra vez" style={{ width: '34cqmin', height: '34cqmin' }} onClick={() => { fx.toque(); void decir(r.repite); }}><Arte id="búho" vivo className="h-full w-full" /></button><Opciones xs={r.opciones} n={r.n} repite={r.repite} onBien={onAcierto} /></div>
);
const Lee = ({ r, onAcierto }: Props<'lee'>) => (
  <div className={CAJA}><button type="button" className="carta flex max-w-full items-center justify-center px-[4cqmin] py-[3cqmin]" style={{ minHeight: '40cqmin' }} aria-label="Bloques" onClick={() => { const d = [1000, 100, 10, 1].filter((v) => Math.floor(r.n / v) % 10); fx.toque(); void decir(d.flatMap((v) => [...(Math.floor(r.n / v) % 10 === 1 ? [{ voz: v === 1000 ? 'un' : 'una' }] : digo(Math.floor(r.n / v) % 10)), { voz: Math.floor(r.n / v) % 10 === 1 ? { 1: 'unidad', 10: 'decena', 100: 'centena', 1000: 'millar' }[v]! : LUGAR[v].nombre }])); }}><Bloques n={r.n} alto={r.n > 99 ? 34 : 44} /></button><Opciones xs={r.opciones} n={r.n} repite={r.repite} onBien={onAcierto} /></div>
);

function Opera({ r, onAcierto }: Props<'opera'>) {
  const { ts, toca } = useCuenta(); const grande = Math.max(r.a, r.b) > 6 || r.a + r.b > 11;
  const queda = (i: number, el: HTMLElement) => { if (i < r.n) toca(i, el); };
  const grupo = (x: number, k: number) => <div className="carta flex flex-1 items-center justify-center p-[1.6cqmin]" style={{ maxWidth: '44cqw', minHeight: '26cqmin' }}>{r.arte ? <Monton n={x} arte={r.arte} W={39} H={30} marca={(i) => ts.indexOf(i + k)} onTocar={(i, el) => toca(i + k, el)} max={x > 9 ? 5 : x > 4 ? 3 : 2} /> : <Bloques n={x} alto={grande ? 22 : 24} />}</div>;
  return (
    <div className={CAJA}>
      <div className="lee flex items-center gap-[2.4cqmin] whitespace-nowrap rounded-3xl bg-white/90 px-[5cqmin] tabular-nums" style={{ fontSize: 'min(16cqmin, 12cqw)', lineHeight: 1.25 }}><span style={{ color: TINTAS[0] }}>{r.a}</span><span>{r.resta ? '−' : '+'}</span><span style={{ color: TINTAS[1] }}>{r.b}</span><span>=</span><span className="text-uva">?</span></div>
      {r.resta ? <div className="carta flex items-center justify-center px-[3cqmin] py-[2cqmin]">{r.arte ? <Monton n={r.a} arte={r.arte} W={86} H={32} tachadas={r.b} tocadas={ts} onTocar={queda} /> : <Bloques n={r.a} alto={26} />}</div>
        : <div className="flex w-full items-stretch justify-center gap-[2cqw]">{grupo(r.a, 0)}<span className="lee self-center text-white" style={{ fontSize: '12cqmin' }}>+</span>{grupo(r.b, r.a)}</div>}
      <Opciones xs={r.opciones} n={r.n} repite={r.repite} onBien={onAcierto} />
    </div>
  );
}

/** Recta numérica: la rana salta y se toca la hoja a donde llega. */
function Salta({ r, onAcierto }: Props<'salta'>) {
  const { fallo, ayuda, alPrimero } = useIntentos(r.repite); const [en, setEn] = useState(r.a); const [bien, setBien] = useState(false); const [malas, setMalas] = useState<number[]>([]); const despues = useDespues(); const espera = useRef(false);
  const hojas = Array.from({ length: 11 }, (_, i) => r.desde + i); const { vertical } = useVentana(); const col = vertical ? 6 : 11; const x = (n: number) => (((n - r.desde) % col + 0.5) / col) * 100; const fy = (n: number) => (n - r.desde >= col ? 64 : vertical ? 26 : 56); const signo = r.resta ? -1 : 1;
  const toca = (n: number, el: HTMLElement) => {
    if (bien || espera.current || n === r.a) return;
    if (n !== r.n) { espera.current = true; despues(1300, () => { espera.current = false; }); setMalas((m) => [...m, n]); return fallo(); }
    setBien(true); tacto.medio(); chispearEn(el, 16);
    for (let k = 1; k <= r.b; k++) despues(k * 460, () => { setEn(r.a + signo * k); fx.boing(); });
    despues(r.b * 460 + 500, () => { fx.encaja(); void decir(digo(r.n)); }); despues(r.b * 460 + 1500, () => onAcierto(alPrimero));
  };
  const fila = (hs: number[]) => hs.map((n) => (
    <button key={n} type="button" data-num={n} aria-label={String(n)} disabled={malas.includes(n)} onClick={(e) => toca(n, e.currentTarget)} className={`absolute flex items-center justify-center rounded-[50%] border-[3px] border-[#1f7a3c] font-bold tabular-nums text-white transition-transform active:scale-90 ${ayuda && n === r.n ? 'a-brillar' : ''}`} style={{ left: `${x(n)}%`, top: `${fy(n)}%`, width: `${97 / col}cqw`, height: vertical ? '21%' : 'max(64px, 30%)', marginLeft: `${-48.5 / col}cqw`, background: n === r.a ? '#e8952a' : bien && n === r.n ? '#ffb52e' : n % 5 ? '#45b562' : '#2f9e55', opacity: malas.includes(n) ? 0.4 : 1, fontSize: vertical ? '8cqw' : 'min(5cqw, 9cqh)', boxShadow: '0 5px 0 #155a2a' }}>{n}</button>
  ));
  return (
    <div className={CAJA}>
      <div className="lee flex items-center gap-[2.4cqmin] rounded-3xl bg-white/90 px-[5cqmin] tabular-nums" style={{ fontSize: '14cqmin', lineHeight: 1.25 }}><span style={{ color: TINTAS[0] }}>{r.a}</span><span>{r.resta ? '−' : '+'}</span><span style={{ color: TINTAS[1] }}>{r.b}</span><span>=</span><span className="text-uva">{bien ? r.n : '?'}</span></div>
      <div className="relative w-full overflow-hidden rounded-[28px]" style={{ height: '58cqh', background: 'linear-gradient(#a8e8f8 0 18%, #49b8e0 18%, #1f86bc)' }}>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute left-0 w-full" style={{ top: '12%', height: '44%' }} aria-hidden>{!vertical && (ayuda || bien) && Array.from({ length: r.b }, (_, k) => { const p = x(r.a + signo * k); const q = x(r.a + signo * (k + 1)); return <path key={k} d={`M${p} 40Q${(p + q) / 2} ${bien || ayuda ? 2 : 40} ${q} 40`} fill="none" stroke="#fff" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeDasharray="7 7" />; })}</svg>
        {fila(hojas)}
        <span key={en} className="pointer-events-none absolute" style={{ left: `${x(en)}%`, top: `${fy(en)}%`, width: '22cqmin', height: '22cqmin', marginLeft: '-11cqmin', marginTop: '-17cqmin', animation: en !== r.a ? 'rana-salta .42s ease-out' : undefined, ['--de' as string]: `${x(en - signo) - x(en)}cqw`, ['--sube' as string]: `${(fy(en - signo) - fy(en)) * 0.58}cqh` }}><Arte id="rana" vivo voltear={r.resta} className="h-full w-full" /></span>
      </div>
    </div>
  );
}

/** Armar un número por lugares: cubitos, barras, placas y cubos de mil. */
function Armar({ r, onAcierto }: Props<'bloques'>) {
  const vs = [1000, 100, 10, 1].filter((v) => v <= 10 ** (String(r.n).length - 1)); const quiere = (v: number) => Math.floor(r.n / v) % 10;
  const [hay, setHay] = useState<Record<number, number>>({}); const { fallo, ayuda, alPrimero } = useIntentos(r.repite); const [bien, setBien] = useState(false); const despues = useDespues();
  const total = vs.reduce((s, v) => s + v * (hay[v] ?? 0), 0); const caja = useRef(null);
  const pon = (v: number, d: number) => {
    if (bien) return; const k = (hay[v] ?? 0) + d; if (k < 0 || k > 9) return void fx.suave(); const nuevo = { ...hay, [v]: k }; setHay(nuevo); tacto.leve(); (d > 0 ? fx.encaja : fx.pop)();
    const t = vs.reduce((s, x) => s + x * (nuevo[x] ?? 0), 0);
    if (t === r.n) { setBien(true); tacto.medio(); chispearEn(caja.current, 30); fx.desbloqueo(); void decir(digo(r.n)); return despues(1500, () => onAcierto(alPrimero)); }
    if (d > 0 && k === quiere(v) + 1) return fallo([{ voz: 'Hay de más. Toca uno para quitarlo' }]);
    if (d > 0) void decir(digo(k * v));
  };
  // Todos los bloques caben siempre enteros: contarlos es el chiste
  const { w, h } = useVentana(); const W = Math.min(34, 97 / vs.length) - 3; const H = 33;
  const rejilla = (v: number) => {
    const n = Math.max(hay[v] ?? 0, quiere(v), 1); const ancho = (W * Math.min(w, 1100)) / 100; const alto = (H * (h - 100)) / 100; let cols = 1; let mejor = 0;
    for (let c = 1; c <= n; c++) { const l = Math.min(ancho / c, alto / Math.ceil(n / c)); if (l > mejor) { mejor = l; cols = c; } }
    return { cols, lado: `min(${(W / cols - 0.6).toFixed(1)}cqw, ${(H / Math.ceil(n / cols) - 1).toFixed(1)}cqh, ${v === 1 ? 9 : 26}cqmin)` };
  };
  return (
    <div className={CAJA}>
      <div className="flex items-center gap-[4cqmin]"><span className="lee rounded-3xl bg-white/90 px-[5cqmin] tabular-nums" style={{ fontSize: '15cqmin', lineHeight: 1.2 }}>{[...String(r.n)].map((c, i) => <span key={i} style={{ color: LUGAR[vs[i]].oscuro }}>{c}</span>)}</span><span className="lee tabular-nums text-white" style={{ fontSize: '9cqmin' }}>{bien ? '¡' : ''}{total}{bien ? '!' : ''}</span></div>
      <div ref={caja} className="flex w-full items-stretch justify-center gap-[1.4cqw]" style={{ height: '46cqh' }}>
        {vs.map((v) => {
          const k = hay[v] ?? 0; const L = LUGAR[v]; const pide = ayuda && k < quiere(v);
          return (
            <button key={v} type="button" data-lugar={v} aria-label={`${L.nombre}: ${k}. Toca para quitar`} onClick={() => k && pon(v, -1)} className={`relative flex min-w-0 flex-1 flex-col items-center justify-end overflow-hidden rounded-3xl border-4 pb-1 ${pide ? 'a-brillar' : ''}`} style={{ borderColor: L.color, background: 'rgba(255,255,255,.88)', maxWidth: '34cqw' }}>
              {v === 10 ? <span className="flex min-h-0 w-full flex-1 items-end justify-center gap-[2%] px-1">{Array.from({ length: k }, (_, i) => <Bloque key={i} v={v} className="a-brotar" style={{ height: '92%', maxWidth: '10.4%', animationDuration: '.3s' }} />)}</span>
                : <span className="grid min-h-0 w-full flex-1 content-end justify-center gap-[.5cqmin]" style={{ gridTemplateColumns: `repeat(${rejilla(v).cols}, auto)` }}>{Array.from({ length: k }, (_, i) => <Bloque key={i} v={v} className="a-brotar" style={{ width: rejilla(v).lado, height: rejilla(v).lado, animationDuration: '.3s' }} />)}</span>}
              <span className="lee mt-1 leading-none tabular-nums" style={{ color: L.oscuro, fontSize: '8cqmin' }}>{k}</span>
            </button>
          );
        })}
      </div>
      <div className="flex w-full items-stretch justify-center gap-[1.4cqw]">
        {vs.map((v) => <button key={v} type="button" data-bloque={v} aria-label={`Poner ${v}`} onClick={() => pon(v, 1)} className={`boton !flex min-w-0 flex-1 items-center justify-center gap-1 !px-1 !text-tinta ${ayuda && (hay[v] ?? 0) < quiere(v) ? 'a-latir' : ''}`} style={{ maxWidth: '34cqw', minHeight: 68, background: LUGAR[v].claro, boxShadow: `0 6px 0 ${LUGAR[v].oscuro}` }}><Bloque v={v} style={{ height: v === 10 ? 50 : v === 1 ? 24 : 42 }} /><span className="tabular-nums" style={{ fontSize: `min(24px, ${vs.length > 3 ? 4.6 : 6}cqw)` }}>+{v}</span></button>)}
      </div>
    </div>
  );
}

/** Los números en orden cargan el cohete. */
function Cohete({ r, onAcierto }: Props<'cohete'>) {
  const [k, setK] = useState(0); const { fallo, ayuda, alPrimero } = useIntentos(r.repite); const [sale, setSale] = useState(false); const despues = useDespues(); const espera = useRef(false);
  const avatar = usePerfil()!.avatar; const pelicula = useMemo(() => (sale ? new Despegue(avatar) : null), [sale, avatar]);
  const { vertical } = useVentana(); const orden = useMemo(() => { const x = r.nums.map((n, i) => ({ n, q: Math.sin((i + 1) * 12.9898 + r.nums[0] + r.nums.length) * 43758.5453 })); return x.map((y) => ({ ...y, q: y.q - Math.floor(y.q) })).sort((a, b) => a.q - b.q).map((y) => y.n); }, [r]);
  const toca = (n: number, el: HTMLElement) => {
    if (sale || espera.current || r.nums.indexOf(n) < k) return;
    if (n !== r.nums[k]) { espera.current = true; despues(1100, () => { espera.current = false; }); return fallo(); }
    fx.encaja(); tacto.leve(); chispearEn(el, 10); void decir(digo(n)); setK(k + 1);
    if (k + 1 === r.nums.length) { despues(800, () => setSale(true)); despues(800 + DURA_DESPEGUE * 1000, () => onAcierto(alPrimero)); }
  };
  return (
    <div className="flex h-full w-full items-center justify-center gap-[3cqw]" data-despegue={sale || undefined}>
      {pelicula && createPortal(<div className="despegue" role="img" aria-label="El cohete despega" onPointerDown={(e) => chispear(e.clientX, e.clientY, 8)}><EscenaCanvas escena={pelicula} /></div>, document.body)}
      <div className="relative flex h-full shrink-0 flex-col items-center justify-end" style={{ width: '27cqw' }}>
        <div className={k ? 'a-flotar' : ''} style={{ width: '25cqw', height: 'min(56cqh, 36cqw)' }}><Arte id="cohete" vivo={k > 0} className="h-full w-full" /></div>
        <div className="mb-[4cqh] mt-2 flex h-6 w-full gap-1 rounded-full bg-tinta/40 p-1">{r.nums.map((_, i) => <i key={i} className="h-full flex-1 rounded-full transition-colors" style={{ background: i < k ? '#ffd84a' : 'rgba(255,255,255,.25)' }} />)}</div>
      </div>
      <div className="grid flex-1 content-center gap-[2.4cqmin]" style={{ gridTemplateColumns: `repeat(${orden.length > 6 ? (vertical ? 2 : 4) : vertical ? 2 : 3}, minmax(0, 1fr))` }}>
        {orden.map((n, i) => { const ya = r.nums.indexOf(n) < k; return <button key={n} type="button" data-num={n} disabled={ya} aria-label={String(n)} onClick={(e) => toca(n, e.currentTarget)} className={`carta lee a-brotar flex items-center justify-center tabular-nums transition-all active:scale-90 ${ayuda && n === r.nums[k] ? 'a-brillar' : ''}`} style={{ color: TINTAS[i % 4], opacity: ya ? 0.25 : 1, minHeight: orden.length > 6 ? 'max(64px, 14cqh)' : 'max(68px, 22cqh)', fontSize: 'min(12cqmin, 10cqw)', animationDelay: `${i * 40}ms` }}>{n}</button>; })}
      </div>
    </div>
  );
}

function Escribe({ r, onAcierto, tema }: Props<'trazo'> & { tema: InfoTema }) {
  return <Trazo reto={{ modo: 'trazo', claves: [], consigna: r.consigna, repite: r.repite, texto: String(r.n), caso: 'preferido' }} tema={tema} autoLee onAcierto={() => onAcierto(true)} />;
}

/** Un reto de números, sea cual sea su mecánica. */
export function Numeros({ r, tema, onAcierto }: { r: RetoNum; tema: InfoTema; onAcierto: (alPrimero: boolean) => void }) {
  const ya = useRef(false); const p = { onAcierto: (b: boolean) => { if (!ya.current) { ya.current = true; onAcierto(b); } } };
  useEffect(() => { ya.current = false; }, [r]);
  return (
    <div className="h-full w-full" style={{ containerType: 'size' }} data-numeros={r.m}>
      {r.m === 'contar' && <Contar r={r} {...p} />}{r.m === 'junta' && <Junta r={r} {...p} />}{r.m === 'compara' && <Compara r={r} {...p} />}{r.m === 'sigue' && <Sigue r={r} {...p} />}
      {r.m === 'cual' && <Cual r={r} {...p} />}{r.m === 'lee' && <Lee r={r} {...p} />}{r.m === 'opera' && <Opera r={r} {...p} />}{r.m === 'salta' && <Salta r={r} {...p} />}
      {r.m === 'bloques' && <Armar r={r} {...p} />}{r.m === 'cohete' && <Cohete r={r} {...p} />}{r.m === 'trazo' && <Escribe r={r} tema={tema} {...p} />}
    </div>
  );
}
