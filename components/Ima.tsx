'use client';
import { motion, useMotionValue, useSpring } from 'motion/react';
import type { PointerEvent, ReactNode } from 'react';

const MOLA = { stiffness: 260, damping: 16, mass: 0.5 };

/** Puxa o que está dentro na direção do mouse e devolve com um balanço. No toque não faz nada. */
export function Ima({ children, forca = 0.32, className }: { children: ReactNode; forca?: number; className?: string }) {
  const x = useSpring(useMotionValue(0), MOLA), y = useSpring(useMotionValue(0), MOLA);
  const puxar = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * forca);
    y.set((e.clientY - r.top - r.height / 2) * forca);
  };
  return <div className={className} onPointerMove={puxar} onPointerLeave={() => { x.set(0); y.set(0); }}><motion.div style={{ x, y }}>{children}</motion.div></div>;
}
