import Link from 'next/link';
import { complementoIds } from '@/lib/dados';
import { Entra } from '@/components/ui/Movimento';

/** Banner do tamanho da tela depois dos favoritos: leva para o montador quem não quer um copo pronto. */
export function Convite() {
  return (
    <section aria-labelledby="t-convite" data-fundo="escuro" className="escuro group relative isolate flex min-h-[max(100svh,520px)] flex-col justify-center overflow-hidden bg-acai px-margem pt-20 pb-10 text-white max-md:min-h-[max(100svh,750px)] max-md:justify-start max-md:pt-24">
      <img src="/img/fotos/cena.webp" alt="Copo de açaí com frutas sobre a grama, com palmeiras ao fundo" width={1536} height={864} loading="lazy"
        className="convite-foto absolute inset-0 -z-10 size-full object-cover object-[70%_70%] max-md:top-auto max-md:h-[56%] max-md:object-[86%_100%]" />
      <Entra>
        <p className="flex items-center gap-4 font-semibold whitespace-nowrap">
          {complementoIds.length} complementos
          <span aria-hidden="true" className="flex">
            {['morango', 'granola', 'kiwi'].map((n) => <span key={n} className="-ml-2.5 grid size-11 place-items-center rounded-full border-2 border-white bg-neve first:ml-0"><img src={`/img/icones/${n}.webp`} alt="" className="size-7 object-contain" /></span>)}
          </span>
        </p>
        <h2 id="t-convite" className="mt-5 text-[clamp(2.125rem,.6rem+4.4vw,6rem)] leading-[.95]">Monte o copo<br />do seu jeito</h2>
        <p className="mt-5 max-w-96 text-lead">Escolha o tamanho, a base e o que vai por cima. O copo se monta na tela e o preço acompanha.</p>
        <Link href="/monte" className="botao botao-1 mt-7 min-h-16 gap-5 pr-2">
          Começar a montar
          <span className="grid size-12 place-items-center rounded-full bg-acai text-white transition-transform duration-200 ease-saida group-hover:rotate-45">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500" /></svg>
          </span>
        </Link>
      </Entra>
    </section>
  );
}
