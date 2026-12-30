import { useEffect, useRef, useState } from 'react';
import { fx } from '../audio/efectos';
import { tacto } from '../core/haptica';
import { pinCorrecto, useEstado } from '../core/estado';
import { Boton, Modal } from './basicos';
import { IcCandado, IcCerrar } from './iconos';

const MAX = 5;
const PAUSA = 30_000;
let errores = 0;
let bloqueado = 0;

function Teclado({ onTecla, apagado }: { onTecla: (t: string) => void; apagado?: boolean }) {
  return (
    <div className="mx-auto grid grid-cols-3 gap-3" style={{ width: 240 }}>
      {['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'].map((t, i) => t ? (
        <button key={i} type="button" disabled={apagado} aria-label={t === '⌫' ? 'Borrar' : t} onClick={() => { fx.toque(); tacto.leve(); onTecla(t); }} className="h-16 rounded-2xl bg-[#ece6fa] text-2xl font-semibold text-tinta shadow-[0_4px_0_#c3b6e6] transition-transform active:translate-y-1 active:shadow-none disabled:opacity-40">{t}</button>
      ) : <span key={i} />)}
    </div>
  );
}
const nuevaCuenta = () => { const a = 12 + Math.floor(Math.random() * 18); const b = 3 + Math.floor(Math.random() * 7); const c = 11 + Math.floor(Math.random() * 39); return { texto: `${a} × ${b} + ${c}`, valor: String(a * b + c) }; };

type Paso = 'pin' | 'cuenta' | 'crear' | 'repetir';
/** Diálogo de acceso para adultos: PIN, o una cuenta mental la primera vez y al olvidarlo. */
export function Acceso({ motivo, onListo, onCerrar, cambiar }: { motivo: string; onListo: () => void; onCerrar: () => void; /** Entra directo a elegir un PIN nuevo. */ cambiar?: boolean }) {
  const pin = useEstado((s) => s.pin);
  const ponerPin = useEstado((s) => s.ponerPin);
  const [paso, setPaso] = useState<Paso>(cambiar ? 'crear' : pin ? 'pin' : 'cuenta');
  const [cuenta, setCuenta] = useState(nuevaCuenta);
  const [v, setV] = useState('');
  const [nuevo, setNuevo] = useState('');
  const [aviso, setAviso] = useState('');
  const [mal, setMal] = useState(0);
  const [resta, setResta] = useState(0);
  const ocupado = useRef(false);

  useEffect(() => {
    const f = () => setResta(Math.max(0, Math.ceil((bloqueado - Date.now()) / 1000)));
    f();
    const t = setInterval(f, 500);
    return () => clearInterval(t);
  }, []);
  const falla = (m: string) => {
    fx.suave();
    tacto.medio();
    setMal((n) => n + 1);
    setV('');
    if (++errores >= MAX) { errores = 0; bloqueado = Date.now() + PAUSA; setResta(PAUSA / 1000); setAviso('Demasiados intentos. Espera un momento.'); } else setAviso(m);
  };
  const tecla = async (t: string) => {
    if (resta || ocupado.current) return;
    setAviso('');
    if (t === '⌫') return setV((x) => x.slice(0, -1));
    const n = (v + t).slice(0, 4);
    setV(n);
    if (paso === 'cuenta') {
      if (n.length < cuenta.valor.length) return;
      if (n === cuenta.valor) { errores = 0; setV(''); setPaso('crear'); } else { falla('No es ese resultado. Prueba con otra cuenta.'); setCuenta(nuevaCuenta()); }
      return;
    }
    if (n.length < 4) return;
    ocupado.current = true;
    if (paso === 'pin') {
      if (await pinCorrecto(n)) { errores = 0; fx.encaja(); onListo(); } else falla('Ese no es el PIN.');
    } else if (paso === 'crear') { setNuevo(n); setV(''); setPaso('repetir'); }
    else if (n === nuevo) { await ponerPin(n); fx.encaja(); onListo(); }
    else { falla('No coinciden. Elige tu PIN otra vez.'); setNuevo(''); setPaso('crear'); }
    ocupado.current = false;
  };
  const titulo = { pin: 'Zona para adultos', cuenta: 'Solo para adultos', crear: cambiar ? 'Elige tu PIN nuevo' : 'Crea tu PIN de 4 números', repetir: 'Escríbelo otra vez' }[paso];
  return (
    <Modal titulo={titulo} onCerrar={onCerrar} className="w-[min(94vw,680px)]">
      <button type="button" onClick={onCerrar} aria-label="Cerrar" className="absolute right-3 top-3 z-10 flex h-14 w-14 items-center justify-center rounded-full text-tinta/60"><IcCerrar className="h-7 w-7" /></button>
      <div className="grid items-center gap-5 landscape:grid-cols-2">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-uva text-white shadow-[0_5px_0_#4b3190]"><IcCandado className="h-9 w-9" /></div>
          <h2 className="text-2xl font-bold">{titulo}</h2>
          <p className="max-w-72 text-base text-tinta/75">{paso === 'cuenta' ? 'Resuelve la cuenta para continuar.' : paso === 'pin' ? motivo : 'Lo pediremos para entregar premios y cambiar ajustes.'}</p>
          {paso === 'cuenta' ? (
            <div className="text-3xl font-bold tabular-nums">{cuenta.texto} = <span className="inline-block min-w-16 border-b-4 border-uva text-uva">{v || ' '}</span></div>
          ) : (
            <div key={mal} className={`flex gap-3 ${mal ? 'a-sacudir' : ''}`} aria-label={`${v.length} de 4 números`}>
              {[0, 1, 2, 3].map((i) => <span key={i} className={`h-6 w-6 rounded-full border-4 border-uva transition-colors ${i < v.length ? 'bg-uva' : ''}`} />)}
            </div>
          )}
          <p className="min-h-6 text-base font-semibold text-coral" role="status">{resta ? `Espera ${resta} segundos.` : aviso}</p>
          {paso === 'pin' && <button type="button" className="min-h-12 px-3 text-base text-uva underline" onClick={() => { fx.toque(); setV(''); setAviso(''); setPaso('cuenta'); }}>Olvidé mi PIN</button>}
        </div>
        <Teclado onTecla={(t) => void tecla(t)} apagado={resta > 0} />
      </div>
    </Modal>
  );
}
/** Confirmación sencilla para acciones que no se pueden deshacer. */
export function Confirmar({ titulo, texto, si, onSi, onNo }: { titulo: string; texto: string; si: string; onSi: () => void; onNo: () => void }) {
  return (
    <Modal titulo={titulo} onCerrar={onNo} className="w-[min(92vw,440px)] text-center">
      <h2 className="text-2xl font-bold">{titulo}</h2>
      <p className="my-4 text-lg text-tinta/80">{texto}</p>
      <div className="flex justify-center gap-4"><Boton color="crema" onClick={onNo}>Cancelar</Boton><Boton color="coral" onClick={onSi}>{si}</Boton></div>
    </Modal>
  );
}
