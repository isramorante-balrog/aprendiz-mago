import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { useEstado, usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { costoDe, CATEGORIAS, PELAJES, PIEZAS, type Categoria, type InfoCategoria, type Pieza } from '../data/coleccion';
import { Ensamble, type Proyecto } from '../tres/ensamble';
import { Lienzo3D } from '../tres/Lienzo3D';
import { hay3D } from '../tres/nucleo';
import { Vitrina } from '../tres/vitrina';
import { Arte } from '../ui/Arte';
import { Boton, BotonAtras, chispear, chispearEn } from '../ui/basicos';
import { fotoDe, modeloDe } from '../ui/figuras';
import { Hud, Titulo } from '../ui/Hud';
import { IcAdelante, IcCheck, IcPlay, Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { VistaPieza } from '../ui/Pieza';
import { useVentana } from '../ui/util';

const de = (c: Categoria) => PIEZAS.filter((z) => z.categoria === c);
const REMACHES = 'radial-gradient(circle at 50% 0%, #7f93d8, #39406f 70%)';

/** Primero el niño decide qué quiere armar. */
function Elegir({ onElegir }: { onElegir: (c: Categoria) => void }) {
  const p = usePerfil()!; const { w, h } = useVentana(); const ancho = w > h; const alto = ancho ? Math.max(118, Math.min(h * 0.4, 230)) : Math.max(130, Math.min(h * 0.235, 270));
  useEffect(() => { void decir('¡Bienvenido al Taller! ¿Qué quieres armar?'); }, []);
  const tarjeta = (c: InfoCategoria, i: number, todo: boolean) => {
    const ps = de(c.id); const n = ps.filter((z) => p.coleccion.includes(z.id)).length; const lleno = n === ps.length; const g = !!c.arma;
    return (
      <button key={c.id} type="button" data-proyecto={c.id} aria-label={`${c.nombre}. ${n} de ${ps.length}`} onClick={() => { fx.pop(); tacto.leve(); void decir(c.nombre); onElegir(c.id); }}
        className="a-brotar relative flex min-w-0 flex-col items-center overflow-hidden rounded-[24px] px-1.5 pb-2 pt-1.5 text-white transition-transform active:scale-95"
        style={{ animationDelay: `${Math.min(i, 8) * 40}ms`, gridColumn: todo ? '1 / -1' : undefined, height: g ? alto : alto * 0.8, background: `linear-gradient(color-mix(in srgb, ${c.color}, #fff 22%), ${c.color} 45%, color-mix(in srgb, ${c.color}, #1d1650 42%))`, boxShadow: lleno ? '0 0 0 4px #ffd84a, 0 6px 0 rgba(0,0,0,.28)' : '0 6px 0 rgba(0,0,0,.28)' }}>
        <img src={fotoDe(c.arma ?? c.foto!)} alt="" draggable={false} className="min-h-0 w-full flex-1 object-contain drop-shadow-lg" />
        <span className={`titulo-sombra shrink-0 text-center font-semibold leading-tight ${g ? 'text-[clamp(14px,min(2.6vh,4.4vw),24px)]' : 'text-[clamp(12px,min(2vh,3.5vw),18px)]'}`} style={{ WebkitTextStrokeWidth: 3 }}>{c.nombre}</span>
        <span className="mt-1 flex h-3 w-[86%] shrink-0 gap-[3px]" aria-hidden>{g ? ps.map((z) => <i key={z.id} className="h-full flex-1 rounded-full" style={{ background: p.coleccion.includes(z.id) ? '#ffd84a' : 'rgba(0,0,0,.35)' }} />) : <i className="h-full w-full overflow-hidden rounded-full bg-black/35"><b className="block h-full rounded-full bg-miel" style={{ width: `${(n / ps.length) * 100}%` }} /></i>}</span>
        {lleno && <span className="absolute right-1.5 top-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-hoja text-white shadow"><IcCheck className="h-6 w-6" /></span>}
      </button>
    );
  };
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden" style={{ background: REMACHES }}>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={<Titulo className={ancho ? '' : 'hidden'}>¿Qué quieres armar?</Titulo>} />
      {!ancho && <h1 className="titulo-sombra relative shrink-0 pt-2 text-center text-[clamp(1.4rem,6.6vw,2.6rem)]">¿Qué quieres armar?</h1>}
      <div className="sin-barra relative min-h-0 flex-1 overflow-y-auto overscroll-contain px-[clamp(10px,2vmin,22px)]" data-armables style={{ paddingBottom: 'max(26px, var(--s-abajo))' }}>
        <div className="mx-auto max-w-[1240px]">
          <h2 className="sticky top-0 z-10 -mx-3 bg-gradient-to-b from-[#46508a] via-[#46508ae6] to-transparent px-3 pb-3 pt-2 text-center text-[clamp(1.05rem,4.4vmin,1.6rem)] font-bold text-white">Para armar</h2>
          <div className="grid gap-[clamp(9px,1.8vmin,18px)]" style={{ gridTemplateColumns: `repeat(${ancho ? 4 : 2}, minmax(0, 1fr))` }}>{CATEGORIAS.filter((c) => c.arma).map((c, i, l) => tarjeta(c, i, !ancho && l.length % 2 === 1 && i === l.length - 1))}</div>
          <h2 className="sticky top-0 z-10 -mx-3 mt-3 bg-gradient-to-b from-[#46508a] via-[#46508ae6] to-transparent px-3 pb-3 pt-2 text-center text-[clamp(1.05rem,4.4vmin,1.6rem)] font-bold text-white">Para coleccionar</h2>
          <div className="grid gap-[clamp(9px,1.8vmin,18px)]" style={{ gridTemplateColumns: `repeat(${ancho ? 4 : 2}, minmax(0, 1fr))` }}>{CATEGORIAS.filter((c) => !c.arma).map((c, i) => tarjeta(c, i + 7, false))}</div>
        </div>
      </div>
    </main>
  );
}

/** La película del armado, a pantalla completa. */
function Cine({ proyecto, gran, onListo }: { proyecto: Proyecto; gran?: boolean; onListo: () => void }) {
  const p = usePerfil()!; const [vuelta, setVuelta] = useState(0); const [fin, setFin] = useState(false);
  const [letrero, setLetrero] = useState<{ t: string; clase?: string; k: number } | null>(null);
  const escena = useMemo(() => new Ensamble(proyecto, modeloDe(p.avatar), p.pelaje ?? 0, gran), [vuelta]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let k = 0; musica(gran ? 'duelo' : 'accion'); setFin(false); setLetrero(null);
    escena.alLetrero = (t) => setLetrero(t && { ...t, k: ++k }); escena.alDecir = (t) => void decir(t); escena.alAcabar = () => { setFin(true); musica('museo'); };
    escena.empieza();
    if (import.meta.env.DEV) Object.assign(window, { __cine: escena });
    return () => { escena.alLetrero = escena.alDecir = () => undefined; escena.fuera(); };
  }, [escena, gran]);
  return (
    <div className="fixed inset-0 z-40" style={{ background: REMACHES }} role="dialog" aria-modal="true" aria-label="Armado" onPointerDown={(e) => chispear(e.clientX, e.clientY, 8)}>
      <Lienzo3D key={vuelta} escena={escena} />
      {letrero && <div key={letrero.k} className={`letrero letrero-${letrero.clase ?? 'heroe'}`} aria-hidden>{letrero.t}</div>}
      {!fin && <button type="button" className="lec-saltar" aria-label="Saltar la animación" onClick={() => { fx.toque(); onListo(); }}><IcAdelante className="h-8 w-8" /></button>}
      {fin && (
        <div className="a-entrar absolute inset-x-0 bottom-0 flex justify-center gap-4 p-5" style={{ paddingBottom: 'max(20px, var(--s-abajo))' }}>
          <Boton color="azul" onClick={() => setVuelta(vuelta + 1)}><IcPlay className="h-8 w-8" />¡Otra vez!</Boton>
          <Boton color="verde" className="a-latir" onClick={onListo}>¡Listo!</Boton>
        </div>
      )}
    </div>
  );
}

/** Mesa de armado: el pedestal arriba y abajo todas las piezas, las que ya tiene y las que faltan. */
function Mesa({ cat, onVolver }: { cat: Categoria; onVolver: () => void }) {
  const p = usePerfil()!; const comprar = useEstado((s) => s.comprarPieza); const cambiar = useEstado((s) => s.cambiarPerfil);
  const info = CATEGORIAS.find((c) => c.id === cat)!; const todas = useMemo(() => de(cat), [cat]);
  const mias = todas.filter((z) => p.coleccion.includes(z.id)); const completo = mias.length === todas.length;
  const [sel, setSel] = useState<Pieza>(() => todas.find((z) => !p.coleccion.includes(z.id)) ?? todas[0]);
  const mia = p.coleccion.includes(sel.id); const falta = sel.costo - p.plata;
  const visto = (p.armados ?? []).includes(cat); const { w, h } = useVentana(); const bajo = h < 480;
  const [cine, setCine] = useState<'' | 'arma' | 'gran'>('');
  const escena = useMemo(() => (hay3D() ? new Vitrina() : null), []);
  const ocupado = useRef(false); const boton = useRef<HTMLDivElement>(null);
  useEffect(() => () => escena?.fuera(), [escena]);
  if (escena) { escena.aire = bajo ? { arriba: 0.2, abajo: 0.2 } : w < h ? { arriba: 0.14, abajo: 0.16 } : { arriba: 0.16, abajo: 0.14 }; escena.pelaje = p.pelaje ?? 0; }
  const peli = useCallback(() => { cambiar({ armados: [...new Set([...(useEstado.getState().perfiles.find((x) => x.id === p.id)?.armados ?? []), cat])] }); setCine('arma'); }, [cambiar, cat, p.id]);

  const primera = useRef(true);
  useEffect(() => {
    if (!escena || ocupado.current) return;
    const abre = primera.current; primera.current = false; let vivo = true;
    void escena.muestra(cat, info.arma ? null : sel, mias.map((z) => z.id)).then(() => {
      if (!vivo) return;
      if (abre && info.arma && completo && !visto) return void setTimeout(() => vivo && peli(), 500);
      if (info.arma) escena.asoma(mia ? null : sel);
    });
    return () => { vivo = false; };
  }, [escena, cat, sel.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    musica('museo'); if (completo && info.arma && !visto) return;
    void decir(completo ? info.completo ?? '¡Ya tienes toda la colección!' : mias.length ? 'Toca la pieza que quieras' : '¡Elige tu primera pieza!', true);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const toca = (z: Pieza) => {
    if (ocupado.current) return;
    fx.pop(); tacto.leve(); setSel(z); void decir([{ voz: z.nombre }, { voz: p.coleccion.includes(z.id) ? z.dato : costoDe(z.costo) }]);
    if (info.arma && p.coleccion.includes(z.id)) escena?.toca();
  };
  const llevar = () => {
    if (ocupado.current || mia) return;
    if (falta > 0) { fx.suave(); return void decir(falta === 1 ? 'Te falta una moneda. ¡Una lección más!' : `Te faltan ${falta} monedas. ¡Sigue jugando!`); }
    if (!comprar(sel.id)) return;
    ocupado.current = true; fx.gastar(); tacto.exito(); chispearEn(boton.current, 26); escena?.estrena(sel);
    const ultima = mias.length + 1 === todas.length;
    void decir([{ voz: `¡${sel.nombre} para tu colección!` }, ...(ultima && info.arma ? [] : [{ voz: sel.dato }])]);
    setTimeout(() => {
      ocupado.current = false;
      if (ultima && info.arma) return peli();
      if (ultima) { chispear(innerWidth / 2, innerHeight * 0.3, 60, { f: 'confeti', vel: 420, tam: 7, g: 300, vida: 2 }); fx.fanfarria(); void decir('¡Ya tienes toda la colección!', true); }
    }, info.arma ? 2300 : 1400);
  };
  const siguiente = () => { const s = todas.find((z) => !useEstado.getState().perfiles.find((x) => x.id === p.id)!.coleccion.includes(z.id)); if (s) toca(s); };
  const gigantes = (cat === 'mecha' || cat === 'titan') && [...de('mecha'), ...de('titan')].every((z) => p.coleccion.includes(z.id));
  const ini = useRef<{ x: number; x0: number; movio: boolean } | null>(null);
  const fila = useRef<HTMLDivElement>(null);
  useEffect(() => { fila.current?.querySelector(`[data-pieza="${sel.id}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' }); }, [sel.id]);
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[#33365a]">
      <div className="absolute inset-0" role="button" tabIndex={0} aria-label="Pedestal: toca o arrastra para girar" data-exhibidor style={{ touchAction: 'none', bottom: 116 }}
        onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); ini.current = { x: e.clientX, x0: e.clientX, movio: false }; }}
        onPointerMove={(e) => { const i = ini.current; if (!i) return; if (Math.abs(e.clientX - i.x0) > 12) i.movio = true; if (i.movio) escena?.gira((e.clientX - i.x) / innerWidth); i.x = e.clientX; }}
        onPointerUp={() => { if (ini.current && !ini.current.movio) escena?.toca(); ini.current = null; }}
        onKeyDown={(e) => { if (e.key === 'Enter') escena?.toca(); }}>
        {escena && !cine ? <Lienzo3D escena={escena} /> : !escena && <div className="flex h-full items-center justify-center" style={{ background: REMACHES }}><VistaPieza pieza={sel} className="h-1/2 w-2/3" /></div>}
      </div>
      <Hud izquierda={<BotonAtras onClick={onVolver} etiqueta="Elegir otra cosa" />} titulo={<Titulo className={w > h ? '' : 'hidden'}>{info.nombre}</Titulo>} />
      <div className="pointer-events-none relative z-10 flex min-h-0 flex-1 flex-col justify-end">
        <div className={`absolute top-3 flex gap-3 [&_button]:pointer-events-auto ${bajo ? 'left-3' : 'right-3 flex-col'}`} style={bajo ? { marginLeft: 'var(--s-izq)' } : { marginRight: 'var(--s-der)' }}>
          {completo && info.arma && <Boton redondo color="azul" aria-label="Ver el armado otra vez" onClick={() => setCine('arma')}><IcPlay className="ml-1 h-9 w-9" /></Boton>}
          {gigantes && <Boton redondo color="coral" className="a-latir" aria-label="¡Gran batalla!" onClick={() => { void decir('¡La gran batalla!'); setCine('gran'); }}><Arte id="espada" className="h-11 w-11" /></Boton>}
          {cat === 'magico' && p.coleccion.includes('m-pelaje') && (
            <Boton redondo color="crema" aria-label="Pintar el pelaje" onClick={() => { const n = ((p.pelaje ?? 0) + 1) % PELAJES.length; cambiar({ pelaje: n }); fx.gota(); escena?.pinta(n); }}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full border-4 border-white" style={{ background: PELAJES[((p.pelaje ?? 0) + 1) % PELAJES.length] === 'arcoiris' ? 'conic-gradient(#ff5f9e, #ffe04a, #4fd39a, #46b8ff, #a06cff, #ff5f9e)' : PELAJES[((p.pelaje ?? 0) + 1) % PELAJES.length] }}><Arte id="pincel" className="h-9 w-9" /></span>
            </Boton>
          )}
        </div>
        <div ref={boton} key={sel.id + mia} className={`a-entrar mb-3 flex items-center gap-3 px-3 [&_button]:pointer-events-auto ${bajo && w > h ? 'max-w-[34%] flex-col self-end pr-6 text-center' : 'justify-center'}`}>
          <span className="titulo-sombra min-w-0 text-center text-[clamp(1.05rem,4.6vmin,1.8rem)] leading-tight">{sel.nombre}</span>
          {!mia ? <Boton color="verde" data-comprar className={`shrink-0 !px-4 ${falta > 0 ? 'opacity-70 grayscale-[.5]' : 'a-latir'}`} onClick={llevar} aria-label={`${sel.nombre}. ${costoDe(sel.costo)}`}><Moneda tipo="plata" className="h-10 w-10" />{sel.costo} ¡Lo quiero!</Boton>
            : !completo && <Boton color="azul" data-otra className="shrink-0 !px-4" onClick={siguiente}>¡Otra!</Boton>}
        </div>
      </div>
      <div className="relative z-10 bg-[#262a4d] pt-3 shadow-[0_-6px_0_#ffd84a]" style={{ paddingBottom: 'max(12px, var(--s-abajo))', minHeight: 116 }}>
        <div ref={fila} className="sin-barra flex gap-3 overflow-x-auto px-3 py-1">
          <span className="m-auto" />
          {todas.map((z) => {
            const tuya = p.coleccion.includes(z.id);
            return (
              <button key={z.id} type="button" data-pieza={z.id} aria-label={tuya ? z.nombre : `${z.nombre}. ${costoDe(z.costo)}`} onClick={() => toca(z)} className="carta relative h-[84px] w-[92px] shrink-0 p-1.5 transition-transform active:scale-90" style={{ background: tuya ? '#e2f7dc' : '#fbf0dc', outline: sel.id === z.id ? '5px solid #ffd84a' : undefined }}>
                <VistaPieza pieza={z} className={`h-full w-full ${tuya ? '' : 'opacity-80'}`} />
                {tuya ? <span className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-hoja text-white"><IcCheck className="h-6 w-6" /></span> : <span className="absolute -bottom-1 -right-1 flex h-8 items-center rounded-full bg-tinta pr-2 text-sm font-bold text-white"><Moneda tipo="plata" className="h-8 w-8" />{z.costo}</span>}
              </button>
            );
          })}
          <span className="m-auto" />
        </div>
      </div>
      {cine && <Cine proyecto={cat as Proyecto} gran={cine === 'gran'} onListo={() => { setCine(''); primera.current = false; if (escena) void escena.muestra(cat, info.arma ? null : sel, useEstado.getState().perfiles.find((x) => x.id === p.id)!.coleccion); }} />}
    </main>
  );
}

/** Taller: aquí se elige qué armar, se consiguen las piezas y se presume lo armado. */
export function Taller() {
  const [cat, setCat] = useState<Categoria | null>(null);
  return cat ? <Mesa key={cat} cat={cat} onVolver={() => { fx.toque(); setCat(null); }} /> : <Elegir onElegir={setCat} />;
}
