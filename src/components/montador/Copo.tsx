'use client';
import { AnimatePresence, animate, motion, useAnimate, useMotionValue, useTransform, type MotionValue } from 'motion/react';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { useReduz } from '@/lib/reduz';
import { ALTURA, ARO, ASSENTO, alturaDe, empilhar, nivelDe, rechear, type Camada, type Montagem, type Peca, type PecaDentro } from '@/lib/copo';
import { bases, complementos as todos, recheios, tamanhos, type BaseId, type ComplementoId, type RecheioId } from '@/lib/dados';

const SAIDA = [0.23, 1, 0.32, 1] as const;
const PESO = [0.5, 0, 0.88, 0.6] as const; // cai acelerando
const JORRO: Partial<Record<ComplementoId | RecheioId, string>> = { ninho: 'ninho', avela: 'avela', morango: 'geleia', 'leite-condensado': 'ninho', 'calda-morango': 'geleia' };
/** altura / largura das tiras copo/jorro-*.webp */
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
  /** segundos para encher do fundo ao aro */
  tempo?: number;
  /** a cobertura vem mais junta */
  rapido?: boolean;
  /** com quantos complementos o copo fica cheio; sem isto, com os inclusos do tamanho */
  cheioCom?: number;
}

/** sobre base clara, a sombra entre as camadas é mais leve */
const SOMBRA: Partial<Record<BaseId, number>> = { cupuacu: 0.25, banana: 0.6, morango: 0.8 };
/** quanto leva a queda até a superfície */
const QUEDA = 0.5;

/**
 * O copo visto de frente, montado como na bancada: o açaí sobe um pouco, o complemento cai sobre ele,
 * mais açaí cobre, vem o próximo. Com o copo cheio, um pouco de cada um cai por cima.
 */
export function Copo({ montagem, className = '', folga = 0.72, parado = false, claro = false, tempo = 1.5, rapido = false, cheioCom }: Props) {
  const { tamanho, base, recheio, complementos } = montagem;
  const area = useRef<HTMLDivElement>(null);
  const [corpo, animar] = useAnimate<HTMLDivElement>();
  const [caixa, setCaixa] = useState({ w: 0, h: 0 });
  const reduz = useReduz() || parado;
  const lotacao = cheioCom ?? (tamanho ? tamanhos[tamanho].inclusos : 3);
  const alvo = base ? nivelDe(complementos.length, lotacao) : 0;
  const cheio = alvo >= 1;
  const { pecas, topo, calda } = useMemo(() => empilhar(complementos), [complementos]);
  const camadas = useMemo(() => (base ? rechear(complementos, lotacao) : []), [base, complementos, lotacao]);

  /* Quando cada coisa acontece nesta mudança, a partir do que já estava no copo. */
  const havia = useRef<{ nivel: number; ids: readonly ComplementoId[] }>({ nivel: 0, ids: [] });
  const plano = useMemo(() => {
    const { nivel: de, ids } = havia.current, sobe = alvo > de + 0.001;
    const novas = camadas.filter((c) => !ids.includes(c.id));
    const comeca = novas.some((c) => c.nivel <= de + 0.001) ? QUEDA + 0.08 : 0.16; // quem cai na superfície de agora vem antes do açaí
    const dura = sobe ? Math.max(0.5, (alvo - de) * tempo) : 0.45;
    const quando = (nivel: number) => comeca + (sobe ? Math.max(0, (nivel - de) / (alvo - de)) * dura : 0);
    return { sobe, comeca: sobe ? comeca : 0, dura, cobertura: sobe ? comeca + dura - 0.3 : 0, espera: Object.fromEntries(novas.map((c) => [c.id, Math.max(0, quando(c.nivel) - QUEDA)])) };
  }, [alvo, camadas, tempo]);
  useEffect(() => { havia.current = { nivel: alvo, ids: base ? complementos : [] }; }, [alvo, base, complementos]);

  const nivel = useMotionValue(reduz ? alvo : 0);
  useEffect(() => {
    if (reduz) { nivel.set(alvo); return; }
    const c = animate(nivel, alvo, { delay: plano.comeca, duration: plano.dura, ease: plano.sobe ? 'linear' : [0.23, 1, 0.32, 1] });
    return () => c.stop();
  }, [nivel, alvo, plano, reduz]);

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
      animar(corpo.current, { transform: ['scale(1, 1)', 'scale(1.012, 0.98)', 'scale(1, 1)'] }, { delay: QUEDA - 0.06, duration: 0.3, ease: 'easeOut' });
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
              {base && !reduz && plano.sobe && (
                <div key={`${base}-${alvo}`} className="absolute inset-0">
                  <Jorro tipo={base} U={U} alto={alto} largura={0.19} x={recheio.length ? 0.055 : 0} atraso={Math.max(0, plano.comeca - 0.16)} dura={plano.dura + 0.36} />
                  {recheio.map((r, i) => <Jorro key={r} tipo={JORRO[r]!} U={U} alto={alto} largura={0.15} x={-0.1 - i * 0.05} atraso={Math.max(0, plano.comeca - 0.1)} dura={plano.dura + 0.28} />)}
                </div>
              )}
              <img src={`/img/copo/copo-vidro${claro ? '-escuro' : ''}.webp`} alt="" className="absolute inset-0 size-full" />
              <AnimatePresence>{base && cheio && <Morrinho key={base} base={base} espera={reduz ? 0 : plano.cobertura + 0.25} cheio={!pecas.length} />}</AnimatePresence>
              <div className="absolute left-1/2 isolate" style={{ top: ARO * U }}>
                <AnimatePresence>{cheio && pecas.map((p, i) => <Solta key={p.chave} p={p} i={i} U={U} alto={alto} espera={plano.cobertura + Math.max(0, complementos.indexOf(p.id)) * (rapido ? 0.1 : 0.16)} rapido={rapido} reduz={reduz} />)}</AnimatePresence>
              </div>
              {base && <Dentro base={base} recheio={recheio} camadas={camadas} nivel={nivel} espera={plano.espera} U={U} alto={alto} reduz={reduz} />}
              <AnimatePresence>{calda && cheio && <Calda key={calda} id={calda} U={U} topo={topo} alto={alto} espera={reduz ? 0 : plano.cobertura + 0.45} reduz={reduz} />}</AnimatePresence>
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
      <div className="corre absolute inset-x-0 top-0" style={{ height: `calc(100% + ${tira}px)`, backgroundImage: `url(/img/copo/jorro-${tipo}.webp)`, backgroundSize: `100% ${tira}px`, '--tira': `${-tira}px` } as CSSProperties} />
    </motion.div>
  );
}

/** O morrinho de açaí acima do aro. Com coisas em cima ele cede um pouco. */
function Morrinho({ base, espera, cheio }: { base: BaseId; espera: number; cheio: boolean }) {
  const nasceu = useRef(false);
  useEffect(() => { nasceu.current = true; }, []);
  return (
    <motion.img src={`/img/copo/monte-${base}.webp`} alt="" className="absolute inset-x-0 top-0 h-auto w-full" style={{ transformOrigin: `50% ${(112 / 126) * 100}%` }}
      initial={{ transform: 'scale(0.9, 0)' }} animate={{ transform: `scale(1, ${cheio ? 1 : ASSENTO})` }} exit={{ opacity: 0, transition: { delay: 0.9, duration: 0.15 } }}
      transition={{ type: 'spring', duration: espera ? 0.6 : 0, bounce: 0.3, delay: nasceu.current ? 0.3 : espera }} />
  );
}

/**
 * O que se vê pela parede do copo, de trás para a frente: o açaí até o nível de agora, a superfície dele,
 * as peças de cada camada, a sombra e, por cima, o mesmo açaí com janelas irregulares onde a fruta encosta no plástico.
 */
function Dentro({ base, recheio, camadas, nivel, espera, U, alto, reduz }: { base: BaseId; recheio: readonly RecheioId[]; camadas: Camada[]; nivel: MotionValue<number>; espera: Record<string, number>; U: number; alto: number; reduz: boolean }) {
  const clipPath = useTransform(nivel, (v) => (v > 0.998 ? 'inset(0% 0% 0% 0%)' : `inset(${((alturaDe(v) / ALTURA) * 100).toFixed(2)}% 0% 0% 0%)`));
  const superficie = useTransform(nivel, (v) => `translate(-50%, ${((alturaDe(v) - 0.03) * U).toFixed(1)}px) scale(${(0.655 + 0.24 * v).toFixed(3)}, 1)`);
  const opaca = useTransform(nivel, [0, 0.03, 0.96, 1], [0, 1, 1, 0]);
  const T = 0.46; // altura / largura de copo/janela-*.webp
  const lugar = (c: Camada) => (c.y - T / 2) * U;
  const janelas: CSSProperties = camadas.length ? {
    maskImage: ['linear-gradient(#000 0 0)', ...camadas.map((c) => `url(/img/copo/janela-${c.janela}.webp)`)].join(','),
    maskPosition: ['0 0', ...camadas.map((c) => `0 ${lugar(c).toFixed(1)}px`)].join(','),
    maskSize: ['100% 100%', ...camadas.map(() => `100% ${(T * U).toFixed(1)}px`)].join(','),
    maskRepeat: 'no-repeat',
    maskComposite: ['subtract', ...camadas.map(() => 'add')].join(','),
  } : {};
  // as peças entram pela boca: acima do aro nada corta, abaixo vale o contorno do copo
  const contorno: CSSProperties = {
    top: -alto, height: alto + ALTURA * U,
    maskImage: 'linear-gradient(#000 0 0), url(/img/copo/copo-tradicional.webp)', maskRepeat: 'no-repeat',
    maskPosition: `0 0, 0 ${alto}px`, maskSize: `100% ${alto + (ARO + 0.02) * U}px, 100% ${ALTURA * U}px`,
  };
  return (
    <div className="absolute inset-0 isolate">
      <motion.div className="absolute inset-0" style={{ clipPath }}><Acai base={base} recheio={recheio} reduz={reduz} /></motion.div>
      <motion.div className="absolute top-0 left-1/2 rounded-[50%] bg-cover bg-center" style={{ width: U, height: U * 0.06, transform: superficie, opacity: opaca, backgroundColor: bases[base].cor, backgroundImage: base === 'tradicional' && recheio.includes('ninho') ? 'url(/img/fotos/superficie.webp)' : 'radial-gradient(#ffffff1f, #0000 45%, #00000040)' }} />
      <div className="absolute inset-x-0" style={contorno}>
        <div className="absolute left-1/2" style={{ top: alto }}>
          <AnimatePresence>
            {camadas.flatMap((c) => c.pecas.length
              ? c.pecas.map((p) => <Encosta key={p.chave} p={p} U={U} alto={alto} espera={espera[c.id] ?? 0} reduz={reduz} />)
              : [<Fio key={`fio-${c.id}`} c={c} U={U} espera={espera[c.id] ?? 0} reduz={reduz} />])}
          </AnimatePresence>
        </div>
        <motion.div className="absolute inset-x-0" style={{ top: alto, height: ALTURA * U, clipPath }}>
          <AnimatePresence>
            {camadas.map((c) => <motion.img key={c.id} src={`/img/copo/sombra-${c.janela}.webp`} alt="" className="absolute left-0 w-full max-w-none" style={{ top: lugar(c), height: T * U }} initial={reduz ? false : { opacity: 0 }} animate={{ opacity: SOMBRA[base] ?? 1 }} exit={{ opacity: 0 }} transition={{ delay: (espera[c.id] ?? 0) + QUEDA, duration: 0.2 }} />)}
          </AnimatePresence>
        </motion.div>
      </div>
      <motion.div className="absolute inset-0" style={{ clipPath, ...janelas }}><Acai base={base} recheio={recheio} reduz={reduz} /></motion.div>
      <img src="/img/copo/copo-vidro.webp" alt="" className="absolute inset-0 size-full opacity-40" />
    </div>
  );
}

/** O açaí e o creme mesclado, do fundo ao aro. */
function Acai({ base, recheio, reduz }: { base: BaseId; recheio: readonly RecheioId[]; reduz: boolean }) {
  return (
    <AnimatePresence initial={false}>
      <motion.img key={base} src={`/img/copo/copo-${base}.webp`} alt="" className="absolute inset-0 size-full" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { delay: 0.35, duration: 0.05 } }} transition={{ duration: 0.35 }} />
      {recheio.map((r, i) => (
        // açaí com ninho tem foto própria; nas outras misturas os veios vão por cima da base
        <motion.img key={`${base}-${r}`} src={base === 'tradicional' && r === 'ninho' && !i ? '/img/copo/copo-casa.webp' : `/img/copo/veio-${r}.webp`} alt="" className="absolute inset-0 size-full" style={{ scaleX: i ? -1 : 1 }}
          initial={{ clipPath: reduz ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0, transition: { duration: 0.25 } }}
          transition={{ duration: 0.9, delay: 0.1, ease: [0.4, 0, 0.3, 1] }} />
      ))}
    </AnimatePresence>
  );
}

/** Uma peça do meio: cai pela boca, bate no açaí, quica pouco e afunda encostada na parede. */
function Encosta({ p, U, alto, espera, reduz }: { p: PecaDentro; U: number; alto: number; espera: number; reduz: boolean }) {
  const [atraso] = useState(espera + (p.vez % 7) * 0.022 + Math.floor(p.vez / 7) * 0.05);
  const [queda] = useState(() => {
    const lado = p.vez % 2 ? 1 : -1;
    return reduz ? null : [`translate(${(-p.x * 0.45 * U).toFixed(1)}px, ${(-alto * 0.9 - p.y * U).toFixed(1)}px) rotate(${lado * (110 + (p.vez % 5) * 40)}deg)`, `translate(0px, ${(-0.045 * U).toFixed(1)}px) rotate(${lado * 14}deg)`, `translate(0px, ${(-0.075 * U).toFixed(1)}px) rotate(${lado * 6}deg)`, 'translate(0px, 0px) rotate(0deg)'];
  });
  const lugar = `translate(${((p.x - p.w / 2) * U).toFixed(1)}px, ${((p.y - p.h / 2) * U).toFixed(1)}px)`;
  return (
    <motion.div className="absolute top-0 left-0" style={{ width: p.w * U, height: p.h * U }} initial={{ transform: lugar }} animate={{ transform: lugar }} exit={{ opacity: 0, transition: { duration: 0.18 } }} transition={reduz ? { duration: 0 } : { type: 'spring', duration: 0.5, bounce: 0.1 }}>
      <motion.div className="size-full" initial={queda ? { transform: queda[0]! } : false} animate={queda ? { transform: queda } : {}} transition={{ delay: atraso, duration: 0.85, times: [0, 0.56, 0.7, 1], ease: [[...PESO], 'easeOut', 'easeInOut'] }}>
        <img src={`/img/${p.img}.webp`} alt="" draggable={false} className="size-full max-w-none select-none" style={{ transform: `scaleX(${p.curva.toFixed(2)}) rotate(${p.giro.toFixed(1)}deg)`, filter: `brightness(${(0.62 + 0.36 * p.curva).toFixed(2)})` }} />
      </motion.div>
    </motion.div>
  );
}

/** A calda do meio escorre pela parede, por dentro. */
function Fio({ c, U, espera, reduz }: { c: Camada; U: number; espera: number; reduz: boolean }) {
  const w = 0.72 + 0.2 * c.nivel;
  return <motion.img src={`/img/copo/fio-${c.id}.webp`} alt="" className="absolute max-w-none" style={{ left: (-w / 2) * U, top: (c.y - 0.15) * U, width: w * U, height: 0.3 * U }}
    initial={reduz ? false : { clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% 0% 0%)' }} exit={{ opacity: 0, transition: { duration: 0.18 } }} transition={{ delay: espera + 0.2, duration: 0.5, ease: 'easeIn' }} />;
}

/** Uma peça solta: cai girando, bate e assenta torta. Se a pilha muda, ela escorrega para o novo lugar. */
function Solta({ p, i, U, alto, espera, rapido, reduz }: { p: Peca; i: number; U: number; alto: number; espera: number; rapido: boolean; reduz: boolean }) {
  const [atraso] = useState(espera + p.vez * (rapido ? 0.028 : 0.055));
  const [queda] = useState(() => {
    const lado = p.vez % 2 ? 1 : -1, longe = `translate(${(p.x * 0.35 * U + lado * 0.05 * U).toFixed(1)}px, ${(-alto - p.vez * 0.12 * U).toFixed(1)}px) rotate(${lado * (130 + p.vez * 35)}deg)`;
    return reduz ? null : [longe, 'translate(0px, 0px) rotate(0deg)', `translate(0px, ${(-0.035 * U).toFixed(1)}px) rotate(${lado * -7}deg)`, 'translate(0px, 0px) rotate(0deg)'];
  });
  const lugar = `translate(${((p.x - p.w / 2) * U).toFixed(1)}px, ${((p.y - p.h / 2) * U).toFixed(1)}px)`;
  return (
    <motion.div className="absolute top-0 left-0" style={{ width: p.w * U, height: p.h * U, zIndex: i + (p.frente ? 100 : 0) }}
      initial={{ transform: lugar }} animate={{ transform: lugar }} exit={{ opacity: 0, transition: { duration: 0.18, ease: SAIDA } }}
      transition={reduz ? { duration: 0 } : { type: 'spring', duration: 0.45, bounce: 0.2 }}>
      <motion.div className="size-full" initial={queda ? { transform: queda[0]! } : false} animate={queda ? { transform: queda } : {}} transition={{ delay: atraso, duration: rapido ? 0.55 : 0.66, times: [0, 0.68, 0.84, 1], ease: [[...PESO], 'easeOut', 'easeIn'] }}>
        <img src={`/img/${p.img}.webp`} alt="" draggable={false} className="size-full max-w-none drop-shadow-[0_3px_3px_rgb(31_10_22/.45)] select-none" style={{ transform: `rotate(${p.giro.toFixed(1)}deg) scaleX(${p.espelho ? -1 : 1})` }} />
      </motion.div>
    </motion.div>
  );
}

/** A calda chega em fio fino, indo e voltando, e fica escorrida sobre a pilha até passar do aro. */
function Calda({ id, U, topo, alto, espera, reduz }: { id: ComplementoId; U: number; topo: number; alto: number; espera: number; reduz: boolean }) {
  const w = 0.05 * U, altura = (topo + 0.2) * U;
  const [atraso] = useState(espera);
  return (
    <motion.div className="absolute left-1/2" style={{ width: 0.86 * U, marginLeft: -0.43 * U, top: ARO * U }} exit={{ opacity: 0, transition: { duration: 0.18 } }}
      initial={{ transform: `translateY(${-(topo + 0.015) * U}px)` }} animate={{ transform: `translateY(${-(topo + 0.015) * U}px)` }} transition={{ duration: reduz ? 0 : 0.3 }}>
      {!reduz && (
        <motion.div className="absolute bottom-full left-1/2 overflow-hidden" style={{ width: w, marginLeft: -w / 2, height: alto, marginBottom: -0.05 * U }}
          initial={{ clipPath: 'inset(0% 0% 100% 0%)', x: -0.2 * U }} animate={{ clipPath: ['inset(0% 0% 100% 0%)', 'inset(0% 0% 0% 0%)', 'inset(0% 0% 0% 0%)', 'inset(100% 0% 0% 0%)'], x: [-0.2 * U, 0.22 * U, -0.2 * U, 0.12 * U] }} transition={{ delay: atraso, duration: 1.1, times: [0, 0.22, 0.75, 1] }}>
          <div className="corre absolute inset-x-0 top-0" style={{ height: `calc(100% + ${w * TIRA}px)`, backgroundImage: `url(/img/copo/jorro-${JORRO[id] ?? id}.webp)`, backgroundSize: `100% ${w * TIRA}px`, '--tira': `${-w * TIRA}px` } as CSSProperties} />
        </motion.div>
      )}
      <motion.img src={`/img/copo/fio-${id}.webp`} alt="" className="block w-full max-w-none drop-shadow-[0_2px_2px_rgb(31_10_22/.4)]" initial={reduz ? false : { clipPath: 'inset(0% 0% 100% 0%)' }} animate={{ clipPath: 'inset(0% 0% -5% 0%)', height: altura }} style={{ height: altura }}
        transition={{ delay: reduz ? 0 : atraso + 0.22, duration: reduz ? 0 : 0.95, ease: [0.4, 0, 0.4, 1], height: { duration: reduz ? 0 : 0.3 } }} />
    </motion.div>
  );
}
