import React, { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BrandMark } from './Navbar';

const WORD = 'Agro Inspo';

/** Full-screen brand loader. The same mark is painted in index.html before React starts. */
export const LogoLoader: React.FC<{ label?: string }> = ({ label = 'Loading' }) => {
  const reduce = useReducedMotion();
  useEffect(() => {
    document.getElementById('boot')?.remove();
  }, []);

  return (
    <motion.div
      className="fixed inset-0 z-[80] bg-ink text-white flex flex-col items-center justify-center"
      role="status"
      aria-live="polite"
      aria-label={label}
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: reduce ? 0 : 0.45, ease: 'easeInOut' } }}
    >
      <motion.div
        className="relative flex items-center justify-center w-24 h-24"
        initial={reduce ? false : { scale: 0.72, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 280, damping: 18 }}
      >
        <motion.span
          className="absolute inset-0 rounded-full border border-white/15 border-t-lime"
          aria-hidden="true"
          animate={reduce ? undefined : { rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.15, ease: 'linear' }}
        />
        <motion.span
          className="w-14 h-14 rounded-[18px] bg-[#1c1c1c] flex items-center justify-center"
          animate={reduce ? undefined : { scale: [1, 1.07, 1] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}
        >
          <BrandMark className="w-8 h-8 text-lime" />
        </motion.span>
      </motion.div>
      <p className="mt-7 font-display text-[22px] tracking-[-0.03em]">
        {WORD.split('').map((char, i) => (
          <motion.span
            key={`${char}-${i}`}
            className="inline-block"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduce ? 0 : 0.18 + i * 0.035, duration: 0.4, ease: 'easeOut' }}
          >
            {char === ' ' ? '\u00A0' : char}
          </motion.span>
        ))}
      </p>
    </motion.div>
  );
};
