'use client';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import Link from 'next/link';
import { useRef, type CSSProperties } from 'react';
import { complementoIds, contato } from '@/lib/dados';
import { linkInstagram, linkMapa, linkTelefone, linkWhatsApp } from '@/lib/loja';
import { useReduz } from '@/lib/reduz';
import { Ima } from '@/components/ui/Ima';
import { Situacao } from '@/components/ui/Situacao';

const FAIXA = [['morango', 'Batido na hora'], ['granola', 'Montado do seu jeito'], ['kiwi', `${complementoIds.length} complementos`], ['banana', 'Base zero açúcar'], ['mirtilo', 'Na loja, retirada ou entrega']] as const;
const SITE = [['/#favoritos', 'Favoritos'], ['/#cardapio', 'Cardápio'], ['/#tamanhos', 'Tamanhos'], ['/#caminho', 'Do pé ao copo'], ['/#casa', 'A casa'], ['/#pedir', 'Como pedir'], ['/#avaliacoes', 'Avaliações'], ['/#duvidas', 'Dúvidas']] as const;
/* Peças soltas em volta do nome: [foto, esquerda %, base %, largura em vw, quanto sobe com a rolagem, giro]. */
const SOLTAS = [['pecas/morango-1', 7, 24, 7.5, 260, -18], ['pecas/banana-1', 24, 15, 5.5, 420, 12], ['pecas/mirtilo-1', 67, 14, 3.4, 520, 0], ['pecas/kiwi-2', 79, 11, 6.5, 340, 20], ['pecas/granola-1', 92, 30, 4.5, 460, -30]] as const;

/** O conteúdo sobe como uma cortina e mostra o rodapé, que já estava parado atrás dele. */
export function Rodape() {
  const ref = useRef<HTMLElement>(null);
  const reduz = useReduz();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const anda = useSpring(scrollYProgress, { stiffness: 140, damping: 26, mass: 0.4 });
  const nome = useTransform(anda, [0, 1], ['translateY(46%) scale(0.86)', 'translateY(0%) scale(1)']);
  const centro = useTransform(anda, [0.25, 0.85], ['translateY(70px)', 'translateY(0px)']);
  const surge = useTransform(anda, [0.25, 0.7], [0, 1]);

  return (
    <footer ref={ref} data-fundo="escuro" className="rodape escuro relative text-white">
      <div className="palco flex flex-col overflow-hidden bg-tinta">
        <div aria-hidden="true" className="brilho" />

        <motion.p aria-hidden="true" className="pointer-events-none nome-fim absolute inset-x-0 flex origin-bottom justify-center font-titulo leading-[.74] font-black tracking-[-.035em] whitespace-nowrap text-acai uppercase" style={{ transform: reduz ? 'none' : nome, fontStretch: 'var(--largo)' } as CSSProperties}>Pupra</motion.p>
        {SOLTAS.map((s, i) => <Fruta key={s[0]} s={s} i={i} anda={anda} reduz={reduz} />)}

        <div className="relative -mx-6 mt-[clamp(76px,11svh,100px)] -rotate-2 bg-white py-4 text-tinta max-md:mt-22 max-md:py-3" aria-hidden="true">
          <div className="esteira" style={{ '--tempo': '46s' } as CSSProperties}>
            {[0, 1].map((k) => (
              <div key={k} className="flex shrink-0">
                {[...FAIXA, ...FAIXA].map(([icone, t], i) => <span key={i} className="mr-7 flex items-center gap-7 font-titulo text-[clamp(1.125rem,1.7vw,1.75rem)] leading-none font-black whitespace-nowrap uppercase">{t}<img src={`/img/icones/${icone}.webp`} alt="" loading="lazy" className="size-9 object-contain" /></span>)}
              </div>
            ))}
          </div>
        </div>

        <motion.div className="relative z-10 flex flex-1 flex-col items-center justify-center px-margem pt-6 text-center conteudo-fim" style={reduz ? { transform: 'none', opacity: 1 } : { transform: centro, opacity: surge }}>
          <h2 className="text-[clamp(2.125rem,min(.9rem+5vw,10svh),6rem)]">Já sabe qual<br />vai ser?</h2>
          <div className="mt-[clamp(16px,3svh,28px)] flex flex-wrap justify-center gap-3">
            <Ima><Link href="/monte" className="botao botao-1 min-h-15 px-8 text-lead">Monte o seu</Link></Ima>
            <Ima><a href={linkWhatsApp('Oi, Pupra! Quero fazer um pedido:')} target="_blank" rel="noopener" className="botao botao-2 min-h-15 px-8 text-lead">Pedir no WhatsApp</a></Ima>
          </div>
          <ul className="mt-[clamp(10px,2svh,20px)] flex flex-wrap justify-center gap-2">
            {([[linkInstagram, `@${contato.instagram}`], [linkTelefone, contato.telefone], [linkMapa, contato.endereco.join(', ')]] as const).map(([href, t]) => (
              <li key={href}><Ima><a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noopener' } : {})} className="botao botao-2 min-h-11 px-5 text-peq">{t}</a></Ima></li>
            ))}
          </ul>
          <nav aria-label="Rodapé" className="mt-[clamp(6px,1.6svh,16px)] flex max-w-3xl flex-wrap justify-center gap-x-5 text-peq">
            {SITE.map(([href, t]) => <Link key={href} href={href} className="py-1.5 underline-offset-4 hover:underline">{t}</Link>)}
          </nav>
        </motion.div>

        <div className="relative z-10 flex items-end justify-between gap-4 px-margem pb-5 text-peq">
          <p>© 2026 Pupra Açaí<span className="max-md:block"><span className="max-md:hidden">. </span>Imagens ilustrativas</span></p>
          <Situacao className="max-md:hidden" />
          <Ima forca={0.45}>
            <a href="#conteudo" aria-label="Voltar ao topo" onClick={(e) => { e.preventDefault(); scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); }} className="botao botao-1 size-13 px-0">
              <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5.500 11.500 12 5l6.500 6.500" /></svg>
            </a>
          </Ima>
        </div>
      </div>
    </footer>
  );
}

function Fruta({ s: [img, x, y, w, sobe, giro], i, anda, reduz }: { s: (typeof SOLTAS)[number]; i: number; anda: ReturnType<typeof useSpring>; reduz: boolean }) {
  const transform = useTransform(anda, (v) => `translateY(${((1 - v) * sobe).toFixed(1)}px) rotate(${(giro + (1 - v) * 140 * (i % 2 ? 1 : -1)).toFixed(1)}deg)`);
  return (
    <motion.div aria-hidden="true" className="pointer-events-none absolute max-md:hidden" style={{ left: `${x}%`, bottom: `${y}%`, width: `${w}vw`, transform: reduz ? `rotate(${giro}deg)` : transform }}>
      <img src={`/img/${img}.webp`} alt="" loading="lazy" className="flutua w-full" style={{ '--d': `${-i * 0.8}s` } as CSSProperties} />
    </motion.div>
  );
}
