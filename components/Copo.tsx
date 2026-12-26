'use client';
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useTransform } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useReduz } from '@/lib/reduz';
import { ALTURA, ARO, ASSENTO, empilhar, type Montagem, type Peca } from '@/lib/copo';
import { bases, complementos as todos, recheios, tamanhos, type BaseId, type ComplementoId, type RecheioId } from '@/lib/dados';

const SAIDA = [0.23, 1, 0.32, 1] as const;
const PESO = [0.5, 0, 0.88, 0.6] as const; // cai acelerando
const JORRO: Partial<Record<ComplementoId | RecheioId, string>> = { ninho: 'ninho', avela: 'avela', morango: 'geleia', 'leite-condensado': 'ninho', 'calda-morango': 'geleia' };
/** altura / largura das tiras jorro-*.webp */
const TIRA = 12.8;

interface Props {
  montagem: Montagem;
  className?: string;
  /** espaço acima do aro, em larguras de copo */
  folga?: number;
  /** aparece pronto, sem animação */
  parado?: boolean;
  /** sobre fundo claro o plástico vazio precisa de contorno */
  claro?: boolean;
  /** segundos para encher */
  tempo?: number;
  /** as peças vêm mais juntas e podem começar antes de o fio acabar */
  rapido?: boolean;
}

/** O copo visto de frente, montado como na bancada: o açaí enche, as peças caem soltas e a calda vai por cima. */
export function Copo({ montagem, className = '', folga = 0.72, parado = false, claro = false, tempo = 1.05, rapido = false }: Props) {
  const { tamanho, base, recheio, complementos } = montagem;
  const area = useRef<HTMLDivElement>(null);
  const [corpo, animar] = useAnimate<HTMLDivElement>();
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const reduz = useReduz() || parado;
  const { pecas, topo, calda } = useMemo(() => empilhar(complementos), [complementos]);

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
      animar(corpo.current, { transform: ['scale(1, 1)', 'scale(1.012, 0.98)', 'scale(1, 1)'] }, { delay: 0.42, duration: 0.3, ease: 'easeOut' });
    }
    antes.current = complementos.length;
  }, [complementos.length]); // eslint-disable-line

  const U = Math.min(caixa.w * 0.66, caixa.h / (ALTURA - ARO + folga));
  const alto = caixa.h * 1.25;
  const nome = !tamanho ? 'Nenhum copo ainda'
    : [`Copo de ${tamanhos[tamanho].rotulo} ${tamanhos[tamanho].unidade}`, base ? `base ${bases[base].nome.toLowerCase()}` : 'vazio', ...recheio.map((r) => recheios[r].nome.toLowerCase()), ...complementos.map((c) => todos[c].nome.toLowerCase())].join(', ');

  return (
    <div ref={area} role="img" aria-label={nome} className={className}>
      <AnimatePresence>
        {U > 0 && tamanho && (
          <motion.div key="copo" className="absolute bottom-0 left-1/2 origin-bottom" style={{ width: U, height: ALTURA * U, marginLeft: -U / 2 }}
            initial={reduz ? { opacity: 0, transform: `translateY(0px) scale(${tamanhos[tamanho].escala})` } : { transform: `translateY(${-caixa.h * 1.3}px) scale(${tamanhos[tamanho].escala})` }}
            animate={{ opacity: 1, transform: `translateY(0px) scale(${tamanhos[tamanho].escala})` }}
            exit={{ opacity: 0, transform: `translateY(${caixa.h * 0.4}px) scale(${tamanhos[tamanho].escala})`, transition: { duration: 0.25, ease: 'easeIn' } }}
            transition={{ type: 'spring', duration: 0.6, bounce: 0.28 }}>
            <div className="absolute inset-x-[17%] -bottom-[1.4%] h-[4.5%] rounded-[50%] bg-black/50 blur-md" />
            <div ref={corpo} className="absolute inset-0 origin-bottom">
              <AnimatePresence>
                {base && !reduz && <Jorro key={base} tipo={base} U={U} alto={alto} largura={0.19} x={recheio.length ? 0.055 : 0} dura={tempo + 0.15} />}
                {recheio.map((r, i) => (rapido || !complementos.length) && !reduz && <Jorro key={r} tipo={JORRO[r]!} U={U} alto={alto} largura={0.15} x={-0.1 - i * 0.05} atraso={0.12} dura={tempo + 0.1} />)}
              </AnimatePresence>
              <img src={`/img/copo-vidro${claro ? '-escuro' : ''}.webp`} alt="" className="absolute inset-0 size-full" />
              <AnimatePresence>{base && <Morrinho key={base} base={base} espera={reduz ? 0 : tempo + 0.05} cheio={!pecas.length} />}</AnimatePresence>
              <div className="absolute left-1/2 isolate" style={{ top: ARO * U }}>
                <AnimatePresence>{pecas.map((p, i) => <Solta key={p.chave} p={p} i={i} U={U} alto={alto} rapido={rapido} reduz={reduz} />)}</AnimatePresence>
              </div>
              <AnimatePresence>{base && <Enche key={base} base={base} recheio={recheio} U={U} tempo={tempo} reduz={reduz} />}</AnimatePresence>
              <AnimatePresence>{calda && <Calda key={calda} id={calda} U={U} topo={topo} alto={alto} reduz={reduz} />}</AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Fio grosso caindo de fora da tela: a foto corre em laço enquanto a ponta desce e depois a cauda passa. */
function Jorro({ tipo, U, alto, largura, x, atraso = 0, dura }: { tipo: string; U: number; alto: number; largura: number; x: number; atraso?: number; dura: number }) {
  const w = largura * U, tira = w * TIRA;
  return (
    <motion.div aria-hidden="true" className="absolute left-1/2 overflow-hidden" style={{ width: w, marginLeft: x * U - w / 2, height: alto + ALTURA * U, bottom: '5%', borderRadius: `0 0 ${w}px ${w}px` }}
      initial={{ clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'] }} exit={{ opacity: 0, transition: { duration: 0.1 } }}
      transition={{ delay: atraso, duration: dura, times: [0, 0.2, 0.76, 1], ease: ['easeIn', 'linear', 'easeIn'] }}>
      <div className="corre absolute inset-x-0 top-0" style={{ height: `calc(100% + ${tira}px)`, backgroundImage: `url(/img/jorro-${tipo}.webp)`, backgroundSize: `100% ${tira}px`, '--tira': `${-tira}px` } as CSSProperties} />
    </motion.div>
  );
}

/** O morrinho de açaí acima do aro. Com coisas em cima ele cede um pouco. */
function Morrinho({ base, espera, cheio }: { base: BaseId; espera: number; cheio: boolean }) {
  const nasceu = useRef(false);
  useEffect(() => { nasceu.current = true; }, []);
  return (
    <motion.img src={`/img/monte-${base}.webp`} alt="" className="absolute inset-x-0 top-0 h-auto w-full" style={{ transformOrigin: `50% ${(112 / 126) * 100}%` }}
      initial={{ transform: 'scale(0.9, 0)' }} animate={{ transform: `scale(1, ${cheio ? 1 : ASSENTO})` }} exit={{ opacity: 0, transition: { delay: 0.9, duration: 0.15 } }}
      transition={{ type: 'spring', duration: espera ? 0.6 : 0, bounce: 0.3, delay: nasceu.current ? 0.3 : espera }} />
  );
}

/** O açaí sobe pela parede do copo; o creme mesclado sobe junto ou, se chegar depois, desce por dentro. */
function Enche({ base, recheio, U, tempo, reduz }: { base: BaseId; recheio: readonly RecheioId[]; U: number; tempo: number; reduz: boolean }) {
  const n = useMotionValue(reduz ? 1 : 0);
  const [cheio, setCheio] = useState(reduz);
  useEffect(() => {
    if (reduz) { n.set(1); setCheio(true); return; }
    const c = animate(n, 1, { duration: tempo, delay: 0.16, ease: [0.35, 0, 0.45, 1], onComplete: () => setCheio(true) });
    return () => c.stop();
  }, [n, reduz, tempo]);
  const y = (v: number) => ALTURA - 0.05 - (ALTURA - 0.05 - ARO) * v; // altura da superfície
  const larg = (v: number) => 0.66 + 0.27 * v;
  const clipPath = useTransform(n, (v) => (v > 0.998 ? 'inset(0% 0% 0% 0%)' : `inset(${((y(v) / ALTURA) * 100).toFixed(2)}% 0% 0% 0%)`));
  const superficie = useTransform(n, (v) => `translate(-50%, ${((y(v) - 0.03) * U).toFixed(1)}px) scale(${larg(v).toFixed(3)}, 1)`);
  const opaca = useTransform(n, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);
  return (
    <motion.div className="absolute inset-0" exit={{ opacity: 0, transition: { delay: tempo, duration: 0.15 } }}>
      <motion.div className="absolute inset-0" style={{ clipPath }}>
        <img src={`/img/copo-${base}.webp`} alt="" className="absolute inset-0 size-full" />
        <AnimatePresence>
          {recheio.map((r, i) => (
            // açaí com ninho tem foto própria; nas outras misturas os veios vão por cima da base
            <motion.img key={r} src={base === 'tradicional' && r === 'ninho' && !i ? '/img/copo-casa.webp' : `/img/veio-${r}.webp`} alt="" className="absolute inset-0 size-full" style={{ scaleX: i ? -1 : 1 }}
              initial={{ clipPath: cheio && !reduz ? 'inset(0% 0% 100% 0%)' : 'inset(0% 0% 0% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0, transition: { duration: 0.25 } }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.4, 0, 0.3, 1] }} />
          ))}
        </AnimatePresence>
      </motion.div>
      {!cheio && <motion.div className="absolute top-0 left-1/2 rounded-[50%] bg-cover bg-center" style={{ width: U, height: U * 0.06, transform: superficie, opacity: opaca, backgroundColor: bases[base].cor, backgroundImage: base === 'tradicional' ? 'url(/img/foto-superficie.webp)' : undefined }} />}
    </motion.div>
  );
}

/** Uma peça solta: cai girando, bate e assenta torta. Se a pilha muda, ela escorrega para o novo lugar. */
function Solta({ p, i, U, alto, rapido, reduz }: { p: Peca; i: number; U: number; alto: number; rapido: boolean; reduz: boolean }) {
  const [queda] = useState(() => {
    const lado = p.vez % 2 ? 1 : -1, longe = `translate(${(p.x * 0.35 * U + lado * 0.05 * U).toFixed(1)}px, ${(-alto - p.vez * 0.12 * U).toFixed(1)}px) rotate(${lado * (130 + p.vez * 35)}deg)`;
    return reduz ? null : [longe, 'translate(0px, 0px) rotate(0deg)', `translate(0px, ${(-0.035 * U).toFixed(1)}px) rotate(${lado * -7}deg)`, 'translate(0px, 0px) rotate(0deg)'];
  });
  const lugar = `translate(${((p.x - p.w / 2) * U).toFixed(1)}px, ${((p.y - p.h / 2) * U).toFixed(1)}px)`;
  return (
    <motion.div className="absolute top-0 left-0" style={{ width: p.w * U, height: p.h * U, zIndex: i + (p.frente ? 100 : 0) }}
      initial={{ transform: lugar }} animate={{ transform: lugar }} exit={{ opacity: 0, transition: { duration: 0.18, ease: SAIDA } }}
      transition={reduz ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0.2 }}>
      <motion.div className="size-full" initial={queda ? { transform: queda[0]! } : false} animate={queda ? { transform: queda } : {}} transition={{ delay: p.vez * (rapido ? 0.028 : 0.055), duration: rapido ? 0.55 : 0.66, times: [0, 0.68, 0.84, 1], ease: [[...PESO], 'easeOut', 'easeIn'] }}>
        <img src={`/img/${p.img}.webp`} alt="" draggable={false} className="size-full max-w-none drop-shadow-[0_3px_3px_rgb(31_10_22/.45)] select-none" style={{ transform: `rotate(${p.giro.toFixed(1)}deg) scaleX(${p.espelho ? -1 : 1})` }} />
      </motion.div>
    </motion.div>
  );
}

/** A calda chega em fio fino, indo e voltando, e fica escorrida sobre a pilha até passar do aro. */
function Calda({ id, U, topo, alto, reduz }: { id: ComplementoId; U: number; topo: number; alto: number; reduz: boolean }) {
  const w = 0.05 * U, altura = (topo + 0.2) * U;
  return (
    <motion.div className="absolute left-1/2" style={{ width: 0.86 * U, marginLeft: -0.43 * U, top: ARO * U }} exit={{ opacity: 0, transition: { duration: 0.18 } }}
      initial={{ transform: `translateY(${-(topo + 0.015) * U}px)` }} animate={{ transform: `translateY(${-(topo + 0.015) * U}px)` }} transition={{ duration: reduz ? 0 : 0.3 }}>
      {!reduz && (
        <motion.div className="absolute bottom-full left-1/2 overflow-hidden" style={{ width: w, marginLeft: -w / 2, height: alto, marginBottom: -0.05 * U }}
          initial={{ clipPath: 'inset(0% 0% 100% 0%)', x: -0.2 * U }} animate={{ clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'], x: [-0.2 * U, 0.22 * U, -0.2 * U, 0.12 * U] }} transition={{ duration: 1.1, times: [0, 0.22, 0.75, 1] }}>
          <div className="corre absolute inset-x-0 top-0" style={{ height: `calc(100% + ${w * TIRA}px)`, backgroundImage: `url(/img/jorro-${JORRO[id] ?? id}.webp)`, backgroundSize: `100% ${w * TIRA}px`, '--tira': `${-w * TIRA}px` } as CSSProperties} />
        </motion.div>
      )}
      <motion.img src={`/img/fio-${id}.webp`} alt="" className="block w-full max-w-none drop-shadow-[0_2px_2px_rgb(31_10_22/.4)]" initial={reduz ? false : { clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% -5% 0%)', height: altura }} style={{ height: altura }}
        transition={{ delay: reduz ? 0 : 0.22, duration: reduz ? 0 : 0.95, ease: [0.4, 0, 0.4, 1], height: { duration: reduz ? 0 : 0.3 } }} />
    </motion.div>
  );
}
