// Movement for the site. People who ask their phone or computer for less motion get none of the big moves.
import React from 'react';
import { domAnimation, LazyMotion, MotionConfig, useReducedMotion } from 'framer-motion';
import * as m from 'framer-motion/m';
import { Link } from './lib/router';

export { m, useReducedMotion };
export { AnimatePresence } from 'framer-motion';
export const MLink = m.create(Link);

export const Moves: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <LazyMotion features={domAnimation} strict><MotionConfig reducedMotion="user">{children}</MotionConfig></LazyMotion>
);

/** Heavy at the bottom, like an egg: it lands, rocks and settles. */
export const DROP = { type: 'spring', stiffness: 210, damping: 13, mass: 0.9 } as const;
const once = { once: true, amount: 0.4 } as const;

/** Rocks once when it comes into view, and again when touched. */
export const Rock: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties; delay?: number }> = ({ children, delay = 0, style, className }) => (
  <m.div className={className} style={{ transformOrigin: '50% 90%', ...style }} initial={{ rotate: -14 }} whileInView={{ rotate: 0 }} viewport={once} whileHover={{ rotate: 7 }} transition={{ type: 'spring', stiffness: 170, damping: 6, delay }}>{children}</m.div>
);

/** A book is pushed upright on its shelf. */
export const StandUp: React.FC<{ children: React.ReactNode; delay?: number }> = ({ children, delay = 0 }) => (
  <m.div style={{ transformOrigin: '0% 100%' }} initial={{ rotate: -16 }} whileInView={{ rotate: 0 }} viewport={once} transition={{ type: 'spring', stiffness: 120, damping: 9, delay }}>{children}</m.div>
);

/** A picture that starts as an egg and opens to its full size. */
export const Hatch: React.FC<{ children: React.ReactNode; className?: string; style?: React.CSSProperties }> = ({ children, ...rest }) => {
  const still = useReducedMotion();
  return still ? <div {...rest}>{children}</div> : (
    <m.div {...rest} initial={{ clipPath: 'ellipse(24% 42% at 50% 50%)' }} whileInView={{ clipPath: 'ellipse(76% 76% at 50% 50%)' }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.9, ease: [0.7, 0, 0.2, 1] }}>{children}</m.div>
  );
};
