'use client';
import { useState } from 'react';
import { avaliacoes } from '@/lib/dados';
import { linkWhatsApp } from '@/lib/loja';
import { Entra } from '@/components/ui/Movimento';

export function Avaliacoes() {
  const [parada, setParada] = useState(false);
  return (
    <section id="avaliacoes" aria-labelledby="t-avaliacoes" className="overflow-hidden bg-neve pt-secao pb-[clamp(56px,7vw,104px)]">
      <div className="flex flex-wrap items-end justify-between gap-8 px-margem">
        <Entra><h2 id="t-avaliacoes">Quem já provou</h2></Entra>
        <Entra atraso={0.07}><a href={linkWhatsApp('Oi, Pupra! Quero deixar a minha avaliação:')} target="_blank" rel="noopener" className="botao botao-1">Deixar a minha</a></Entra>
      </div>
      <ul className="sr-only">{avaliacoes.map((a, i) => <li key={i}>{a.nome}, {a.contexto}: {a.texto}</li>)}</ul>
      <div className={`esteiras mt-12 ${parada ? 'parada' : ''}`} aria-hidden="true">
        <div className="esteira" style={{ '--tempo': '70s' } as React.CSSProperties}>
          {[0, 1].map((k) => (
            <div key={k} className="flex shrink-0">
              {avaliacoes.map((a, i) => (
                <div key={i} className="mr-3 flex w-[min(27rem,84vw)] items-center gap-5 rounded-painel bg-white p-6">
                  <img src={`/img/icones/${a.icone}.webp`} alt="" className="size-20 shrink-0 object-contain" />
                  <div>
                    <p><strong className="font-bold">{a.nome}</strong>, {a.contexto.toLowerCase()}</p>
                    {a.nota && <p className="text-acai">{'★'.repeat(a.nota)}</p>}
                    <p className="mt-1.5">{a.texto}</p>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 px-margem motion-reduce:hidden">
        <button type="button" onClick={() => setParada(!parada)} aria-pressed={parada} className="min-h-11 font-semibold underline underline-offset-4">{parada ? 'Retomar o movimento' : 'Pausar o movimento'}</button>
      </div>
    </section>
  );
}
