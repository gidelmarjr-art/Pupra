import { useId } from 'react';

/** Pingos de açaí na borda de uma seção. [largura, comprimento] de cada pingo; o vão entre eles é fixo. */
const PINGOS = [[46, 58], [30, 26], [58, 92], [34, 40], [40, 20], [52, 70], [28, 34], [44, 50], [62, 24], [32, 78]] as const;
const VAO = 26;
const LADO = PINGOS.reduce((t, [w]) => t + w + VAO, 0);
const caminho = PINGOS.reduce((d, [w, l]) => `${d}V${l}a${w / 2} ${w / 2} 0 0 0 ${w} 0V${VAO / 2}a${VAO / 2} ${VAO / 2} 0 0 1 ${VAO} 0`, `M0 0V${VAO / 2}`) + 'V0Z';

export function Escorre({ cor, className = '' }: { cor: string; className?: string }) {
  const id = useId();
  return (
    <svg aria-hidden="true" className={`pointer-events-none absolute inset-x-0 w-full h-32 transition-[color] duration-400 ${className}`} style={{ color: cor }}>
      <defs><pattern id={id} width={LADO} height="128" patternUnits="userSpaceOnUse"><path d={caminho} fill="currentColor" /></pattern></defs>
      <rect width="100%" height="128" fill={`url(#${id})`} />
    </svg>
  );
}
