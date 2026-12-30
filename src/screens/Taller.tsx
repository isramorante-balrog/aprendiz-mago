import { useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { decir } from '../audio/voz';
import { useEstado, usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { CATEGORIAS, PIEZAS, type Categoria, type Pieza } from '../data/coleccion';
import { Arte } from '../ui/Arte';
import { Boton, BotonAtras, chispear, chispearEn, Modal } from '../ui/basicos';
import { Hud, Titulo } from '../ui/Hud';
import { IcCheck, Moneda } from '../ui/iconos';
import { atras, ir, useNav } from '../ui/nav';
import { useVentana } from '../ui/util';
import { VistaPieza } from '../ui/Pieza';

export function Pestanas({ valor, onElegir, compacta }: { valor: Categoria; onElegir: (c: Categoria) => void; /** Solo íconos, para la barra superior en teléfonos horizontales. */ compacta?: boolean }) {
  return (
    <div className={`pointer-events-auto relative z-10 sin-barra flex max-w-full gap-2 overflow-x-auto ${compacta ? 'px-1' : 'px-3 py-2'}`} role="tablist">
      <span className="m-auto" />
      {CATEGORIAS.map((c) => (
        <button key={c.id} type="button" role="tab" aria-selected={valor === c.id} aria-label={c.nombre} onClick={() => { fx.toque(); void decir(c.nombre); onElegir(c.id); }} ref={(b) => { if (b && valor === c.id) b.scrollIntoView({ block: 'nearest', inline: 'center' }); }}
          className="flex h-[68px] shrink-0 min-w-[68px] items-center justify-center gap-2 rounded-[22px] px-2 text-lg font-semibold text-white transition-transform active:scale-95" style={{ background: valor === c.id ? c.color : 'rgba(27,20,66,.45)', boxShadow: valor === c.id ? 'inset 0 0 0 4px #fff, 0 6px 0 rgba(0,0,0,.25)' : undefined }}>
          <Arte id={c.icono} vivo={valor === c.id} className="h-12 w-12" />{!compacta && <span className={`pr-2 ${valor === c.id ? '' : 'hidden xl:inline'}`}>{c.nombre}</span>}
        </button>
      ))}
      <span className="m-auto" />
    </div>
  );
}

/** Taller de Plata: el niño canjea sus monedas con libertad. */
export function Taller() {
  const p = usePerfil()!;
  const comprar = useEstado((s) => s.comprarPieza);
  const [cat, setCat] = useState<Categoria>('mecha');
  const [ver, setVer] = useState<Pieza | null>(null);
  const [nueva, setNueva] = useState(false);
  const bajo = useVentana().h < 480;
  const foto = useRef<HTMLDivElement>(null);
  useEffect(() => { musica('museo'); void decir('¡Bienvenido al Taller! Aquí usas tus monedas de plata'); }, []);
  const abrir = (z: Pieza) => { fx.pop(); setNueva(false); setVer(z); void decir(z.nombre); };
  const llevar = (z: Pieza) => {
    const falta = z.costo - p.plata;
    if (falta > 0) { fx.suave(); return void decir(falta === 1 ? 'Te falta una moneda. ¡Una lección más!' : `Te faltan ${falta} monedas. ¡Sigue jugando!`); }
    if (!comprar(z.id)) return;
    fx.gastar();
    tacto.exito();
    setNueva(true);
    setTimeout(() => { fx.desbloqueo(); chispearEn(foto.current, 40); chispear(innerWidth / 2, innerHeight * 0.3, 30, { f: 'confeti', vel: 360, tam: 6, g: 300, vida: 1.8 }); }, 320);
    void decir(`¡${z.nombre} ya es para tu colección!`);
  };
  const ganada = ver && p.coleccion.includes(ver.id);
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[linear-gradient(#5b6fa8,#39406f)]">
      <svg className="absolute inset-0 h-full w-full opacity-25" aria-hidden><defs><pattern id="remaches" width="140" height="140" patternUnits="userSpaceOnUse"><path d="M0 0H140V140H0Z" fill="none" stroke="#1f2547" strokeWidth="5" /><circle cx="13" cy="13" r="4" fill="#dfe6ff" /><circle cx="127" cy="13" r="4" fill="#dfe6ff" /><circle cx="13" cy="127" r="4" fill="#dfe6ff" /><circle cx="127" cy="127" r="4" fill="#dfe6ff" /></pattern></defs><rect width="100%" height="100%" fill="url(#remaches)" /></svg>
      <Hud izquierda={<BotonAtras onClick={() => { if (!atras()) ir({ p: 'mapa' }, true); }} />} titulo={bajo ? <Pestanas compacta valor={cat} onElegir={setCat} /> : <Titulo className="hidden sm:block">Taller de Plata</Titulo>} />
      {!bajo && <Pestanas valor={cat} onElegir={setCat} />}
      <div key={cat} className="sin-barra relative min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-2">
        <div className="mx-auto grid max-w-[1100px] gap-4" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(min(clamp(150px, 27vmin, 230px), 42vw), 1fr))' }}>
          {PIEZAS.filter((z) => z.categoria === cat).map((z, i) => {
            const mia = p.coleccion.includes(z.id);
            return (
              <button key={z.id} type="button" data-pieza={z.id} aria-label={`${z.nombre}. ${mia ? 'Ya es para tu colección' : `Cuesta ${z.costo} monedas de plata`}`} onClick={() => abrir(z)} className="carta a-brotar relative flex flex-col items-center p-3 transition-transform active:scale-95" style={{ animationDelay: `${i * 50}ms`, background: mia ? '#e2f7dc' : undefined }}>
                <VistaPieza pieza={z} className="h-[clamp(84px,22vmin,190px)] w-full" />
                <span className="mt-1 flex min-h-11 items-center text-center text-base font-semibold leading-tight">{z.nombre}</span>
                {mia ? <span className="flex h-10 w-10 items-center justify-center rounded-full bg-hoja text-white"><IcCheck className="h-7 w-7" /></span>
                  : <span className={`flex h-10 items-center gap-1 rounded-full pr-4 text-xl font-bold text-white ${p.plata >= z.costo ? 'bg-hoja' : 'bg-tinta/55'}`}><Moneda tipo="plata" className="h-10 w-10" />{z.costo}</span>}
              </button>
            );
          })}
        </div>
      </div>
      {ver && (
        <Modal titulo={ver.nombre} onCerrar={() => setVer(null)} className="w-[min(94vw,520px)] text-center">
          <div ref={foto} key={String(nueva)} className={`mx-auto h-[min(38vh,260px)] ${nueva ? 'a-brotar' : ''}`}><VistaPieza pieza={ver} className="h-full w-full drop-shadow-xl" /></div>
          <h2 className="mt-3 text-2xl font-bold">{ver.nombre}</h2>
          <p className="mb-4 text-lg text-tinta/75">{ver.dato}</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Boton color="crema" onClick={() => setVer(null)}>{ganada ? 'Cerrar' : 'Después'}</Boton>
            {ganada ? <Boton color="uva" onClick={() => { useNav.setState((s) => ({ pila: s.pila.filter((r) => r.p !== 'museo') })); ir({ p: 'museo', pieza: nueva ? ver.id : undefined }); }}>Ver en mi Garaje</Boton>
              : <Boton color="verde" data-comprar className={p.plata >= ver.costo ? 'a-latir' : 'opacity-70'} onClick={() => llevar(ver)}><Moneda tipo="plata" className="h-10 w-10" />{ver.costo} ¡Lo quiero!</Boton>}
          </div>
        </Modal>
      )}
    </main>
  );
}
