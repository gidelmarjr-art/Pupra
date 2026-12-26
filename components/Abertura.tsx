'use client';
import { motion } from 'motion/react';
import Link from 'next/link';
import { preload } from 'react-dom';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { empilhar, type Montagem } from '@/lib/copo';
import { useReduz } from '@/lib/reduz';
import { Copo } from './Copo';
import { Escorre } from './Escorre';
import { Situacao } from './Situacao';

/* Cada letra chega como a fruta que a preenche: P e U pela esquerda, P do alto, R e A pela direita. */
const LETRAS = [
  { l: 'P', fruta: 'morango', de: 'esq', t: 1.1 },
  { l: 'U', fruta: 'granola', de: 'esq', t: 0.95 },
  { l: 'P', fruta: 'kiwi', de: 'alto', t: 1.25 },
  { l: 'R', fruta: 'mirtilo', de: 'dir', t: 0.95 },
  { l: 'A', fruta: 'banana', de: 'dir', t: 1.1 },
] as const;

/* O copo se monta sozinho depois das letras. Tempos em segundos desde o começo da entrada. */
const PRONTO: Montagem = { tamanho: 1000, base: 'tradicional', recheio: ['ninho'], complementos: ['granola', 'morango', 'banana', 'mirtilo'] };
const NADA: Montagem = { tamanho: null, base: null, recheio: [], complementos: [] };
const ENCHE = 0.8;
const ROTEIRO: readonly [number, Montagem][] = [
  [2.15, { ...NADA, tamanho: 1000 }],
  [2.5, { ...PRONTO, complementos: [] }],
  ...PRONTO.complementos.map((_, i): [number, Montagem] => [3.25 + i * 0.2, { ...PRONTO, complementos: PRONTO.complementos.slice(0, i + 1) }]),
];
const FIM = 3.6;
/* Carregadas durante a cortina, para nada aparecer atrasado no meio da queda. */
const FOTOS = ['copo-vidro-escuro', 'copo-tradicional', 'copo-casa', 'monte-tradicional', 'jorro-tradicional', 'jorro-ninho', 'foto-superficie', ...new Set(empilhar(PRONTO.complementos).pecas.map((x) => x.img))];

/* Farelos que batem no copo e param na mesa: [imagem, lado, largura, giro], em --f, que acompanha o copo. */
const FARELOS = [['p-granola-2', -31, 4.2, -200], ['p-granola-4', 27, 3.4, 160], ['p-mirtilo-1', 36, 3.6, 260], ['p-granola-1', -24, 2.6, 120], ['p-castanha-3', 21, 3, -90]] as const;

/** Quem volta para a página inicial navegando não assiste à entrada outra vez. */
let jaViu = false;

export function Abertura() {
  const reduz = useReduz();
  return <Palco key={String(reduz)} reduz={reduz} />;
}

function Palco({ reduz }: { reduz: boolean }) {
  FOTOS.forEach((f) => preload(`/img/${f}.webp`, { as: 'image' }));
  const cortina = useRef<HTMLDivElement>(null);
  const [montagem, setMontagem] = useState<Montagem>(reduz ? PRONTO : NADA);
  const [fim, setFim] = useState(reduz);
  const [pular, setPular] = useState(false);

  useEffect(() => {
    if (reduz) return;
    if (jaViu || scrollY > innerHeight * 0.5) { setPular(true); setMontagem(PRONTO); setFim(true); jaViu = true; return; }
    // a cortina é CSS e começa antes do JavaScript: o roteiro se acerta pelo relógio dela
    const passou = Number(cortina.current?.getAnimations()[0]?.currentTime ?? 0) / 1000;
    const ts = ROTEIRO.map(([t, m]) => setTimeout(() => setMontagem(m), Math.max(0, t - passou) * 1000));
    ts.push(setTimeout(() => { setFim(true); jaViu = true; }, Math.max(0, FIM - passou) * 1000));
    return () => ts.forEach(clearTimeout);
  }, [reduz]);

  return (
    <section id="inicio" aria-labelledby="titulo" className={`relative h-svh min-h-[560px] overflow-hidden bg-white ${pular ? 'sem-entrada' : ''}`}>
      <h1 id="titulo" aria-label="Pupra, açaí batido na hora" className="letreiro absolute inset-x-0 top-[13svh] max-md:top-[14svh]">
        {LETRAS.map(({ l, fruta, de, t }, i) => (
          <span key={i} aria-hidden="true" className="casa-letra" style={{ '--i': i, '--t': `${t}s` } as CSSProperties}>
            <span className="letra">{l}</span>
            <span className={`fruta vem-${de}`}><img src={`/img/icone-${fruta}.webp`} alt="" fetchPriority="high" /></span>
          </span>
        ))}
      </h1>

      <div className="absolute inset-x-0 bottom-[6svh] z-10 [--f:min(1svh,.5vw)] max-md:[--f:1.25vw] mx-auto h-[74svh] w-[min(70vw,900px)] max-md:bottom-[24svh] max-md:h-[56svh] max-md:w-full">
        <Copo montagem={montagem} claro parado={pular} tempo={ENCHE} rapido folga={0.52} className="absolute inset-0" />
        {fim && FARELOS.map(([img, x, w, giro], i) => <Farelo key={img} img={img} x={x} w={w} giro={giro} atraso={i * 0.08} parado={reduz || pular} />)}
      </div>

      <div className="absolute inset-x-margem bottom-9 z-20 flex items-end justify-between gap-6 max-md:bottom-6 max-md:block">
        <div className="chega">
          <p className="max-w-[19rem] font-titulo text-[1.625rem] leading-[1.02] font-black uppercase max-md:max-w-none max-md:text-[1.375rem]">Açaí batido na hora, montado do seu jeito</p>
          <div className="mt-5 flex flex-wrap gap-3 max-md:mt-4">
            <Link href="/monte" className="botao bg-acai text-white max-md:flex-1">Monte o seu</Link>
            <a href="#favoritos" className="botao bg-neve max-md:flex-1">Ver favoritos</a>
          </div>
        </div>
        <div className="chega text-right max-md:hidden" style={{ '--a': '.1s' } as CSSProperties}>
          <Situacao className="justify-end" />
          <p className="mt-1">Na loja, para retirar ou com entrega</p>
        </div>
      </div>

      <div ref={cortina} aria-hidden="true" className="cortina fixed inset-x-0 top-0 z-60 h-lvh bg-tinta">
        <div className="marca absolute inset-0 flex flex-col items-center justify-center">
          <img src="/img/3d-copo.webp" alt="" width={200} height={302} fetchPriority="high" className="h-[min(26svh,230px)] w-auto" />
          <Marca>Pupra</Marca>
        </div>
        <Escorre cor="var(--color-tinta)" className="top-[calc(100%-1px)]" />
      </div>
    </section>
  );
}

/** Um farelo: sai da boca do copo, quica na mesa e rola até parar. */
function Farelo({ img, x, w, giro, atraso, parado }: { img: string; x: number; w: number; giro: number; atraso: number; parado: boolean }) {
  return (
    <motion.div className={`absolute bottom-0 left-1/2 ${Math.abs(x) > 28 ? 'md:max-[1240px]:hidden' : ''}`} style={{ width: `calc(${w * 1.2} * var(--f))`, marginLeft: `calc(${-w * 0.6} * var(--f))` }} initial={parado ? false : { transform: `translateX(calc(${x * 0.35} * var(--f))) rotate(${-giro}deg)` }} animate={{ transform: `translateX(calc(${x} * var(--f))) rotate(0deg)` }} transition={{ delay: atraso, duration: 0.9, ease: [0.2, 0.6, 0.4, 1] }}>
      <motion.img src={`/img/${img}.webp`} alt="" className="h-auto w-full drop-shadow-[0_3px_2px_rgb(31_10_22/.3)]" initial={parado ? false : { transform: 'translateY(-58svh)', opacity: 0 }} animate={{ transform: ['translateY(-58svh)', 'translateY(0svh)', 'translateY(-5svh)', 'translateY(0svh)'], opacity: 1 }}
        transition={{ delay: atraso, duration: parado ? 0 : 0.8, times: [0, 0.55, 0.76, 1], ease: ['easeIn', 'easeOut', 'easeIn'], opacity: { delay: atraso, duration: 0.05 } }} />
    </motion.div>
  );
}

function Marca({ children }: { children: string }) {
  return (
    <p className="mt-5 flex overflow-hidden font-titulo text-[clamp(3.5rem,8vw,7rem)] leading-[.9] font-black tracking-tight text-white uppercase">
      {[...children].map((l, i) => <span key={i} className="marca-letra block" style={{ '--i': i } as CSSProperties}>{l}</span>)}
    </p>
  );
}
