import { useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { decir } from '../audio/voz';
import { tacto } from '../core/haptica';
import { chispearEn } from '../ui/basicos';
import { Palabra, useCaso } from '../ui/Texto';
import { Arte } from '../ui/Arte';
import { Contenido, talla, useDespues, useIntentos, type PropsJuego } from './comun';

const TINTES = ['#8fdcf5', '#ffc4d6', '#c9f0b4', '#ffe09a'];

/** Detective de Sonidos: escucha y atrapa la burbuja correcta. */
export function Detective({ reto, onAcierto, autoLee }: PropsJuego<'detective'>) {
  const { fallos, fallo, ayuda, alPrimero } = useIntentos(reto.repite);
  const [malas, setMalas] = useState<number[]>([]);
  const [lista, setLista] = useState(false);
  const despues = useDespues();
  const caso = useCaso();
  const espera = useRef(false);

  const tocar = (i: number, el: HTMLElement) => {
    if (lista || espera.current) return;
    if (i === reto.correcta) {
      setLista(true);
      fx.pop();
      tacto.medio();
      chispearEn(el, 24, { f: 'burbuja', c: TINTES, vel: 260, tam: 9, g: 120 });
      despues(420, () => onAcierto(alPrimero));
    } else {
      espera.current = true; despues(1300, () => { espera.current = false; });
      setMalas((m) => [...m, i]);
      fallo();
    }
  };
  const imagen = reto.opciones[0].arte;
  // Con palabras o sílabas largas, todas las burbujas se alargan igual
  const ancho = !imagen && reto.opciones.some((o) => (o.texto?.length ?? 0) > 2);
  const larga = (reto.muestra?.texto?.length ?? 0) > 2;
  const enFila = !!(reto.muestra || reto.frase);
  return (
    <div className="flex h-full w-full flex-col items-center justify-evenly gap-2" style={{ containerType: 'size' }}>
      {reto.frase && (
        <div className="carta a-entrar flex max-w-full flex-wrap items-center justify-center gap-x-[2.2cqw] px-4 py-2">
          {reto.frase.split(' ').map((w, i) => (
            <button key={i} type="button" className="lee min-h-12 rounded-xl px-1 active:bg-miel/40" style={{ fontSize: 'clamp(22px, min(10cqmin, 6.4cqw), 60px)' }} onClick={() => { fx.toque(); void decir(w); }}><Palabra texto={w} /></button>
          ))}
        </div>
      )}
      {reto.muestra && (
        <button type="button" className="carta a-entrar flex items-center justify-center p-3" style={{ width: larga ? undefined : '34cqmin', height: larga ? '26cqmin' : '34cqmin', minWidth: 96, minHeight: 96, padding: larga ? '0 5cqmin' : undefined }} aria-label="Escuchar otra vez" onClick={() => { fx.toque(); void decir(reto.repite); }}>
          {reto.muestra.arte ? <Arte id={reto.muestra.arte} vivo className="h-full w-full" /> : <span className="lee text-silaba-a" style={{ fontSize: larga ? `min(19cqmin, ${(112 / reto.muestra.texto!.length).toFixed(1)}cqw)` : '26cqmin', lineHeight: 1 }}>{larga ? <Palabra texto={reto.muestra.texto!} /> : caso(reto.muestra.texto!)}</span>}
        </button>
      )}
      <div className="flex w-full flex-wrap items-center justify-center" style={{ gap: '3cqmin' }}>
        {reto.opciones.map((o, i) => {
          const mala = malas.includes(i);
          const lado = enFila ? 'min(36cqmin, 28cqw)' : `${reto.opciones.length > 3 ? 37 : 44}cqmin`;
          return (
            <div key={i} className="a-brotar" style={{ animationDelay: `${i * 90}ms` }}>
              <div className={mala ? '' : 'a-burbuja'} style={{ animationDelay: `${-i * 1.1}s` }}>
                <button type="button" data-opcion={i} aria-label={o.texto ?? o.arte} onClick={(e) => tocar(i, e.currentTarget)} disabled={mala}
                  className={`relative flex items-center justify-center ${mala ? 'a-sacudir' : ''} ${ayuda && i === reto.correcta ? 'a-latir' : ''}`}
                  style={{
                    width: ancho ? 'min(46cqw, 60cqmin)' : lado, height: ancho ? '23cqmin' : lado, minWidth: 76, minHeight: 70, padding: imagen ? '16%' : 0,
                    borderRadius: ancho ? '14cqmin' : '50%', opacity: lista ? (i === reto.correcta ? 0 : 0.4) : mala ? 0.38 : 1, transition: 'opacity .25s, scale .25s', scale: lista && i === reto.correcta ? '1.5' : undefined,
                    background: `radial-gradient(circle at 34% 26%, #fff 0 9%, rgba(255,255,255,.93) 10%, ${TINTES[i % 4]}cc 62%, ${TINTES[i % 4]} 100%)`,
                    boxShadow: ayuda && i === reto.correcta ? '0 0 0 8px #ffe066, 0 0 34px #ffe066' : 'inset 0 0 0 4px rgba(255,255,255,.85), 0 10px 22px rgba(20,10,60,.25)',
                  }}>
                  <span className="flex h-full w-full items-center justify-center" style={{ fontSize: ancho ? `min(13cqmin, calc(min(46cqw, 60cqmin) / ${(Math.max(...reto.opciones.map((x) => x.texto?.length ?? 1)) * 0.92).toFixed(2)}))` : talla(o.texto, 21, 30) }}><Contenido o={o} /></span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
      {fallos > 0 && reto.pista && !imagen && (
        <button type="button" className="a-brotar flex items-center gap-2 rounded-3xl bg-white/80 px-4" style={{ height: '17cqmin', minHeight: 64 }} aria-label={`Pista: ${reto.pista}`} onClick={() => { fx.toque(); void decir(reto.pista!); }}>
          <Arte id={reto.pista} vivo className="h-[90%] aspect-square" />
        </button>
      )}
      {!autoLee && !reto.soloOido && <span className="sr-only">Lee con calma y toca tu respuesta</span>}
    </div>
  );
}
