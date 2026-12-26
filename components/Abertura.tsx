'use client';
import { motion, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'motion/react';
import Link from 'next/link';
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import type { Montagem } from '@/lib/copo';
import { useReduz } from '@/lib/reduz';
import { Copo } from './Copo';
import { Escorre } from './Escorre';
import { Situacao } from './Situacao';

/* Cada letra chega como a fruta que a preenche: P e U pela esquerda, P do alto, R e A pela direita. */
const LETRAS = [
  { l: 'P', fruta: 'morango', de: 'esq', t: 1.75 },
  { l: 'U', fruta: 'granola', de: 'esq', t: 1.55 },
  { l: 'P', fruta: 'kiwi', de: 'alto', t: 2.0 },
  { l: 'R', fruta: 'mirtilo', de: 'dir', t: 1.55 },
  { l: 'A', fruta: 'banana', de: 'dir', t: 1.75 },
] as const;

/* O copo se monta sozinho depois das letras. Tempos em segundos desde o começo da entrada. */
const PRONTO: Montagem = { tamanho: 1000, base: 'tradicional', recheio: [], complementos: ['banana', 'morango', 'mirtilo', 'granola', 'leite-condensado'] };
const NADA: Montagem = { tamanho: null, base: null, recheio: [], complementos: [] };
const ROTEIRO: readonly [number, Montagem][] = [
  [3.35, { ...NADA, tamanho: 1000 }],
  [3.75, { ...PRONTO, complementos: [] }],
  ...PRONTO.complementos.map((_, i): [number, Montagem] => [4.85 + i * 0.36, { ...PRONTO, complementos: PRONTO.complementos.slice(0, i + 1) }]),
];
const FIM = 6.7;

/* Enfeites: posição do centro, em vw e svh a partir do meio da tela; no celular, mx e my. */
interface Enfeite { img: string; x: number; y: number; mx: number; my: number; w: number; prof: number }
const ENFEITES: readonly Enfeite[] = [
  { img: '3d-coracao', x: -20, y: 19, mx: -36, my: -5, w: 8, prof: 1.5 },
  { img: '3d-estrela', x: 22, y: 16, mx: 36, my: -8, w: 7.4, prof: 1.2 },
  { img: '3d-gelo', x: 36, y: 21, mx: 35, my: 14, w: 6.4, prof: 1.8 },
  { img: 'icone-acai', x: -38, y: 15, mx: -34, my: 15, w: 8, prof: 0.9 },
];

const lim = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => t * t * (3 - 2 * t);

/** Quem volta para a página inicial navegando não assiste à entrada outra vez. */
let jaViu = false;

export function Abertura() {
  const reduz = useReduz();
  return <Palco key={String(reduz)} reduz={reduz} />;
}

function Palco({ reduz }: { reduz: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const cortina = useRef<HTMLDivElement>(null);
  const [montagem, setMontagem] = useState<Montagem>(reduz ? PRONTO : NADA);
  const [fim, setFim] = useState(reduz);
  const [pular, setPular] = useState(false);
  const [celular, setCelular] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const rolagem = useSpring(scrollYProgress, { stiffness: 220, damping: 40, restDelta: 0.0005 });
  const zero = useMotionValue(0);
  const p = reduz ? zero : rolagem; // sem o trecho fixo não há rolagem para acompanhar
  const mx = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });
  const my = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 });

  useEffect(() => {
    if (reduz) return;
    if (jaViu || scrollY > innerHeight * 0.5) { setPular(true); setMontagem(PRONTO); setFim(true); jaViu = true; return; }
    // a cortina é CSS e começa antes do JavaScript: o roteiro se acerta pelo relógio dela
    const passou = Number(cortina.current?.getAnimations()[0]?.currentTime ?? 0) / 1000;
    const ts = ROTEIRO.map(([t, m]) => setTimeout(() => setMontagem(m), Math.max(0, t - passou) * 1000));
    ts.push(setTimeout(() => { setFim(true); jaViu = true; }, Math.max(0, FIM - passou) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [reduz]);

  useEffect(() => {
    const mq = matchMedia('(max-width: 900px)');
    const ler = () => setCelular(mq.matches);
    ler();
    mq.addEventListener('change', ler);
    const mover = (e: PointerEvent) => { mx.set((e.clientX / innerWidth) * 2 - 1); my.set((e.clientY / innerHeight) * 2 - 1); };
    if (!reduz && matchMedia('(hover: hover) and (pointer: fine)').matches) addEventListener('pointermove', mover, { passive: true });
    return () => { mq.removeEventListener('change', ler); removeEventListener('pointermove', mover); };
  }, [mx, my, reduz]);

  // a poça de açaí sob o copo cresce com a rolagem até tomar a tela
  const poca = useTransform(p, (v) => {
    const k = suave(lim((v - 0.04) / 0.6));
    return `ellipse(calc(var(--px) + ${(k * 130).toFixed(2)}vw) calc(var(--py) + ${(k * 150).toFixed(2)}svh) at 50% var(--pc))`;
  });
  const copo = useTransform(() => `translate(${(mx.get() * -0.6).toFixed(2)}vw, 0) rotate(${(mx.get() * 1.4).toFixed(2)}deg) scale(${(1 + p.get() * 0.05).toFixed(4)})`);
  const letreiro = useTransform(p, (v) => `translateY(${(-v * 12).toFixed(2)}svh)`);
  const some = useTransform(p, [0.02, 0.2], [1, 0]);
  const cala = useTransform(p, (v) => (v > 0.2 ? 'none' : 'auto'));
  const vem = useTransform(p, [0.56, 0.74], [0, 1]);
  const vemY = useTransform(p, (v) => `translateY(${((1 - suave(lim((v - 0.56) / 0.18))) * 32).toFixed(1)}px)`);

  return (
    <section ref={ref} id="inicio" aria-labelledby="titulo" className={`abertura relative bg-white ${pular ? 'sem-entrada' : ''} ${reduz ? '' : 'h-[210svh]'}`}>
      <div className="sticky top-0 h-svh min-h-[560px] overflow-hidden">
        <Escorre cor="var(--color-roxo)" className="top-0" />

        <motion.h1 id="titulo" aria-label="Pupra, açaí batido na hora" className="letreiro absolute inset-x-0 top-[15svh] max-md:top-[17svh]" style={{ transform: letreiro }}>
          {LETRAS.map(({ l, fruta, de, t }, i) => (
            <span key={i} aria-hidden="true" className="casa-letra" style={{ '--i': i, '--t': `${t}s` } as CSSProperties}>
              <span className="letra">{l}</span>
              <span className={`fruta vem-${de}`}><img src={`/img/icone-${fruta}.webp`} alt="" fetchPriority="high" /></span>
            </span>
          ))}
        </motion.h1>

        <motion.div aria-hidden="true" className="poca absolute inset-0 bg-roxo" style={{ clipPath: poca }} />

        <motion.div className="absolute inset-x-0 bottom-[5svh] z-10 mx-auto h-[69svh] w-[min(70vw,900px)] origin-bottom max-md:bottom-[23svh] max-md:h-[56svh] max-md:w-full" style={{ transform: copo }}>
          <Copo montagem={montagem} foto="base-casa" chuva parado={pular} folga={0.5} className="absolute inset-0" />
        </motion.div>

        {ENFEITES.map((x, i) => <Solto key={x.img} x={x} i={i} p={p} mx={mx} my={my} celular={celular} visivel={fim} parado={reduz || pular} />)}

        <motion.div className="absolute inset-x-margem bottom-9 z-20 flex items-end justify-between gap-6 max-md:bottom-6 max-md:block" style={{ opacity: some, pointerEvents: cala }}>
          <div className="chega">
            <p className="max-w-[19rem] font-titulo text-[1.625rem] leading-[1.02] font-black uppercase max-md:max-w-none max-md:text-[1.375rem]">Açaí batido na hora, montado do seu jeito</p>
            <div className="mt-5 flex flex-wrap gap-3 max-md:mt-4">
              <Link href="/monte" className="botao bg-lima max-md:flex-1">Monte o seu</Link>
              <a href="#favoritos" className="botao bg-roxo text-white max-md:flex-1">Ver favoritos</a>
            </div>
          </div>
          <div className="chega text-right max-md:hidden" style={{ '--a': '.1s' } as CSSProperties}>
            <Situacao className="justify-end" />
            <p className="mt-1">Na loja, para retirar ou com entrega</p>
          </div>
        </motion.div>

        {!reduz && (
          <motion.p aria-hidden="true" className="pointer-events-none absolute inset-x-margem bottom-9 z-20 flex justify-between font-titulo text-[clamp(1.5rem,3.4vw,3.5rem)] leading-[.95] font-black text-white uppercase max-md:justify-center max-md:text-center max-md:text-[2.25rem]" style={{ opacity: vem, transform: vemY }}>
            <span>Coube<br className="max-md:hidden" /> tudo</span><span className="text-right max-md:hidden">E ainda<br />cabe mais</span>
          </motion.p>
        )}
      </div>

      <div ref={cortina} aria-hidden="true" className="cortina fixed inset-x-0 top-0 z-60 h-lvh bg-roxo">
        <div className="marca absolute inset-0 flex flex-col items-center justify-center">
          <img src="/img/3d-copo.webp" alt="" width={200} height={302} fetchPriority="high" className="h-[min(26svh,230px)] w-auto" />
          <Marca>Pupra</Marca>
        </div>
        <Escorre cor="var(--color-roxo)" className="top-[calc(100%-1px)]" />
      </div>
    </section>
  );
}

function Marca({ children }: { children: string }) {
  return (
    <p className="mt-5 flex overflow-hidden font-titulo text-[clamp(3.5rem,8vw,7rem)] leading-[.9] font-black tracking-tight text-white uppercase">
      {[...children].map((l, i) => <span key={i} className="marca-letra block" style={{ '--i': i } as CSSProperties}>{l}</span>)}
    </p>
  );
}

function Solto({ x, i, p, mx, my, celular, visivel, parado }: { x: Enfeite; i: number; p: MotionValue<number>; mx: MotionValue<number>; my: MotionValue<number>; celular: boolean; visivel: boolean; parado: boolean }): ReactNode {
  const X = celular ? x.mx : x.x, Y = celular ? x.my : x.y;
  const transform = useTransform(() => {
    const k = suave(lim((p.get() - 0.04) / 0.4));
    return `translate(-50%, -50%) translate(${(X * (1 + k * 1.1) + mx.get() * x.prof).toFixed(2)}vw, ${(Y - k * 14 + my.get() * x.prof).toFixed(2)}svh) rotate(${(k * 60 * Math.sign(X)).toFixed(1)}deg)`;
  });
  return (
    <motion.div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 z-10" style={{ width: `max(${x.w}vw, 64px)`, transform }}>
      <motion.div initial={parado ? false : { opacity: 0, transform: `translate(${-X}vw, 0svh) rotate(${X * -4}deg) scale(0.2)` }} animate={visivel ? { opacity: 1, transform: 'translate(0vw, 0svh) rotate(0deg) scale(1)' } : {}} transition={{ delay: i * 0.05, type: 'spring', duration: 0.9, bounce: 0.35, opacity: { delay: i * 0.05, duration: 0.08 } }}>
        <img src={`/img/${x.img}.webp`} alt="" className="flutua h-auto w-full" style={{ '--t': `${2.8 + i * 0.5}s`, '--d': `${-i * 0.7}s` } as CSSProperties} />
      </motion.div>
    </motion.div>
  );
}
