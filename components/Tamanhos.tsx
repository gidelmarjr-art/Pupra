'use client';
import { motion } from 'motion/react';
import Link from 'next/link';
import { reais, volume } from '@/lib/copo';
import { complemento, complementoIds, precoExtra, tamanhoIds, tamanhos } from '@/lib/dados';
import { Entra } from './Movimento';

const COPOS = { 300: 'geleira', 500: 'ninho', 700: 'tropico', 1000: 'pecado' } as const;
/** Altura de cada copo na prateleira, em fração do maior. */
const ALTO = { 300: 0.58, 500: 0.71, 700: 0.84, 1000: 1 } as const;
const meio = Math.ceil(complementoIds.length / 2);
const FILAS = [complementoIds.slice(0, meio), complementoIds.slice(meio)];

export function Tamanhos() {
  return (
    <section id="tamanhos" aria-labelledby="t-tamanhos" className="scroll-mt-0 overflow-hidden bg-white pt-[calc(var(--spacing-secao)+80px)] pb-secao">
      <div className="px-margem">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Entra><h2 id="t-tamanhos">Qual é a sua<br />fome hoje?</h2></Entra>
          <Entra atraso={0.07}><p className="max-w-88 text-lead">Todo tamanho já vem com complementos no preço. Toque no copo para começar a montar por ele.</p></Entra>
        </div>
        <ul className="mt-14 grid grid-cols-4 gap-x-2 max-md:mt-8 max-md:grid-cols-2 max-md:gap-y-10">
          {tamanhoIds.map((id, i) => {
            const t = tamanhos[id];
            return (
              <li key={id}>
                <Link href={`/monte?tamanho=${id}`} aria-label={`Montar um açaí de ${volume(id)}, ${reais(t.preco)}`} className="group block rounded-painel">
                  <span className={`flex h-[clamp(260px,33vw,500px)] items-end justify-center bg-lilas transition-colors duration-250 group-hover:bg-lima ${i === 0 ? 'rounded-l-painel' : ''} ${i === 3 ? 'rounded-r-painel' : ''} max-md:h-[62vw] max-md:rounded-painel`}>
                    <motion.span className="flex h-[90%] origin-bottom items-end pb-[6%]" initial={{ transform: 'scale(0.4)', opacity: 0 }} whileInView={{ transform: 'scale(1)', opacity: 1 }} viewport={{ once: true, amount: 0.4 }} transition={{ type: 'spring', duration: 0.8, bounce: 0.35, delay: i * 0.09 }}>
                      <img src={`/img/fav-${COPOS[id]}.webp`} alt="" loading="lazy" width={480} height={870} style={{ height: `${ALTO[id] * 100}%` }} className="w-auto origin-bottom transition-transform duration-300 ease-saida group-hover:scale-105 group-hover:-rotate-3" />
                    </motion.span>
                  </span>
                  <span className="mt-5 flex flex-wrap items-baseline justify-between gap-x-3 pr-6 pl-1 max-md:pr-2">
                    <span className="font-titulo text-[clamp(2.25rem,4.4vw,4.75rem)] leading-none font-black uppercase">{t.rotulo}<span className="ml-1.5 text-[.36em]">{t.unidade}</span></span>
                    <span className="text-[clamp(1.125rem,1.7vw,1.625rem)] font-bold">{reais(t.preco)}</span>
                  </span>
                  <span className="mt-2 block pr-6 pl-1 max-md:pr-2">{t.frase}, com {t.inclusos} complementos.</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="mt-secao px-margem text-center">
        <Entra><h2 id="t-complementos">Escolha sem dó</h2></Entra>
        <Entra atraso={0.07}><p className="mx-auto mt-4 max-w-md text-lead">São {complementoIds.length} complementos. Passou dos inclusos? Cada extra sai por {reais(precoExtra)}.</p></Entra>
      </div>
      <ul className="sr-only">{complementoIds.map((id) => <li key={id}>{complemento(id).nome}</li>)}</ul>
      <div className="esteiras mt-12 space-y-8" aria-hidden="true">
        {FILAS.map((fila, f) => (
          <div key={f} className={`esteira ${f ? 'volta' : ''}`} style={{ '--tempo': `${44 + f * 8}s` } as React.CSSProperties}>
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0">
                {[...fila, ...fila].map((id, i) => (
                  <div key={i} className="group flex w-[clamp(140px,15vw,216px)] flex-col items-center">
                    <img src={`/img/icone-${id}.webp`} alt="" loading="lazy" className="h-[clamp(92px,9.6vw,140px)] w-full object-contain transition-transform duration-300 ease-saida group-hover:-rotate-8 group-hover:scale-115" />
                    <span className={`mt-3 font-semibold ${i % 2 ? 'rotate-2' : '-rotate-2'}`}>{complemento(id).nome}</span>
                  </div>
                ))}
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
