import Link from 'next/link';
import type { ReactNode } from 'react';
import { reais } from '@/lib/copo';
import { baseIds, bases, complemento, complementoIds, favoritos, grupos, maximoRecheios, precoExtra, recheioIds, recheios, tamanhoIds, tamanhos } from '@/lib/dados';
import { Entra } from '@/components/ui/Movimento';

/** O que a loja serve, por escrito: quem chega sem conhecer entende o que é e quanto custa. */
export function Cardapio() {
  const primeiro = tamanhos[tamanhoIds[0]];
  return (
    <section id="cardapio" aria-labelledby="t-cardapio" className="grid grid-cols-[5fr_7fr] gap-x-[clamp(32px,6vw,96px)] gap-y-10 bg-neve px-margem py-secao max-md:grid-cols-1">
      <div className="md:sticky md:top-28 md:self-start">
        <Entra>
          <h2 id="t-cardapio" className="whitespace-nowrap md:text-[clamp(2rem,4.3vw,5rem)]">O que tem<br />na Pupra</h2>
          <p className="mt-7 max-w-lg text-lead">Açaí batido na hora e servido no copo, de 300 ml a 1 litro, a partir de {reais(primeiro.preco)}. Você pede um dos {favoritos.length} favoritos já prontos ou escolhe tudo: a base, o recheio do meio e o que entra em cada camada.</p>
          <p className="mt-4 max-w-lg text-lead">O preço do copo já inclui a base e de {primeiro.inclusos} a {tamanhos[1000].inclusos} complementos, conforme o tamanho.</p>
          <Link href="/monte" className="botao botao-1 mt-8">Montar o meu</Link>
        </Entra>
      </div>
      <div className="space-y-2">
        <Grupo titulo="Bases" nota="Escolha uma">
          {baseIds.map((id) => <Item key={id} img={`copo/copo-${id}`} nome={bases[id].nome} detalhe={bases[id].frase} preco={bases[id].preco} />)}
        </Grupo>
        <Grupo titulo="Recheios" nota={`Até ${maximoRecheios}, mesclados no açaí`}>
          {recheioIds.map((id) => <Item key={id} img={`icones/${recheios[id].icone}`} nome={recheios[id].nome} preco={recheios[id].preco} />)}
        </Grupo>
        {grupos.map((g) => (
          <Grupo key={g.id} titulo={g.nome} nota={`À sua escolha. Além do que já vem no preço, ${reais(precoExtra)} cada`}>
            {complementoIds.filter((id) => complemento(id).grupo === g.id).map((id) => <Item key={id} img={`icones/${id}`} nome={complemento(id).nome} />)}
          </Grupo>
        ))}
      </div>
    </section>
  );
}

function Grupo({ titulo, nota, children }: { titulo: string; nota: string; children: ReactNode }) {
  return (
    <Entra className="rounded-painel bg-white p-[clamp(20px,2.4vw,36px)]">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1"><h3>{titulo}</h3><p>{nota}</p></div>
      <ul className="mt-5 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-x-4 gap-y-3 max-md:grid-cols-2">{children}</ul>
    </Entra>
  );
}

function Item({ img, nome, detalhe, preco }: { img: string; nome: string; detalhe?: string; preco?: number }) {
  return (
    <li className="flex items-center gap-3">
      <img src={`/img/${img}.webp`} alt="" loading="lazy" className="size-13 shrink-0 object-contain max-md:size-10" />
      <p className="leading-tight"><strong className="font-semibold">{nome}</strong>{detalhe && <span className="block text-peq">{detalhe}</span>}{!!preco && <span className="block text-peq whitespace-nowrap">+ {reais(preco)}</span>}</p>
    </li>
  );
}
