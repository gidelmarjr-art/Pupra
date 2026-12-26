'use client';
import { MotionConfig, motion } from 'motion/react';
import type { ReactNode } from 'react';

const SAIDA = [0.23, 1, 0.32, 1] as const;

/** Respeita "reduzir movimento" do sistema em todas as animações. */
export function Movimento({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Entrada única quando o bloco chega à tela. */
export function Entra({ children, atraso = 0, className }: { children: ReactNode; atraso?: number; className?: string }) {
  return (
    <motion.div
      className={`entra ${className ?? ''}`}
      initial={{ opacity: 0, transform: 'translateY(28px)' }}
      whileInView={{ opacity: 1, transform: 'translateY(0px)' }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.6, delay: atraso, ease: SAIDA }}
    >
      {children}
    </motion.div>
  );
}
