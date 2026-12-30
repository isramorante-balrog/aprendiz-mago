import { useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { musica } from '../audio/musica';
import { callar, decir, useHabla } from '../audio/voz';
import { leeSola, useEstado, usePerfil } from '../core/estado';
import { tacto } from '../core/haptica';
import { cuentoDeUnidad } from '../data/cuentos';
import { Escenario, sonarEscena } from '../scenes/Escenario';
import { Arte } from '../ui/Arte';
import { Boton, BotonAtras, chispear } from '../ui/basicos';
import { Compa } from '../ui/Compa';
import { IcAtras, IcBocina, IcCheck, IcRepetir, Moneda } from '../ui/iconos';
import { atras, ir } from '../ui/nav';
import { Palabra } from '../ui/Texto';

/** Lector de cuentos: cada palabra suena al tocarla y la escena cobra vida al terminar la página. */
export function Cuento({ n }: { n: number }) {
  const cuento = cuentoDeUnidad(n);
  const p = usePerfil()!;
  const auto = leeSola(p, n);
  const [pag, setPag] = useState(-1);
  const [vive, setVive] = useState(false);
  const [tocada, setTocada] = useState<number | null>(null);
  const [gana, setGana] = useState(0);
  const habla = useHabla((s) => s.si);
  const turno = useRef(0);
  const leyendo = useRef(-1);
  const total = cuento.paginas.length;
  const pg = cuento.paginas[pag];
  const fin = pag >= total;

  const revivir = () => { setVive(true); if (pg) sonarEscena(pg.escena); };
  const leer = async () => {
    // Tocar muchas veces seguidas no reinicia la lectura
    if (leyendo.current === turno.current) return;
    const mio = (leyendo.current = ++turno.current);
    setVive(false);
    await decir([...(pg.narra ? [{ voz: pg.narra }, { pausa: 250 }] : []), { voz: pg.texto }]);
    if (mio !== turno.current) return;
    leyendo.current = -1;
    revivir();
  };
  useEffect(() => { musica('cuento'); return () => { turno.current = -99; }; }, []); // eslint-disable-line
  useEffect(() => {
    turno.current++;
    setVive(false);
    setTocada(null);
    if (import.meta.env.DEV) Object.assign(window, { __pagina: pag });
    const t = setTimeout(() => {
      if (pag < 0) void decir(cuento.titulo);
      else if (fin) {
        const g = useEstado.getState().completarCuento(n); if (g) { setGana(g); setTimeout(() => fx.plata(), 900); }
        fx.fanfarria();
        tacto.exito();
        for (let i = 0; i < 6; i++) chispear((innerWidth * (i + 0.5)) / 6, innerHeight * 0.35, 14, { f: 'confeti', vel: 380, tam: 7, g: 300, vida: 2 });
        void decir(g ? [{ voz: '¡Fin! ¡Qué bien lees!' }, { voz: 'Ganaste dos monedas de plata' }] : '¡Fin! ¡Qué bien lees!');
      } else if (auto) void leer();
      else if (pag === 0) void decir('Lee con calma. Toca una palabra si quieres oírla');
    }, 700);
    return () => clearTimeout(t);
  }, [pag]); // eslint-disable-line
  const pasar = (d: number) => { callar(); fx.fiu(); setPag((x) => Math.max(-1, Math.min(total, x + d))); };
  const salir = () => { if (!atras()) ir({ p: 'mapa' }, true); };

  if (pag < 0 || fin) {
    return (
      <main className="absolute inset-0 flex items-center justify-center overflow-hidden bg-[radial-gradient(circle,#8a68e0,#35246f)] p-4">
        <div className="absolute z-10" style={{ left: 'max(12px, var(--s-izq))', top: 'max(10px, var(--s-arriba))' }}><BotonAtras onClick={salir} /></div>
        <div key={String(fin)} className="a-brotar flex max-w-full flex-col items-center gap-5 text-center">
          <div className="relative rounded-[28px] bg-uva p-[3vmin] shadow-[0_12px_0_#4b3190,0_26px_40px_rgba(0,0,0,.4),inset_0_0_0_6px_#ffd84a]" style={{ width: 'min(60vmin, 420px)', height: 'min(56vmin, 400px)' }}>
            <Arte id={fin ? 'estrella' : cuento.portada} vivo className="a-flotar h-full w-full" />
          </div>
          <h1 className="titulo-mago text-[clamp(1.7rem,7.5vmin,3.6rem)] leading-tight">{fin ? '¡Fin!' : cuento.titulo}</h1>
          {fin && gana > 0 && <div className="a-brotar flex items-center gap-2" aria-label={`Ganaste ${gana} monedas de plata`}>{Array.from({ length: gana }, (_, i) => <Moneda key={i} tipo="plata" className="a-flotar h-16 w-16" />)}</div>}
          <div className="flex items-center gap-4">
            {fin && <Boton color="crema" onClick={() => setPag(-1)}><IcRepetir className="h-8 w-8" />Otra vez</Boton>}
            <Boton color="verde" className="a-latir" data-cuento-sig onClick={() => (fin ? salir() : pasar(1))}>{fin ? <><IcCheck className="h-8 w-8" />Listo</> : 'Abrir el cuento'}</Boton>
          </div>
        </div>
      </main>
    );
  }
  return (
    <main className="absolute inset-0 flex flex-col overflow-hidden bg-[#4b3190]">
      <button type="button" className="relative min-h-0 w-full flex-1 text-left" aria-label="Escena del cuento" onClick={() => { if (vive) sonarEscena(pg.escena); else fx.toque(); }}>
        <Escenario key={pag} escena={pg.escena} vive={vive} className="h-full w-full" />
      </button>
      <div className="absolute z-10" style={{ left: 'max(12px, var(--s-izq))', top: 'max(10px, var(--s-arriba))' }}><BotonAtras onClick={salir} etiqueta="Cerrar el cuento" /></div>
      <div className="absolute z-10 flex gap-2 rounded-full bg-tinta/50 px-4 py-2.5" style={{ right: 'max(12px, var(--s-der))', top: 'max(22px, var(--s-arriba))' }} aria-label={`Página ${pag + 1} de ${total}`}>{cuento.paginas.map((_, i) => <span key={i} className={`h-3.5 w-3.5 rounded-full ${i <= pag ? 'bg-miel' : 'bg-white/40'}`} />)}</div>
      <section className="relative z-10 -mt-7 rounded-t-[36px] bg-papel px-4 pb-4 pt-5 shadow-[0_-8px_0_rgba(255,255,255,.5)]" style={{ paddingBottom: 'max(16px, var(--s-abajo))' }}>
        {pg.narra && <p className="mb-1 text-center text-lg text-tinta/60">{pg.narra}</p>}
        <p className="mx-auto flex max-w-[1000px] flex-wrap items-center justify-center gap-x-[.32em] gap-y-1" style={{ fontSize: 'clamp(1.75rem, min(7.4vmin, 6vw), 3.4rem)' }}>
          {pg.texto.split(' ').map((w, i) => (
            <button key={i} type="button" onClick={() => { turno.current++; fx.toque(); tacto.leve(); setTocada(i); void decir(w).then(() => setTocada((x) => (x === i ? null : x))); }} className="min-h-16 rounded-2xl px-1.5 transition-colors" style={{ background: tocada === i ? '#ffe17a' : undefined }}><Palabra texto={w} /></button>
          ))}
        </p>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Boton redondo color="crema" aria-label="Página anterior" onClick={() => pasar(-1)}><IcAtras className="h-9 w-9" /></Boton>
          <Boton color="azul" aria-label="Escuchar la página" onClick={() => void leer()}><Compa animo={habla ? 'habla' : 'calma'} className="-my-3 h-16 w-14" /><IcBocina className="h-9 w-9" /></Boton>
          {vive || auto ? (
            <Boton redondo color="verde" className={vive ? 'a-latir' : ''} aria-label="Página siguiente" data-cuento-sig onClick={() => pasar(1)}><IcAtras className="h-9 w-9 rotate-180" /></Boton>
          ) : (
            <Boton color="verde" data-cuento-sig onClick={() => void leer()}><IcCheck className="h-8 w-8" />¡Ya leí!</Boton>
          )}
        </div>
      </section>
    </main>
  );
}
