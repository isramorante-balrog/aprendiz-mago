type P = { className?: string };
const S = ({ className = 'w-9 h-9', children, vb = '0 0 32 32' }: P & { children: React.ReactNode; vb?: string }) => (
  <svg viewBox={vb} className={className} fill="none" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>{children}</svg>
);
export const IcAtras = (p: P) => <S {...p}><path d="M19 6L9 16l10 10" /></S>;
export const IcCerrar = (p: P) => <S {...p}><path d="M8 8l16 16M24 8L8 24" /></S>;
export const IcBocina = (p: P) => <S {...p}><path d="M5 12v8h5l7 6V6l-7 6z" fill="currentColor" /><path d="M22 11q3 5 0 10M26 7q6 9 0 18" /></S>;
export const IcAlto = (p: P) => <S {...p}><rect x="7" y="7" width="18" height="18" rx="3" fill="currentColor" /></S>;
export const IcPlay = (p: P) => <S {...p}><path d="M10 6l16 10-16 10z" fill="currentColor" /></S>;
export const IcAdelante = (p: P) => <S {...p}><path d="M4 7l11 9-11 9zM16 7l11 9-11 9z" fill="currentColor" /></S>;
export const IcCandado = (p: P) => <S {...p}><rect x="6" y="14" width="20" height="13" rx="4" fill="currentColor" /><path d="M10 14v-3a6 6 0 0112 0v3" /></S>;
export const IcCheck = (p: P) => <S {...p}><path d="M6 17l7 7L26 9" /></S>;
export const IcMas = (p: P) => <S {...p}><path d="M16 6v20M6 16h20" /></S>;
export const IcMenos = (p: P) => <S {...p}><path d="M6 16h20" /></S>;
export const IcLapiz = (p: P) => <S {...p}><path d="M6 26l2-7L21 6l5 5-13 13z" /></S>;
export const IcBasura = (p: P) => <S {...p}><path d="M6 9h20M12 9V6h8v3M9 9l1 17h12l1-17M14 14v7M18 14v7" /></S>;
export const IcRepetir = (p: P) => <S {...p}><path d="M25 16a9 9 0 11-3-6.7M25 5v6h-6" /></S>;
export const IcCamara = (p: P) => <S {...p}><rect x="4" y="9" width="24" height="17" rx="4" /><path d="M11 9l2-4h6l2 4" /><circle cx="16" cy="17" r="5" /></S>;
export const IcImagen = (p: P) => <S {...p}><rect x="4" y="6" width="24" height="20" rx="4" /><path d="M5 22l7-7 5 5 4-4 6 6" /><circle cx="21" cy="12" r="1.5" /></S>;
export const IcPadres = (p: P) => <S {...p}><circle cx="11" cy="10" r="4" /><circle cx="22" cy="13" r="3" /><path d="M4 26q0-9 7-9t7 9M18 20q8-3 9 6" /></S>;
export const IcDescarga = (p: P) => <S {...p}><path d="M16 5v14M10 14l6 6 6-6M6 26h20" /></S>;

export function Moneda({ tipo, className = 'w-10 h-10' }: { tipo: 'plata' | 'oro'; className?: string }) {
  const o = tipo === 'oro';
  const [a, b, c, d] = o ? ['#b8720a', '#ffc72e', '#ffe98a', '#e09a1a'] : ['#6d7c99', '#c3cee2', '#f4f8ff', '#97a5c0'];
  return (
    <svg viewBox="0 0 48 48" className={className} aria-label={o ? 'moneda de oro' : 'moneda de plata'} role="img">
      <circle cx="24" cy="25.5" r="21.5" fill={a} /><circle cx="24" cy="23" r="21.5" fill={b} /><circle cx="24" cy="23" r="16.5" fill={d} /><circle cx="24" cy="23" r="15" fill={b} />
      <path d={o ? 'M24 11l3.7 7.6 8.3 1.2-6 5.8 1.4 8.3-7.4-3.9-7.4 3.9 1.4-8.3-6-5.8 8.3-1.2z' : 'M24 12q8 3 8 3 1 12-8 18-9-6-8-18 0 0 8-3z'} fill={c} stroke={d} strokeWidth="1" />
      <path d="M9 17Q13 7 23 5.5" stroke="#fff" strokeWidth="3" fill="none" strokeLinecap="round" opacity=".9" />
    </svg>
  );
}
