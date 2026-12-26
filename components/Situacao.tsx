'use client';
import { useEffect, useState } from 'react';
import { semana, situacao } from '@/lib/loja';

/** Calculado só no navegador: a página é gerada antes e não sabe que horas são para quem lê. */
function useSituacao() {
  const [s, setS] = useState<ReturnType<typeof situacao>>();
  useEffect(() => {
    const ler = () => setS(situacao());
    ler();
    const id = setInterval(ler, 60_000);
    return () => clearInterval(id);
  }, []);
  return s;
}

export function Situacao({ className = '' }: { className?: string }) {
  const s = useSituacao();
  return (
    <p className={`flex min-h-[1.5em] items-center gap-2.5 font-semibold ${className}`}>
      {s && <><span className={`size-2.5 rounded-full ${s.aberto ? 'bg-aberto' : 'bg-fechado'}`} aria-hidden="true" />{s.texto}</>}
    </p>
  );
}

export function Horarios() {
  const s = useSituacao();
  return (
    <table className="w-full tabular-nums">
      <caption className="sr-only">Horário de funcionamento</caption>
      <tbody>
        {semana.map((d) => (
          <tr key={d.dia} className={d.dia === s?.dia ? 'font-bold' : ''}>
            <th scope="row" className="py-1 text-left [font-weight:inherit]">{d.nome}</th>
            <td className="py-1 text-right">{d.texto}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
