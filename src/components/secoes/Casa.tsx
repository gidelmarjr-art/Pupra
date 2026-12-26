import { contato } from '@/lib/dados';
import { linkMapa } from '@/lib/loja';
import { Entra } from '@/components/ui/Movimento';
import { Horarios, Situacao } from '@/components/ui/Situacao';

const FOTOS = [
  { src: 'maos', alt: 'Mãos com luvas cor de açaí colocando morango sobre um copo de açaí', w: 900, h: 1125 },
  { src: 'cesto', alt: 'Cesto de palha cheio de açaí recém-colhido à beira do rio', w: 900, h: 1125 },
  { src: 'batida', alt: 'Açaí grosso caindo do liquidificador para o copo', w: 900, h: 1125 },
] as const;
const FATOS = [
  { icone: 'liquidificador', t: 'Batido na hora', d: 'O liquidificador só liga depois que o seu pedido chega.' },
  { icone: 'gelo', t: 'Chega gelado', d: 'O copo viaja em embalagem térmica, direto da loja.' },
  { icone: 'copo', t: 'Tudo à vista', d: 'As frutas ficam no balcão. Você aponta, a gente põe no copo.' },
] as const;

export function Casa() {
  return (
    <section id="casa" aria-labelledby="t-casa" data-fundo="escuro" className="escuro overflow-hidden bg-tinta pt-secao pb-secao text-white">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-6 px-margem">
        <Entra><h2 id="t-casa">Grosso<br />de verdade</h2></Entra>
        <Entra atraso={0.07} className="max-w-md"><p className="text-lead">A Pupra é uma açaiteria de balcão aberto. Você vê a polpa sair do congelador, o liquidificador trabalhar e o copo ser montado na sua frente.</p></Entra>
      </div>

      <div className="mt-16 flex -rotate-2 gap-3 px-3 max-md:mt-10 max-md:gap-2 max-md:px-0">
        {FOTOS.map((f, i) => (
          <Entra key={f.src} atraso={i * 0.08} className="min-w-0 flex-1 max-md:odd:hidden max-md:first:block">
            <div className="aspect-4/5 overflow-hidden rounded-[20px]"><img src={`/img/fotos/${f.src}.webp`} alt={f.alt} width={f.w} height={f.h} loading="lazy" className="size-full scale-104 object-cover transition-transform duration-700 ease-saida hover:scale-110" /></div>
          </Entra>
        ))}
      </div>

      <ul className="mt-24 grid grid-cols-3 gap-margem px-margem max-md:mt-14 max-md:grid-cols-1 max-md:gap-8">
        {FATOS.map((f, i) => (
          <li key={f.icone}><Entra atraso={i * 0.08} className="flex items-center gap-5">
            <img src={`/img/3d/${f.icone}.webp`} alt="" loading="lazy" className="flutua h-[clamp(96px,10vw,150px)] w-[clamp(84px,9vw,136px)] shrink-0 object-contain" style={{ '--d': `${-i}s` } as React.CSSProperties} />
            <div><h3>{f.t}</h3><p className="mt-2 max-w-64">{f.d}</p></div>
          </Entra></li>
        ))}
      </ul>

      <Entra className="mt-24 px-margem max-md:mt-14">
        <div id="visite" className="grid scroll-mt-24 grid-cols-[7fr_5fr] overflow-hidden rounded-painel bg-tinta2 max-md:grid-cols-1">
          <img src="/img/fotos/loja.webp" alt="Balcão da açaiteria ao anoitecer, com azulejos escuros e banquinhos altos" width={1400} height={933} loading="lazy" className="size-full min-h-72 object-cover" />
          <div className="flex flex-col p-[clamp(24px,3.4vw,52px)]">
            <h3 className="text-[clamp(1.75rem,2.6vw,2.75rem)]">Venha tomar aqui</h3>
            <div className="mt-4"><Situacao /></div>
            <address className="mt-2 text-lead not-italic">{contato.endereco.map((l) => <span key={l} className="block">{l}</span>)}</address>
            <div className="mt-6"><Horarios /></div>
            <a href={linkMapa} target="_blank" rel="noopener" className="botao botao-1 mt-8 self-start">Ver no mapa</a>
          </div>
        </div>
      </Entra>
    </section>
  );
}
