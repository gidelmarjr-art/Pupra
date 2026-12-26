import Link from 'next/link';
import { complementoIds } from '@/lib/dados';
import { Entra } from './Movimento';

/** Faixa discreta depois dos favoritos: leva para o montador quem não quer um copo pronto. */
export function Convite() {
  return (
    <section aria-labelledby="t-convite" className="bg-white px-margem py-margem">
      <Entra>
        <div data-fundo="escuro" className="escuro group relative isolate mx-auto flex min-h-[clamp(420px,44vw,520px)] max-w-[1080px] flex-col items-start justify-center overflow-hidden rounded-painel bg-acai p-[clamp(24px,4vw,60px)] text-white max-md:min-h-[660px] max-md:justify-start">
          <img src="/img/foto-cena.webp" alt="Copo de açaí com frutas sobre a grama, com palmeiras ao fundo" width={1536} height={864} loading="lazy"
            className="convite-foto absolute inset-0 -z-10 size-full object-cover object-[50%_70%] max-md:top-auto max-md:h-[62%] max-md:object-[86%_100%]" />
          <p className="flex items-center gap-4 font-semibold whitespace-nowrap">
            {complementoIds.length} complementos
            <span aria-hidden="true" className="flex">
              {['morango', 'granola', 'kiwi'].map((n) => <span key={n} className="-ml-2.5 grid size-11 place-items-center rounded-full border-2 border-white bg-neve first:ml-0"><img src={`/img/icone-${n}.webp`} alt="" className="size-7 object-contain" /></span>)}
            </span>
          </p>
          <h2 id="t-convite" className="mt-5 text-[clamp(1.75rem,1rem+2.5vw,3.5rem)] leading-[.95]">Monte o copo<br />do seu jeito</h2>
          <p className="mt-4 max-w-80">Escolha o tamanho, a base e o que vai por cima. O copo se monta na tela e o preço acompanha.</p>
          <Link href="/monte" className="botao botao-1 mt-7 min-h-16 gap-5 pr-2">
            Começar a montar
            <span className="grid size-12 place-items-center rounded-full bg-acai text-white transition-transform duration-200 ease-saida group-hover:rotate-45">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M8.500 7H17v8.500" /></svg>
            </span>
          </Link>
        </div>
      </Entra>
    </section>
  );
}
