import { memo } from 'react';
import { Arte } from './Arte';

/** Medalla de oro con listón; al centro va el dibujo de lo que se aprobó. */
export const Medalla = memo(function Medalla({ icono, className = '', brilla }: { icono: string; className?: string; brilla?: boolean }) {
  const pico = Array.from({ length: 40 }, (_, i) => { const a = (i / 40) * Math.PI * 2; const r = i % 2 ? 41 : 45.5; return `${(60 + Math.cos(a) * r).toFixed(1)} ${(88 + Math.sin(a) * r).toFixed(1)}`; }).join('L');
  return (
    <div className={`relative aspect-[120/138] ${className}`} role="img" aria-label="Medalla de oro">
      <svg viewBox="0 0 120 138" className="absolute inset-0 h-full w-full" aria-hidden>
        <path d="M22 0H48L74 52L52 62Z" fill="#e6344a" /><path d="M31 0H40L67 55L59 59Z" fill="#fff" opacity=".85" /><path d="M98 0H72L46 52L68 62Z" fill="#2f6fe0" /><path d="M89 0H80L53 55L61 59Z" fill="#fff" opacity=".85" />
        <path d={`M${pico}Z`} fill="#d98a0a" /><circle cx="60" cy="87" r="40" fill="#ffc72e" /><circle cx="60" cy="87" r="33" fill="#ffe27a" stroke="#e09a12" strokeWidth="2.5" /><path d="M31 72A33 33 0 0 1 62 48" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".9" />
      </svg>
      <Arte id={icono} vivo={brilla} className="absolute left-[27%] top-[42%] h-[42%] w-[46%]" />
    </div>
  );
});
