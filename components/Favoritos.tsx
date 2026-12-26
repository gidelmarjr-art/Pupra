'use client';
import { AnimatePresence, animate, motion, useInView, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useReduz } from '@/lib/reduz';
import { reais } from '@/lib/copo';
import { favoritos, type Favorito } from '@/lib/dados';
import { linkFavorito } from '@/lib/loja';
import { Escorre } from './Escorre';

const N = favoritos.length;
const SAIDA = [0.23, 1, 0.32, 1] as const;
const mod = (v: number) => ((v % N) + N) % N;
/** Distância com sinal até o centro, dando a volta pelo lado mais curto. */
const volta = (v: number) => mod(v + N / 2) - N / 2;

/** Carrossel em arco: o copo do centro solta os seus ingredientes e a seção troca de cor com ele. */
export function Favoritos() {
  const [alvo, setAlvo] = useState(0); // cresce sem limite; o índice é alvo mod N
  const pos = useMotionValue(0);
  const arco = useRef<HTMLDivElement>(null);
  const visto = useInView(arco, { once: true, amount: 0.35 });
  const [passo, setPasso] = useState(380);
  const reduz = useReduz();
  const indice = mod(alvo);
  const atual = favoritos[indice]!;
  const escuro = atual.texto === 'escuro';

  useEffect(() => {
    const el = arco.current;
    if (!el) return;
    const ro = new ResizeObserver(() => { const w = el.clientWidth; setPasso(w <= 900 ? w * 0.62 : Math.min(w * 0.255, 480)); });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const ir = (novo: number, velocidade = 0) => {
    setAlvo(novo);
    if (reduz) pos.set(novo);
    else animate(pos, novo, { type: 'spring', duration: 0.65, bounce: 0.14, velocity: velocidade });
  };
  const inicio = useRef(0);
  const arrastou = useRef(false);

  return (
    <section id="favoritos" aria-labelledby="t-favoritos" className={`relative z-10 motion-safe:-mt-[35svh] flex min-h-[max(100svh,680px)] flex-col pt-20 pb-8 transition-colors duration-400 max-md:pt-22 ${escuro ? 'text-tinta' : 'foco-claro text-white'}`} style={{ backgroundColor: atual.fundo }}>
      <h2 id="t-favoritos" className="relative z-20 mx-auto px-margem text-center text-[clamp(1.75rem,1.3rem+1.8vw,3rem)]">Os favoritos da casa</h2>

      <motion.div
        ref={arco}
        className="relative min-h-[300px] flex-1 cursor-grab touch-pan-y overflow-x-clip select-none active:cursor-grabbing"
        onPanStart={() => { inicio.current = pos.get(); arrastou.current = true; }}
        onPan={(_, i) => pos.set(inicio.current - i.offset.x / passo)}
        onPanEnd={(_, i) => {
          const solto = pos.get() - (i.velocity.x / passo) * 0.18;
          ir(Math.round(Math.max(inicio.current - 2, Math.min(inicio.current + 2, solto))), -i.velocity.x / passo);
          setTimeout(() => { arrastou.current = false; }, 0);
        }}
      >
        <Palavra nome={atual.nome} />
        {favoritos.map((f, i) => (
          <Item key={f.id} f={f} i={i} pos={pos} passo={passo} visto={visto} ativo={i === indice} aoClicar={() => { if (!arrastou.current) ir(alvo + Math.round(volta(i - alvo))); }} />
        ))}
      </motion.div>

      <div className="relative z-20 mx-auto mt-3 flex w-full max-w-4xl items-start justify-between px-2">
        <Seta lado="anterior" aoClicar={() => ir(alvo - 1)} />
        <div className="text-center">
          <motion.div key={atual.id} aria-live="polite" initial={{ opacity: 0, transform: 'translateY(8px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ duration: 0.28, ease: SAIDA }}>
            <h3>{atual.nome}, {reais(atual.preco)}</h3>
            <p className="mx-auto mt-2 max-w-96 text-balance max-md:min-h-[3em]">{atual.frase} Copo de 500 ml.</p>
          </motion.div>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <a href={linkFavorito(atual)} target="_blank" rel="noopener" className={`botao ${escuro ? 'bg-white' : 'bg-lima text-tinta'}`}>Pedir o {atual.nome}</a>
            <Link href="/monte" className={`botao ${escuro ? 'bg-tinta text-white' : 'bg-white text-tinta'}`} style={{ '--lado': escuro ? 'rgb(22 6 43 / .45)' : undefined } as React.CSSProperties}>Monte o seu</Link>
          </div>
        </div>
        <Seta lado="próximo" aoClicar={() => ir(alvo + 1)} />
      </div>
      <Escorre cor={atual.fundo} className="top-[calc(100%-1px)]" />
    </section>
  );
}

function Palavra({ nome }: { nome: string }) {
  return (
    <p aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-[2%] flex justify-center font-titulo leading-none font-black tracking-tight text-white uppercase max-md:top-[4%]" style={{ fontSize: `min(${(122 / nome.length).toFixed(1)}vw, 46svh)` }}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={nome} className="flex" initial="entra" animate="fica" exit="sai" transition={{ staggerChildren: 0.03 }}>
          {[...nome].map((l, i) => (
            <span key={i} className="overflow-hidden pt-[.12em]">
              <motion.span className="block" variants={{
                entra: { transform: 'translateY(115%)' },
                fica: { transform: 'translateY(0%)', transition: { duration: 0.5, ease: SAIDA } },
                sai: { transform: 'translateY(-125%)', transition: { duration: 0.16, ease: SAIDA } },
              }}>{l}</motion.span>
            </span>
          ))}
        </motion.span>
      </AnimatePresence>
    </p>
  );
}

/* Onde os ingredientes param ao saltar do copo, em larguras de copo a partir da boca. */
const SALTOS = [[-0.92, -0.08, 0.5], [0.9, -0.2, 0.52], [-0.78, 0.86, 0.38], [0.84, 0.74, 0.42]] as const;

function Item({ f, i, pos, passo, visto, ativo, aoClicar }: { f: Favorito; i: number; pos: MotionValue<number>; passo: number; visto: boolean; ativo: boolean; aoClicar: () => void }) {
  const reduz = useReduz();
  const transform = useTransform(pos, (p) => {
    const d = volta(i - p), m = Math.abs(d);
    const x = Math.sign(d) * passo * (m - 0.07 * m * m);
    return `translate(-50%, 0) translate3d(${x.toFixed(1)}px, ${(m * m * 4).toFixed(2)}%, 0) rotate(${(d * 5).toFixed(2)}deg) scale(${Math.max(0.5, 1 - m * 0.22).toFixed(3)})`;
  });
  const zIndex = useTransform(pos, (p) => 10 - Math.round(Math.abs(volta(i - p)) * 2));
  const visibility = useTransform(pos, (p) => (Math.abs(volta(i - p)) > 2.6 ? 'hidden' : 'visible'));

  return (
    <motion.div className="absolute bottom-[3%] left-1/2 w-[min(19vw,30svh)] origin-bottom max-md:w-[min(46vw,24svh)]" style={{ transform, zIndex, visibility }} onClick={aoClicar}>
      <motion.div className="relative origin-bottom" initial={{ opacity: 0, transform: 'translateY(30%) scale(0.7)' }} animate={visto ? { opacity: 1, transform: 'translateY(0%) scale(1)' } : {}} transition={{ type: 'spring', duration: 0.8, bounce: 0.25, delay: Math.abs(volta(i)) * 0.08 }}>
        <div className="absolute inset-x-[4%] -bottom-[2%] h-[7%] rounded-[50%] bg-tinta/40 blur-md" />
        <AnimatePresence>
          {ativo && visto && f.icones.map((ic, k) => {
            const [x, y, w] = SALTOS[k]!;
            return (
              <motion.div key={k} aria-hidden="true" className="absolute top-[14%] left-1/2 z-10" style={{ width: `${w * 100}%`, marginLeft: `${-w * 50}%` }}
                initial={reduz ? { opacity: 0 } : { opacity: 0, transform: 'translate(0%, 0%) rotate(0deg) scale(0.3)' }}
                animate={{ opacity: 1, transform: `translate(${(x / w) * 100}%, ${(y / w) * 100}%) rotate(${k % 2 ? 10 : -12}deg) scale(1)` }}
                exit={{ opacity: 0, transform: 'translate(0%, 0%) rotate(0deg) scale(0.3)', transition: { duration: 0.18, ease: 'easeIn' } }}
                transition={{ type: 'spring', duration: 0.75, bounce: 0.38, delay: 0.16 + k * 0.05, opacity: { duration: 0.08, delay: 0.16 + k * 0.05 } }}>
                <img src={`/img/icone-${ic}.webp`} alt="" draggable={false} className="flutua h-auto w-full" style={{ '--t': `${2.6 + k * 0.4}s`, '--d': `${-k}s` } as React.CSSProperties} />
              </motion.div>
            );
          })}
        </AnimatePresence>
        <motion.img src={`/img/fav-${f.id}.webp`} alt={ativo ? `Copo ${f.nome}: ${f.frase}` : ''} width={480} height={Math.round(480 * f.razao)} draggable={false} className="relative h-auto w-full origin-bottom"
          animate={ativo && !reduz ? { transform: ['scale(1, 1)', 'scale(1.06, 0.93)', 'scale(0.97, 1.04)', 'scale(1, 1)'] } : { transform: 'scale(1, 1)' }} transition={{ duration: 0.55, delay: 0.08 }} />
      </motion.div>
    </motion.div>
  );
}

function Seta({ lado, aoClicar }: { lado: 'anterior' | 'próximo'; aoClicar: () => void }) {
  return (
    <button type="button" onClick={aoClicar} aria-label={lado === 'anterior' ? 'Açaí anterior' : 'Próximo açaí'} className="grid size-14 shrink-0 place-items-center rounded-full transition-transform duration-150 ease-saida active:scale-90 max-md:size-12">
      <svg viewBox="0 0 24 24" className={`size-8 ${lado === 'anterior' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 12h16M13 5l7 7-7 7" /></svg>
    </button>
  );
}
