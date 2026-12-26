'use client';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import Link from 'next/link';
import { useRef, useState } from 'react';
import { precoDe, reais, type Montagem } from '@/lib/copo';
import { complementoIds } from '@/lib/dados';
import { Copo } from './Copo';

/* Cada trecho da rolagem põe mais uma coisa no copo. */
const CENAS: readonly { nome: string; m: Montagem }[] = [
  { nome: 'Copo de 500 ml', m: { tamanho: 500, base: null, recheio: [], complementos: [] } },
  { nome: 'Açaí tradicional', m: { tamanho: 500, base: 'tradicional', recheio: [], complementos: [] } },
  { nome: 'Creme de ninho', m: { tamanho: 500, base: 'tradicional', recheio: ['ninho'], complementos: [] } },
  { nome: 'Kiwi', m: { tamanho: 500, base: 'tradicional', recheio: ['ninho'], complementos: ['kiwi'] } },
  { nome: 'Morango', m: { tamanho: 500, base: 'tradicional', recheio: ['ninho'], complementos: ['kiwi', 'morango'] } },
  { nome: 'Leite condensado', m: { tamanho: 500, base: 'tradicional', recheio: ['ninho'], complementos: ['kiwi', 'morango', 'leite-condensado'] } },
];

/** Demonstração do montador: a rolagem monta um copo inteiro. */
export function Monte() {
  const ref = useRef<HTMLElement>(null);
  const [cena, setCena] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 40%', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (v) => setCena(Math.min(CENAS.length - 1, Math.max(0, Math.floor(v * 6.6)))));
  const atual = CENAS[cena]!;
  return (
    <section ref={ref} id="monte" aria-labelledby="t-monte" className="foco-claro relative h-[380svh] bg-roxo text-white motion-reduce:h-auto">
      <div className="sticky top-0 grid h-svh min-h-[600px] grid-cols-[1fr_minmax(34vw,1fr)_1fr] items-center overflow-hidden px-margem max-md:block max-md:pt-22">
        <div className="relative z-10">
          <h2 id="t-monte">Monte<br />o seu</h2>
          <p className="mt-5 max-w-88 text-lead max-md:mt-3 max-md:text-base">Quatro tamanhos, cinco bases e {complementoIds.length} complementos. O copo cresce na tela e o preço acompanha.</p>
          <Link href="/monte" className="botao mt-7 bg-lima text-tinta max-md:hidden">Abrir o montador</Link>
        </div>
        <Copo montagem={atual.m} folga={0.3} className="relative -mx-[12vw] mb-[3svh] h-[84svh] self-end max-md:absolute max-md:inset-x-0 max-md:mx-0 max-md:bottom-36 max-md:h-[50svh]" />
        <div className="relative z-10 text-right max-md:absolute max-md:inset-x-margem max-md:bottom-6 max-md:text-left">
          <ol className="space-y-1 font-titulo text-[clamp(1.25rem,1.9vw,2rem)] leading-tight font-black uppercase max-md:hidden">
            {CENAS.map((c, i) => <li key={c.nome} className={`transition-[opacity,transform] duration-300 ease-saida ${i <= cena ? 'opacity-100' : 'translate-x-4 opacity-25'} ${i === cena ? 'text-lima' : ''}`}>{c.nome}</li>)}
          </ol>
          <div className="mt-6 max-md:mt-0 max-md:flex max-md:items-center max-md:justify-between">
            <p className="font-titulo text-[clamp(2.5rem,5vw,5rem)] leading-none font-black tabular-nums"><motion.span key={precoDe(atual.m)} className="block" initial={{ transform: 'translateY(-20%)' }} animate={{ transform: 'translateY(0%)' }} transition={{ type: 'spring', duration: 0.4, bounce: 0.5 }}>{reais(precoDe(atual.m))}</motion.span></p>
            <Link href="/monte" className="botao bg-lima text-tinta md:hidden">Montar</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
