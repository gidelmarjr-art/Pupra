'use client';
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useReduz } from '@/lib/reduz';
import { ALTURA, BOCA, FUNDO, empilhar, faixa, type Montagem } from '@/lib/copo';
import { bases, complemento, complementos as todos, recheios, tamanhos, type BaseId, type ComplementoId } from '@/lib/dados';

const SAIDA = [0.23, 1, 0.32, 1] as const;
const PESO = [0.5, 0, 0.88, 0.6] as const; // cai acelerando
const QUEDA = 0.62; // a camada encosta aos 62% disto
const FIO: Partial<Record<ComplementoId, string>> = { 'leite-condensado': '#f1e3bd', avela: '#6b3517', 'calda-morango': '#c91420' };

/**
 * O copo sendo montado: enche, recebe as camadas do meio e os complementos caem na ordem certa.
 * `folga`: espaço para o domo acima da boca, em larguras de copo. `foto`: troca a foto da base.
 * `parado`: aparece pronto, sem animação. `chuva`: os ingredientes caem soltos e viram camada ao tocar o copo.
 */
export function Copo({ montagem, className = '', folga = 0.72, foto, chuva = false, parado = false }: { montagem: Montagem; className?: string; folga?: number; foto?: string; chuva?: boolean; parado?: boolean }) {
  const { tamanho, base, recheio, complementos } = montagem;
  const area = useRef<HTMLDivElement>(null);
  const [corpo, animar] = useAnimate<HTMLDivElement>();
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const reduz = useReduz() || parado;
  const { camadas } = useMemo(() => empilhar(complementos), [complementos]);

  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCaixa({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // o copo sente o peso do que cai
  const antes = useRef(0);
  useEffect(() => {
    if (complementos.length > antes.current && !reduz && corpo.current) {
      animar(corpo.current, { transform: ['scale(1, 1)', 'scale(1.025, 0.955)', 'scale(1, 1)'] }, { delay: QUEDA * 0.62, duration: 0.3, ease: 'easeOut' });
    }
    antes.current = complementos.length;
  }, [complementos.length]); // eslint-disable-line

  const U = Math.min(caixa.w * 0.62, caixa.h / (ALTURA + folga));
  const nome = !tamanho ? 'Nenhum copo ainda'
    : [`Copo de ${tamanhos[tamanho].rotulo} ${tamanhos[tamanho].unidade}`, base ? `base ${bases[base].nome.toLowerCase()}` : 'vazio', ...recheio.map((r) => recheios[r].nome.toLowerCase()), ...camadas.map((c) => todos[c.id].nome.toLowerCase())].join(', ');

  return (
    <div ref={area} role="img" aria-label={nome} className={className}>
      <AnimatePresence>
        {U > 0 && tamanho && (
          <motion.div key="copo" className="absolute bottom-0 left-1/2 origin-bottom" style={{ width: U, height: ALTURA * U, marginLeft: -U / 2 }}
            initial={reduz ? { opacity: 0, transform: `translateY(0px) scale(${tamanhos[tamanho].escala})` } : { transform: `translateY(${-caixa.h * 1.3}px) scale(${tamanhos[tamanho].escala})` }}
            animate={{ opacity: 1, transform: `translateY(0px) scale(${tamanhos[tamanho].escala})` }}
            exit={{ opacity: 0, transform: `translateY(${caixa.h * 0.4}px) scale(${tamanhos[tamanho].escala})`, transition: { duration: 0.25, ease: 'easeIn' } }}
            transition={{ type: 'spring', duration: 0.6, bounce: 0.28 }}>
            <div className="absolute inset-x-[12%] -bottom-[2%] h-[7%] rounded-[50%] bg-tinta/45 blur-md" />
            <div ref={corpo} className="absolute inset-0 origin-bottom">
              <img src={chuva ? '/img/copo-vazio-lilas.webp' : '/img/copo-vazio.webp'} alt="" className="absolute inset-0 size-full" />
              <AnimatePresence>{base && <Enche key={base} base={base} foto={foto ?? `base-${base}`} U={U} alto={caixa.h * (chuva ? 1.8 : 1.1)} mesclado={!!foto} reduz={reduz} />}</AnimatePresence>
              <AnimatePresence>
                {base && recheio.map((r, i) => {
                  const centro = recheio.length > 1 ? [46, 68][i]! : 55;
                  return (
                    <motion.img key={r} src={`/img/recheio-${r}.webp`} alt="" className="absolute inset-0 size-full"
                      initial={{ clipPath: faixa(centro, 0, i * 2 + 1) }} animate={{ clipPath: faixa(centro, 6.5, i * 2 + 1) }} exit={{ clipPath: faixa(centro, 0, i * 2 + 1), transition: { duration: 0.2 } }}
                      transition={{ duration: reduz ? 0 : 0.55, ease: SAIDA }} />
                  );
                })}
              </AnimatePresence>
              <AnimatePresence>
                {camadas.map((c, i) => {
                  const calda = complemento(c.id).grupo === 'calda';
                  const lugar = `translate(${(-c.largura / 2) * U}px, ${c.topo * U}px)`;
                  return (
                    <motion.div key={c.id} className="absolute top-0 left-1/2" style={{ width: U, height: 0, zIndex: i + 1 }}
                      initial={{ transform: lugar }} animate={{ transform: lugar }} exit={{ opacity: 0, transform: `translate(${(-c.largura / 2) * U}px, ${(c.topo - 0.3) * U}px)`, transition: { duration: 0.2, ease: SAIDA } }}
                      transition={reduz ? { duration: 0 } : { type: 'spring', duration: 0.42, bounce: 0.18 }}>
                      <motion.div animate={{ width: c.largura * U, height: c.altura * U }} initial={false} transition={{ duration: reduz ? 0 : 0.3, ease: SAIDA }}>
                        {calda ? <Escorrendo key={c.foto} id={c.id} foto={c.foto} alto={caixa.h} reduz={reduz} /> : chuva && !reduz ? <Chove id={c.id} U={U} alto={caixa.h} /> : <Cai id={c.id} de={reduz ? 0 : caixa.h * 1.1} giro={i % 2 ? -14 : 12} />}
                      </motion.div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** O açaí sobe pelo copo com a superfície redonda à mostra. */
function Enche({ base, foto, U, alto, mesclado, reduz }: { base: BaseId; foto: string; U: number; alto: number; mesclado: boolean; reduz: boolean }) {
  const n = useMotionValue(reduz ? 1 : 0);
  const cor = bases[base].cor;
  useEffect(() => {
    if (reduz) return;
    const c = animate(n, 1, { duration: 1.05, delay: 0.18, ease: [0.4, 0, 0.3, 1] });
    return () => c.stop();
  }, [n, reduz]);
  const y = (v: number) => ALTURA - 0.1 + (BOCA / 2 - ALTURA + 0.1) * v; // centro da superfície
  const clipPath = useTransform(n, (v) => (v > 0.995 ? 'inset(0% 0% 0% 0%)' : `inset(${((y(v) / ALTURA) * 100).toFixed(2)}% 0% 0% 0%)`));
  const superficie = useTransform(n, (v) => `translate(-50%, ${((y(v) - BOCA / 2) * U).toFixed(1)}px) scale(${(FUNDO * 0.94 + (0.95 - FUNDO * 0.94) * v).toFixed(3)})`);
  const opaca = useTransform(n, [0, 0.03, 0.93, 1], [0, 1, 1, 0]);
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { delay: 1.1, duration: 0.15 } }}>
      {!reduz && (
        <motion.div className="absolute bottom-[12%] left-1/2" style={{ width: U * 0.2, marginLeft: -U * 0.1, height: alto }}
          initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 18% 0%)', 'inset(100% 0% 0% 0%)'] }} transition={{ duration: 1.15, times: [0, 0.2, 0.72, 1], ease: 'easeIn' }}>
          <Fio cor={cor} mesclado={mesclado} />
        </motion.div>
      )}
      <motion.img src={`/img/${foto}.webp`} alt="" className="absolute inset-0 size-full" style={{ clipPath }} />
      <motion.div className="absolute top-0 left-1/2 rounded-[50%]" style={{ width: U, height: BOCA * U, transform: superficie, opacity: opaca, backgroundColor: cor, boxShadow: `inset 0 ${U * 0.03}px ${U * 0.05}px rgb(0 0 0 / .25)` }} />
    </motion.div>
  );
}

/* Uma faixa ondulada do fio; o desenho repete a cada 100 para correr sem emenda. */
const onda = (x: number, w: number, a: number, f: number, voltas: number) => {
  const p = Array.from({ length: 101 }, (_, i) => { const t = (i / 50) * voltas * Math.PI * 2; return [x + Math.sin(t + f) * a, w + Math.sin(t * 2 + f) * a * 0.5, i * 2] as const; });
  return `M${p.map(([c, l, y]) => `${(c - l).toFixed(2)} ${y}`).join('L')}L${p.toReversed().map(([c, l, y]) => `${(c + l).toFixed(2)} ${y}`).join('L')}Z`;
};
const FIOS = { corpo: onda(10, 7.4, 1.1, 0, 2), sombra: onda(14.6, 1.6, 1.2, 0.3, 2), creme: onda(10, 1.3, 3.4, 1.6, 4), creme2: onda(7.6, 0.6, 2.4, 3.4, 3), brilho: onda(4.8, 0.5, 1, 0.2, 2) };

/** Açaí grosso descendo: a massa ondula, com sombra de um lado e brilho do outro. */
function Fio({ cor, mesclado }: { cor: string; mesclado: boolean }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <svg viewBox="0 0 20 200" preserveAspectRatio="none" className="fio-corre absolute inset-x-0 bottom-0 h-[200%] w-full">
        <path d={FIOS.corpo} fill={cor} />
        <path d={FIOS.sombra} fill="#16062b" opacity=".32" />
        {mesclado && <><path d={FIOS.creme} fill="#efe3d6" /><path d={FIOS.creme2} fill="#efe3d6" opacity=".75" /></>}
        <path d={FIOS.brilho} fill="#fff" opacity=".38" />
      </svg>
    </div>
  );
}

function Cai({ id, de, giro }: { id: ComplementoId; de: number; giro: number }) {
  const [q] = useState(() => (de ? [`translateY(${-de}px) rotate(${giro}deg) scale(1, 1)`, 'translateY(0px) rotate(0deg) scale(1, 1)', 'translateY(0px) rotate(0deg) scale(1.07, 0.8)', 'translateY(0px) rotate(0deg) scale(1, 1)'] : null));
  return (
    <motion.img src={`/img/${id}.webp`} alt="" draggable={false} className="size-full max-w-none origin-bottom drop-shadow-[0_5px_4px_rgb(22_6_43/.35)] select-none" initial={q ? { transform: q[0]! } : false} animate={q ? { transform: q } : {}}
      transition={{ duration: QUEDA, times: [0, 0.62, 0.78, 1], ease: [[...PESO], 'easeOut', 'easeInOut'] }} />
  );
}

/* [lado, tamanho, atraso, giro] de cada pedaço solto, em larguras de copo e segundos. */
const PEDACOS = [[-0.3, 0.27, 0, -200], [0.24, 0.3, 0.05, 160], [-0.04, 0.25, 0.1, -120], [0.36, 0.22, 0.15, 220], [-0.2, 0.24, 0.2, 140]] as const;

function Chove({ id, U, alto }: { id: ComplementoId; U: number; alto: number }) {
  return (
    <div className="relative size-full">
      <motion.img src={`/img/${id}.webp`} alt="" className="size-full max-w-none origin-bottom drop-shadow-[0_5px_4px_rgb(22_6_43/.35)]"
        initial={{ opacity: 0, transform: 'scale(0.6, 0.1)' }} animate={{ opacity: 1, transform: ['scale(0.6, 0.1)', 'scale(1.08, 0.8)', 'scale(0.98, 1.06)', 'scale(1, 1)'] }}
        transition={{ delay: 0.36, duration: 0.42, times: [0, 0.45, 0.72, 1], ease: 'easeOut', opacity: { delay: 0.36, duration: 0.08 } }} />
      {PEDACOS.map(([x, w, atraso, giro], i) => (
        <motion.img key={i} src={`/img/icone-${id}.webp`} alt="" className="absolute bottom-[30%] left-1/2 h-auto max-w-none" style={{ width: w * U, marginLeft: (-w / 2) * U }}
          initial={{ opacity: 1, transform: `translate(${x * 2.2 * U}px, ${-alto * 1.25}px) rotate(${giro}deg) scale(1)` }}
          animate={{ opacity: [1, 1, 0], transform: [`translate(${x * 2.2 * U}px, ${-alto * 1.25}px) rotate(${giro}deg) scale(1)`, `translate(${x * U}px, 0px) rotate(0deg) scale(1)`, `translate(${x * U}px, 0px) rotate(0deg) scale(0.6)`] }}
          transition={{ delay: atraso, duration: 0.5, times: [0, 0.8, 1], ease: [[...PESO], 'easeOut'] }} />
      ))}
    </div>
  );
}

/** A calda chega em fio e escorre de cima para baixo. */
function Escorrendo({ id, foto, alto, reduz }: { id: ComplementoId; foto: string; alto: number; reduz: boolean }) {
  if (reduz) return <img src={`/img/${foto}.webp`} alt="" className="size-full max-w-none" />;
  return (
    <div className="relative size-full">
      <motion.div className="absolute bottom-[68%] left-1/2 w-[5%] -translate-x-1/2 rounded-full" style={{ height: alto, backgroundColor: FIO[id] }}
        initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'] }} transition={{ duration: 0.95, times: [0, 0.25, 0.65, 1], ease: 'easeIn' }} />
      <motion.img src={`/img/${foto}.webp`} alt="" draggable={false} className="size-full max-w-none drop-shadow-[0_5px_4px_rgb(22_6_43/.3)] select-none"
        initial={{ clipPath: 'ellipse(0% 0% at 50% 20%)' }} animate={{ clipPath: 'ellipse(80% 105% at 50% 20%)' }} transition={{ delay: 0.22, duration: 0.8, ease: [0.3, 0, 0.3, 1] }} />
    </div>
  );
}
