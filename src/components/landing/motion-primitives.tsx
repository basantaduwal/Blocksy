'use client';

import type { ReactNode } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export const BLOCK_EASE = [0.16, 1, 0.3, 1] as const;

export const BLOCK_SPRING = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 28,
  mass: 0.75,
};

export interface BlockRevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}

/**
 * Crisp Neubrutalist entrance animation for below-the-fold sections and cards.
 * Uses `amount: 'some'` so tall blocks on narrow viewports never stay invisible.
 */
export function BlockReveal({ children, className, delay = 0, y = 18 }: BlockRevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.38, delay, ease: BLOCK_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * Thin active-accent reading progress bar pinned under the sticky landing header.
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-16 z-30 h-[3px] bg-transparent"
    >
      <motion.div
        style={{ scaleX, transformOrigin: '0% 50%' }}
        className="h-full w-full bg-bs-accent border-r-2 border-bs-border"
      />
    </div>
  );
}
