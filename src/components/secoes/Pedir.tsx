'use client';
import { useState } from 'react';
import { jeitos, pagamento } from '@/lib/dados';
import { linkMapa, linkWhatsApp } from '@/lib/loja';
import { Entra } from '@/components/ui/Movimento';

/** Na loja, retirada ou entrega: o painel escolhido se abre e os outros dão lugar. No celular ficam todos abertos. */
export function Pedir() {
  const [aberto, setAberto] = useState(0);
  return (
    <section id="pedir" aria-labelledby="t-pedir" className="bg-white px-margem py-secao">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6">
        <Entra><h2 id="t-pedir">Três jeitos<br />de tomar</h2></Entra>
        <Entra atraso={0.07}><p className="max-w-md text-lead">Dá para tomar no balcão, passar para buscar ou receber em casa. O cardápio e o preço do copo são os mesmos.</p></Entra>
      </div>
      <Entra className="mt-14 max-md:mt-9">
        <div className="flex h-[clamp(440px,44vw,620px)] gap-2 max-md:h-auto max-md:flex-col">
          {jeitos.map((j, i) => {
            const ativo = i === aberto;
            return (
              <article key={j.id} data-ativo={ativo} onMouseEnter={() => setAberto(i)} onClick={() => setAberto(i)} onFocus={() => setAberto(i)}
                className="jeito escuro group relative min-w-0 overflow-hidden rounded-painel bg-tinta text-white max-md:aspect-4/5">
                <img src={`/img/fotos/${j.id}.webp`} alt={j.alt} width={1000} height={1250} loading="lazy" className="absolute inset-0 size-full object-cover" />
                <div className="veu absolute inset-0" />
                <div className="absolute inset-x-0 bottom-0 p-[clamp(20px,2.4vw,36px)]">
                  <h3 className="text-[clamp(1.5rem,2.3vw,2.5rem)] whitespace-nowrap"><button type="button" aria-expanded={ativo} className="uppercase max-md:pointer-events-none">{j.nome}</button></h3>
                  <div className="mais-info">
                    <div className="w-[min(26rem,74vw)] overflow-hidden">
                      <p className="pt-3">{j.texto}</p>
                      <a href={j.id === 'pedir-loja' ? linkMapa : linkWhatsApp(j.mensagem)} target="_blank" rel="noopener" className="botao botao-1 mt-5">{j.acao}</a>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </Entra>
      <p className="mt-6 text-lead">{pagamento}</p>
    </section>
  );
}
