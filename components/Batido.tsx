'use client';
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef } from 'react';
import { useReduz } from '@/lib/reduz';
import { favoritos } from '@/lib/dados';

/* Silhueta do copo, centrada no corpo: tudo que cresce daqui cobre a tela. */
const COPO = 'M-30.500 -35L-23 34Q-22.500 40 -16 40H16Q22.500 40 23 34L30.500 -35Z';
const TAMPA = 'M-36 -42Q-36 -45 -33 -45H-30C-38 -58 -26 -68 -17 -64C-15 -76 1 -79 7 -71L14 -92Q16 -97 20.500 -95.500Q25 -94 23.500 -89L17 -68C28 -69 36 -57 30 -45H33Q36 -45 36 -42V-35Q36 -32 33 -32H-33Q-36 -32 -36 -35Z';
const COR = favoritos[0]!.fundo;

/** A foto do açaí batido; o copo recortado cresce até virar o fundo dos favoritos. */
export function Batido() {
  const ref = useRef<HTMLElement>(null);
  const copo = useRef<SVGGElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const reduz = useReduz();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const p = useSpring(scrollYProgress, { stiffness: 260, damping: 42, restDelta: 0.0003 });

  const pintar = (v: number) => {
    const el = svg.current;
    if (!el || !copo.current) return;
    const W = el.clientWidth, H = el.clientHeight;
    const chega = Math.min(1, Math.max(0, (v - 0.36) / 0.12));
    const cresce = Math.min(1, Math.max(0, (v - 0.55) / 0.33));
    const s0 = (H * 0.3) / 135;
    const s1 = Math.max(W / 2 / 23, H / 2 / 28) * 1.15;
    const mola = 1 + 2.5 * (chega - 1) ** 3 + 1.5 * (chega - 1) ** 2;
    const s = s0 * mola * (s1 / s0) ** (cresce ** 1.5);
    const gira = (1 - chega) * -40 + Math.sin(v * 26) * 4 * (1 - cresce) * chega;
    copo.current.setAttribute('transform', `translate(${W / 2} ${H * (0.62 - 0.12 * cresce)}) rotate(${gira.toFixed(2)}) scale(${Math.max(0.0001, s).toFixed(4)})`);
  };
  useMotionValueEvent(p, 'change', pintar);
  useEffect(() => {
    const ler = () => pintar(p.get());
    ler();
    addEventListener('resize', ler);
    return () => removeEventListener('resize', ler);
  }, []); // eslint-disable-line

  const x = useTransform(p, (v) => `translateX(${(12 - v * 110).toFixed(2)}vw)`);
  const foto = useTransform(p, (v) => `scale(${(1.22 - v * 0.2).toFixed(4)})`);
  const texto = useTransform(p, [0.3, 0.42, 0.6, 0.68], [0, 1, 1, 0]);

  if (reduz) return (
    <section ref={ref} className="relative grid min-h-[70svh] place-items-center overflow-hidden bg-tinta px-margem text-center text-white">
      <img src="/img/foto-textura.webp" alt="" className="absolute inset-0 size-full object-cover opacity-70" />
      <h2 className="relative">Batido na hora</h2>
    </section>
  );
  return (
    <section ref={ref} aria-labelledby="t-batido" className="relative h-[300svh] bg-tinta">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.img src="/img/foto-textura.webp" alt="Açaí grosso e congelado sendo raspado com uma colher de metal" width={1536} height={864} loading="lazy" className="absolute inset-0 size-full object-cover brightness-125" style={{ transform: foto }} />
        <motion.div className="absolute top-[9svh] left-0 whitespace-nowrap text-white" style={{ transform: x }}>
          <h2 id="t-batido" className="inline text-nowrap text-[min(19vw,30svh)] leading-[.9]">Batido na hora</h2>
          <span aria-hidden="true" className="ml-[.35em] font-titulo text-[min(19vw,30svh)] leading-[.9] font-black tracking-tight uppercase" style={{ fontStretch: '112%' }}>Batido na hora</span>
        </motion.div>
        <svg ref={svg} aria-hidden="true" className="absolute inset-0 size-full"><g ref={copo} transform="scale(0)"><path d={COPO} fill={COR} /><path d={TAMPA} fill={COR} /></g></svg>
        <motion.p className="absolute bottom-9 left-margem max-w-[21rem] text-lead font-semibold text-white max-md:right-margem max-md:bottom-6" style={{ opacity: texto }}>Polpa congelada, quase nada de água e liquidificador à vista. Por isso a colher para em pé.</motion.p>
      </div>
    </section>
  );
}
