'use client';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [['/#favoritos', 'Favoritos'], ['/#tamanhos', 'Tamanhos'], ['/#caminho', 'Do pé ao copo'], ['/#casa', 'A casa'], ['/#duvidas', 'Dúvidas']] as const;

/** `montador`: na página de montar não há botão para ela mesma. */
export function Topo({ montador = false }: { montador?: boolean }) {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [aberto]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-margem pt-4">
      <Link href="/" aria-label="Pupra, início" className="pointer-events-auto grid size-13 place-items-center rounded-full bg-neve transition-transform duration-200 ease-saida hover:-rotate-8 active:scale-95">
        <img src="/img/3d-copo.webp" alt="" width={200} height={302} className="h-10 w-auto" />
      </Link>
      <div className="pointer-events-auto relative flex items-center gap-2.5">
        {!montador && <Link href="/monte" className="botao min-h-12 bg-acai text-white px-5 text-peq">Monte o seu</Link>}
        <button type="button" className="botao size-12 min-h-0 bg-neve px-0" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(!aberto)}>
          <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
            <path d="M4 8h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? 'translate-y-1 rotate-45' : ''}`} />
            <path d="M4 16h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? '-translate-y-1 -rotate-45' : ''}`} />
          </svg>
        </button>
        <AnimatePresence>
          {aberto && (
            <motion.nav id="menu" aria-label="Principal" className="foco-claro absolute top-[calc(100%+14px)] right-0 w-[min(20rem,calc(100vw-2*var(--spacing-margem)))] origin-top-right rounded-painel bg-tinta2 p-7 text-white"
              initial={{ opacity: 0, transform: 'scale(0.92)' }} animate={{ opacity: 1, transform: 'scale(1)' }} exit={{ opacity: 0, transform: 'scale(0.96)', transition: { duration: 0.12 } }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
              {[...LINKS, ['/monte', 'Monte o seu'] as const].map(([href, t]) => (
                <Link key={href} href={href} onClick={() => setAberto(false)} className="block py-2 font-titulo text-[1.75rem] leading-none font-black uppercase transition-colors duration-150 hover:text-white/60">{t}</Link>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
