'use client';
import { useState } from 'react';
import { caminho } from '@/lib/dados';
import { Entra } from '@/components/ui/Movimento';

/** De onde vem o açaí: uma etapa aberta por vez, e a foto acompanha. */
export function Caminho() {
  const [aberta, setAberta] = useState(0);
  return (
    <section id="caminho" aria-labelledby="t-caminho" className="grid grid-cols-[5fr_7fr] items-stretch gap-x-[clamp(32px,6vw,96px)] gap-y-8 bg-neve px-margem py-secao max-md:grid-cols-1">
      <div className="flex flex-col justify-between gap-12 max-md:contents">
        <Entra><h2 id="t-caminho">Do pé<br />ao copo</h2></Entra>
        <ul className="max-md:order-3">
          {caminho.map((c, i) => {
            const ativa = i === aberta;
            return (
              <li key={c.nome}>
                <h3>
                  <button type="button" aria-expanded={ativa} aria-controls={`etapa-${i}`} onClick={() => setAberta(i)}
                    className={`w-full py-2.5 text-left font-black uppercase transition-opacity duration-200 [font-stretch:inherit] ${ativa ? 'text-acai' : 'opacity-55 hover:opacity-100'}`}>{c.nome}</button>
                </h3>
                <div id={`etapa-${i}`} inert={!ativa} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-saida motion-reduce:transition-none ${ativa ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] opacity-0'}`}>
                  <p className="max-w-104 overflow-hidden text-lead"><span className="block pb-5">{c.texto}</span></p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <Entra atraso={0.07} className="max-md:order-2">
        <div className="relative aspect-5/4 overflow-hidden rounded-painel">
          {caminho.map((c, i) => (
            <img key={c.foto} src={`/img/fotos/${c.foto}.webp`} alt={c.alt} aria-hidden={i !== aberta} width={1200} height={960} loading="lazy"
              className={`absolute inset-0 size-full object-cover transition-[opacity,scale] duration-500 ease-saida motion-reduce:transition-none ${i === aberta ? '' : 'scale-104 opacity-0'}`} />
          ))}
        </div>
      </Entra>
    </section>
  );
}
