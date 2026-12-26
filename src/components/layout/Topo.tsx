'use client';
import { AnimatePresence, motion } from 'motion/react';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const LINKS = [['favoritos', 'Favoritos'], ['cardapio', 'Cardápio'], ['tamanhos', 'Tamanhos'], ['casa', 'A casa'], ['pedir', 'Como pedir'], ['duvidas', 'Dúvidas']] as const;

/** Invisível no alto da página; com a rolagem vira uma barra opaca e se junta no meio. `montador`: na página de montar não há botão para ela mesma. */
export function Topo({ montador = false }: { montador?: boolean }) {
  const [aberto, setAberto] = useState(false);
  const [{ junto, escuro, secao }, setEstado] = useState({ junto: false, escuro: false, secao: '' });

  // as cores acompanham o fundo que passa por baixo, e o link da seção na tela fica marcado
  useEffect(() => {
    const ver = () => {
      const x = document.documentElement.clientWidth / 2;
      const novo = {
        junto: scrollY > 48,
        escuro: [...document.querySelectorAll('[data-fundo=escuro]')].some((el) => { const r = el.getBoundingClientRect(); return r.top <= 44 && r.bottom >= 44 && r.left <= x && r.right >= x; }),
        secao: LINKS.reduce<string>((s, [id]) => { const r = document.getElementById(id)?.getBoundingClientRect(); return r && r.top <= innerHeight * 0.4 && r.bottom > innerHeight * 0.4 ? id : s; }, ''),
      };
      setEstado((a) => (a.junto === novo.junto && a.escuro === novo.escuro && a.secao === novo.secao ? a : novo));
    };
    ver();
    addEventListener('scroll', ver, { passive: true });
    addEventListener('resize', ver);
    return () => { removeEventListener('scroll', ver); removeEventListener('resize', ver); };
  }, []);
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') setAberto(false); };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [aberto]);

  return (
    <header className={`topo pointer-events-none fixed inset-x-0 top-0 z-50 px-margem pt-3 max-md:px-3 ${junto ? 'junto' : ''} ${escuro ? 'escuro' : ''} ${montador ? 'solto' : ''}`}>
      <div className="barra pointer-events-auto relative mx-auto grid grid-cols-[1fr_auto_1fr] items-center rounded-full max-md:grid-cols-[1fr_auto]">
        <Link href="/" aria-label="Pupra, início" className="flex items-center gap-2 justify-self-start rounded-full">
          <img src="/img/3d/copo.webp" alt="" width={200} height={302} className="h-12 w-auto transition-transform duration-200 ease-saida hover:-rotate-8" />
          <span aria-hidden="true" className="nome font-titulo text-[1.375rem] leading-none font-black uppercase">Pupra</span>
        </Link>
        <nav aria-label="Principal" className="elos flex max-md:hidden">
          {LINKS.map(([id, t]) => <Link key={id} href={`/#${id}`} aria-current={secao === id || undefined} className="py-2.5 font-semibold whitespace-nowrap">{t}</Link>)}
        </nav>
        <div className="flex items-center gap-2 justify-self-end">
          {montador
            ? <Link href="/#favoritos" className="botao botao-2 min-h-12 px-5 text-peq max-md:hidden">Ver favoritos</Link>
            : <Link href="/monte" className="botao botao-1 min-h-12 px-5 text-peq">Monte o seu</Link>}
          <button type="button" className="botao botao-2 size-12 min-h-0 px-0 md:hidden" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => setAberto(!aberto)}>
            <svg viewBox="0 0 24 24" className="size-6" stroke="currentColor" strokeWidth="3" strokeLinecap="round" aria-hidden="true">
              <path d="M4 8h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? 'translate-y-1 rotate-45' : ''}`} />
              <path d="M4 16h16" className={`origin-center transition-transform duration-200 ease-saida ${aberto ? '-translate-y-1 -rotate-45' : ''}`} />
            </svg>
          </button>
        </div>
        <AnimatePresence>
          {aberto && (
            <motion.nav id="menu" aria-label="Menu" className="escuro absolute top-[calc(100%+10px)] right-0 w-[min(20rem,100%)] origin-top-right rounded-painel bg-tinta2 p-7 text-white md:hidden"
              initial={{ opacity: 0, transform: 'scale(0.92)' }} animate={{ opacity: 1, transform: 'scale(1)' }} exit={{ opacity: 0, transform: 'scale(0.96)', transition: { duration: 0.12 } }} transition={{ duration: 0.22, ease: [0.23, 1, 0.32, 1] }}>
              {[...LINKS.map(([id, t]) => [`/#${id}`, t] as const), ['/monte', 'Monte o seu'] as const].map(([href, t]) => (
                <Link key={href} href={href} onClick={() => setAberto(false)} className="block py-2 font-titulo text-[1.75rem] leading-none font-black uppercase transition-colors duration-150 hover:text-white/60">{t}</Link>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
