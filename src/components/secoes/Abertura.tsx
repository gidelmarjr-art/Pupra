'use client';
import { motion } from 'motion/react';
import Link from 'next/link';
import { preload } from 'react-dom';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { empilhar, nivelDe, reais, rechear, type Montagem } from '@/lib/copo';
import { baseIds, complementoIds, favoritos, tamanhos } from '@/lib/dados';
import { useReduz } from '@/lib/reduz';
import { Copo } from '@/components/montador/Copo';
import { Escorre } from '@/components/ui/Escorre';
import { Situacao } from '@/components/ui/Situacao';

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
const ENCHE = 1.6;
const ROTEIRO: readonly [number, Montagem][] = [
  [2.15, { ...NADA, tamanho: 1000 }],
  [2.4, PRONTO],
];
const FIM = 4.1;
/* Carregadas durante a cortina, para nada aparecer atrasado no meio da queda. */
const FOTOS = ['copo/copo-vidro-escuro', 'copo/copo-tradicional', 'copo/copo-casa', 'copo/monte-tradicional', 'copo/jorro-tradicional', 'copo/jorro-ninho', 'fotos/superficie', 'copo/janela-1', 'copo/janela-2', 'copo/janela-3',
  ...new Set([...empilhar(PRONTO.complementos).pecas, ...rechear(PRONTO.complementos, PRONTO.complementos.length).flatMap((c) => c.pecas)].map((x) => x.img))];

/* O que é cada camada, apontado no copo pronto: [altura do açaí ali, nome, detalhe]. */
const n = PRONTO.complementos.length;
const CAMADAS = [
  [nivelDe(2, n), 'Banana', 'cortada aqui, toda manhã'],
  [nivelDe(1, n), 'Morango', 'fresco, em fatias'],
  [nivelDe(0, n), 'Granola', 'crocante até o fim'],
  [0.12, 'Açaí com ninho', 'grosso, batido na hora'],
] as const;

/* Farelos que batem no copo e param na mesa: [imagem, lado, largura, giro], em --f, que acompanha o copo. */
const FARELOS = [['pecas/granola-2', -31, 4.2, -200], ['pecas/granola-4', 27, 3.4, 160], ['pecas/mirtilo-1', 36, 3.6, 260], ['pecas/granola-1', -24, 2.6, 120], ['pecas/castanha-3', 21, 3, -90]] as const;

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
      <h1 id="titulo" aria-label="Pupra, açaí batido na hora" className="letreiro absolute inset-x-0 top-[14svh]">
        {LETRAS.map(({ l, fruta, de, t }, i) => (
          <span key={i} aria-hidden="true" className="casa-letra" style={{ '--i': i, '--t': `${t}s` } as CSSProperties}>
            <span className="letra">{l}</span>
            <span className={`fruta vem-${de}`}><img src={`/img/icones/${fruta}.webp`} alt="" fetchPriority="high" /></span>
          </span>
        ))}
      </h1>

      <div className="absolute inset-x-0 bottom-[6svh] z-10 [--f:min(1svh,.5vw)] max-md:[--f:1.25vw] mx-auto h-[74svh] w-[min(70vw,900px)] max-md:bottom-[250px] max-md:h-[calc(80svh-250px)] max-md:w-full">
        <Copo montagem={montagem} claro parado={pular} tempo={ENCHE} rapido cheioCom={PRONTO.complementos.length} folga={0.52} className="absolute inset-0" />
        {fim && FARELOS.map(([img, x, w, giro], i) => <Farelo key={img} img={img} x={x} w={w} giro={giro} atraso={i * 0.08} parado={reduz || pular} />)}
        {fim && (
          <>
            <ul className="max-md:hidden">
              {CAMADAS.map(([nivel, nome, detalhe], i) => (
                // o copo ocupa 74svh; 1,865 é a altura dele com a folga, em larguras de copo
                <motion.li key={nome} className="absolute flex items-center gap-3" style={{ left: `calc(50% + ${12.8 + nivel * 4.6}svh)`, bottom: `${((0.05 + 1.295 * nivel) / 1.865) * 100}%`, translate: '0 50%' }}
                  initial={reduz || pular ? false : { opacity: 0, transform: 'translateX(-18px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.75 + i * 0.09, duration: 0.5, ease: [0.23, 1, 0.32, 1] }}>
                  <span aria-hidden="true" className="flex items-center" style={{ width: `${9.5 - nivel * 4.6}svh` }}><span className="size-2.5 shrink-0 rounded-full bg-acai ring-3 ring-white" /><span className="h-0.5 flex-1 bg-acai" /></span>
                  <p className="leading-tight whitespace-nowrap"><strong className="font-bold">{nome}</strong><span className="block text-peq">{detalhe}</span></p>
                </motion.li>
              ))}
            </ul>
            <motion.p className="selo absolute grid place-content-center rounded-full bg-acai text-center text-white max-md:hidden" initial={reduz || pular ? false : { transform: 'scale(0) rotate(-60deg)' }} animate={{ transform: 'scale(1) rotate(-12deg)' }} transition={{ delay: 0.95, type: 'spring', duration: 0.7, bounce: 0.45 }}>
              <span className="block text-[.8125rem] leading-tight font-semibold">a partir de</span>
              <span className="font-titulo text-[1.75rem] leading-none font-black">{reais(tamanhos[300].preco)}</span>
            </motion.p>
          </>
        )}
      </div>

      <div className="absolute inset-x-margem bottom-9 z-20 flex items-end justify-between gap-6 max-md:bottom-6 max-md:block">
        <div className="chega">
          <p className="max-w-[19rem] font-titulo text-[1.625rem] leading-[1.02] font-black uppercase max-md:max-w-none max-md:text-[1.375rem]">Açaí batido na hora, montado do seu jeito</p>
          <p className="mt-3 max-w-[21rem] max-md:mt-2 max-md:max-w-none max-md:text-peq">Açaiteria de balcão aberto. Peça um dos {favoritos.length} favoritos ou monte o seu copo com {baseIds.length} bases e {complementoIds.length} complementos<span className="md:hidden">, a partir de {reais(tamanhos[300].preco)}</span>.</p>
          <div className="mt-5 flex flex-wrap gap-3 max-md:mt-4">
            <Link href="/monte" className="botao botao-1 max-md:flex-1 max-md:px-3">Monte o seu</Link>
            <a href="#favoritos" className="botao botao-2 max-md:flex-1 max-md:px-3">Ver favoritos</a>
          </div>
        </div>
        <div className="chega text-right max-md:hidden" style={{ '--a': '.1s' } as CSSProperties}>
          <Situacao className="justify-end" />
          <p className="mt-1 max-[1240px]:hidden">Na loja, para retirar ou com entrega</p>
        </div>
      </div>

      <div ref={cortina} aria-hidden="true" className="cortina fixed inset-x-0 top-0 z-60 h-lvh bg-tinta">
        <div className="marca absolute inset-0 flex flex-col items-center justify-center">
          <img src="/img/3d/copo.webp" alt="" width={200} height={302} fetchPriority="high" className="h-[min(26svh,230px)] w-auto" />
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
