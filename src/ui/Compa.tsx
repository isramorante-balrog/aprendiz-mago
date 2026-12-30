import { memo } from 'react';

export type Animo = 'calma' | 'habla' | 'celebra' | 'piensa';
/** Chispa, el Compañero Mago: guía, celebra y anima. Nunca regaña. */
export const Compa = memo(function Compa({ animo = 'calma', className = '' }: { animo?: Animo; className?: string }) {
  const feliz = animo === 'celebra';
  return (
    <svg viewBox="0 0 130 150" className={`chispa ${animo} ${className}`} style={{ overflow: 'visible' }} role="img" aria-label="Chispa, tu compañero mago">
      <ellipse cx="62" cy="146" rx="34" ry="5" fill="rgba(25,15,55,.22)" />
      <g className="cuerpo">
        <path d="M30 104Q8 118 10 142Q36 150 62 146Q90 150 114 142Q114 118 94 104Z" fill="#3a2f8f" />
        <path d="M94 104Q114 118 114 142Q104 146 92 146Q100 122 88 106Z" fill="rgba(20,10,60,.25)" />
        <ellipse cx="48" cy="143" rx="13" ry="6" fill="#ff9a3d" />
        <ellipse cx="78" cy="143" rx="13" ry="6" fill="#ff9a3d" />
        <path d="M62 40Q104 40 106 88Q106 138 62 138Q18 138 18 88Q20 40 62 40Z" fill="#38b6a8" />
        <path d="M20 100Q30 132 62 132Q96 132 105 98Q104 138 62 138Q22 138 20 100Z" fill="rgba(20,10,60,.16)" />
        <ellipse cx="62" cy="112" rx="26" ry="22" fill="#d6f7e4" />
        <path d="M52 108q4 5 8 0M64 108q4 5 8 0M58 118q4 5 8 0" stroke="#8fd8bd" strokeWidth="2.6" fill="none" strokeLinecap="round" />
        <path d={feliz ? 'M22 88Q0 72 6 54Q22 58 32 78Z' : 'M22 88Q6 100 10 118Q26 116 32 100Z'} fill="#2f9d92" />
        <circle cx="45" cy="74" r="19" fill="#eafff4" />
        <circle cx="80" cy="74" r="19" fill="#eafff4" />
        <g className="ojo">
          {feliz ? (
            <path d="M34 76Q45 62 56 76M69 76Q80 62 91 76" stroke="#2b2350" strokeWidth="5" fill="none" strokeLinecap="round" />
          ) : (
            <>
              <circle cx={animo === 'piensa' ? 49 : 47} cy={animo === 'piensa' ? 69 : 75} r="11" fill="#2b2350" />
              <circle cx={animo === 'piensa' ? 82 : 78} cy={animo === 'piensa' ? 69 : 75} r="11" fill="#2b2350" />
              <circle cx="51" cy="70" r="4" fill="#fff" /><circle cx="82" cy="70" r="4" fill="#fff" />
              <circle cx="44" cy="80" r="2" fill="#fff" /><circle cx="75" cy="80" r="2" fill="#fff" />
            </>
          )}
        </g>
        <ellipse cx="29" cy="92" rx="6" ry="4" fill="rgba(255,100,130,.5)" />
        <ellipse cx="96" cy="92" rx="6" ry="4" fill="rgba(255,100,130,.5)" />
        <g className="boca">
          <path d="M52 88Q62 82 73 88Q72 101 62 101Q53 101 52 88Z" fill="#f79a2e" />
          <path d="M55 90Q62 88 70 90Q68 98 62 98Q56 98 55 90Z" fill="#8a2f3a" />
        </g>
        <path d="M20 50Q42 8 72 -14Q88 -20 84 -4L82 4Q94 24 104 48Q62 62 20 50Z" fill="#4a3cb8" />
        <path d="M72 -14Q88 -20 84 -4L82 4Q94 24 104 48Q92 52 80 54Q86 20 72 -14Z" fill="rgba(20,10,60,.2)" />
        <path d="M27 38Q60 52 98 36L104 48Q62 62 20 50Z" fill="#ffc72e" />
        <ellipse cx="62" cy="51" rx="54" ry="8" fill="#4a3cb8" />
        <ellipse cx="62" cy="49" rx="54" ry="7" fill="#5c4dd0" />
        <path d="M56 12l3.5 7 7.5 1-5.5 5.2 1.4 7.6-6.9-3.7-6.9 3.7 1.4-7.6L45 20l7.5-1z" fill="#ffe28a" />
        <circle cx="76" cy="24" r="3" fill="#ffe28a" /><circle cx="70" cy="2" r="2.4" fill="#ffe28a" />
        <g className="varita">
          <path d="M97 92L116 58" stroke="#8a5330" strokeWidth="6" strokeLinecap="round" />
          <circle cx="98" cy="92" r="9" fill="#2f9d92" />
          <path className="estrella" d="M118 34l5 10 11 1.6-8 7.8 1.9 11-9.9-5.2-9.9 5.2 1.9-11-8-7.8 11-1.6z" fill="#ffd84a" stroke="#ffb02e" strokeWidth="2" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  );
});
