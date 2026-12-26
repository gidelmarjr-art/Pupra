'use client';
import { motion, useScroll, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef, type ReactNode } from 'react';
import { contato, favoritos } from '@/lib/dados';
import { linkFavorito, linkInstagram, linkMapa, linkTelefone, linkWhatsApp } from '@/lib/loja';
import { Escorre } from './Escorre';
import { Entra } from './Movimento';

const LINK = 'inline-block py-1.5 underline-offset-4 hover:underline';

export function Rodape() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const transform = useTransform(scrollYProgress, (v) => `translateY(${((1 - v) * 55).toFixed(2)}%) rotate(${((1 - v) * -14 + 5).toFixed(2)}deg)`);
  return (
    <footer className="foco-claro relative overflow-hidden bg-roxo px-margem pt-[calc(var(--spacing-secao)+72px)] text-white">
      <Escorre cor="#fff" className="top-0" />
      <Entra className="text-center">
        <h2 className="text-[clamp(2.125rem,.9rem+6.6vw,7.5rem)]">Já sabe qual<br />vai ser?</h2>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/monte" className="botao bg-lima text-tinta">Monte o seu</Link>
          <Link href="/#favoritos" className="botao bg-white text-tinta">Ver favoritos</Link>
        </div>
      </Entra>
      <div className="mt-secao grid grid-cols-3 gap-x-margem gap-y-10 max-md:grid-cols-2">
        <Coluna titulo="Favoritos">{favoritos.map((f) => <a key={f.id} className={LINK} href={linkFavorito(f)} target="_blank" rel="noopener" aria-label={`Pedir ${f.nome} no WhatsApp`}>{f.nome}</a>)}</Coluna>
        <Coluna titulo="O site">
          <Link className={LINK} href="/monte">Monte o seu</Link>
          <Link className={LINK} href="/#tamanhos">Tamanhos</Link>
          <Link className={LINK} href="/#casa">A casa</Link>
          <Link className={LINK} href="/#avaliacoes">Avaliações</Link>
          <Link className={LINK} href="/#duvidas">Dúvidas</Link>
        </Coluna>
        <Coluna titulo="Contato">
          <a className={LINK} href={linkWhatsApp('Oi, Pupra!')} target="_blank" rel="noopener">WhatsApp</a>
          <a className={LINK} href={linkTelefone}>{contato.telefone}</a>
          <a className={LINK} href={linkInstagram} target="_blank" rel="noopener">@{contato.instagram}</a>
          <a className={LINK} href={linkMapa} target="_blank" rel="noopener">{contato.endereco.join(', ')}</a>
        </Coluna>
      </div>
      <div ref={ref} className="relative mt-16">
        <p aria-hidden="true" className="-mx-margem flex justify-center font-titulo text-[31.5vw] leading-[.74] font-black tracking-[-.035em] whitespace-nowrap text-tinta uppercase" style={{ fontStretch: '84%' }}>Pupra</p>
        <motion.img src="/img/heroi.webp" alt="" loading="lazy" width={827} height={1504} className="absolute right-[2vw] bottom-0 h-auto w-[17vw] origin-bottom" style={{ transform }} />
      </div>
      <p className="relative -mx-margem bg-tinta px-margem py-5">© 2026 Pupra Açaí. Imagens ilustrativas.</p>
    </footer>
  );
}

function Coluna({ titulo, children }: { titulo: string; children: ReactNode }) {
  return <div><h3>{titulo}</h3><div className="mt-4 flex flex-col items-start">{children}</div></div>;
}
