// The two loaders: the egg that opens the site (drawn in index.html) and the egg that rolls along the top between pages.
import React, { useEffect, useState } from 'react';
import { useWaiting } from './lib/router';
import { m, useReducedMotion } from './motion';

const SHELL = 'M48 4C74 4 92 45 92 76 92 104 72 120 48 120S4 104 4 76C4 45 22 4 48 4Z';
const Egg: React.FC<{ width: number; line: number }> = ({ width, line }) => <svg width={width} height={width * 1.29} viewBox="0 0 96 124" aria-hidden="true"><path d={SHELL} fill="#ffc629" stroke="#161616" strokeWidth={line} /></svg>;
export const RockingEgg: React.FC<{ width?: number }> = ({ width = 62 }) => <Egg width={width} line={width < 50 ? 8 : 6} />;

/** True while the opening egg is still parting, so the first page can hold its own movement for a moment. */
export const opening = { now: !!document.getElementById('egg') };

/** The egg stops rocking, cracks across, and its two halves pull apart to show the site. */
export async function crackOpen() {
  const egg = document.getElementById('egg');
  if (!egg) return;
  egg.style.pointerEvents = 'none';
  egg.querySelector('p')?.remove();
  try {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) await egg.animate({ opacity: [1, 0] }, { duration: 200, fill: 'forwards' }).finished;
    else {
      const each = (pick: string, to: Keyframe[] | PropertyIndexedKeyframes, o: KeyframeAnimationOptions) => Promise.all([...egg.querySelectorAll<SVGElement | HTMLElement>(pick)].map((el) => el.animate(to, { fill: 'forwards', ...o }).finished));
      const tilt = getComputedStyle(egg.querySelector('svg')!).transform;
      await Promise.all([each('svg', { transform: [tilt, 'none'] }, { duration: 160, easing: 'ease-out' }), each('.crack', { strokeDashoffset: [150, 0] }, { duration: 260, easing: 'ease-in' })]);
      const part = { duration: 720, easing: 'cubic-bezier(.65, 0, .2, 1)' };
      await Promise.all([each('.top', { transform: ['none', 'translateY(-62%)'] }, part), each('.bottom', { transform: ['none', 'translateY(62%)'] }, part)]);
    }
  } finally {
    egg.remove();
    opening.now = false;
  }
}

/** Shown only when the next page takes more than a moment. */
export const Roller: React.FC = () => {
  const waiting = useWaiting();
  const still = useReducedMotion();
  const [late, setLate] = useState(false);
  useEffect(() => {
    setLate(false);
    if (!waiting) return;
    const t = window.setTimeout(() => setLate(true), 140);
    return () => window.clearTimeout(t);
  }, [waiting]);
  if (!waiting || !late) return null;
  const roll = { duration: 6, ease: [0.1, 0.6, 0.3, 1] } as const;
  return (
    <div className="roller" role="status" aria-label="Loading the next page">
      <m.i initial={{ scaleX: still ? 0.5 : 0 }} animate={{ scaleX: still ? 0.5 : 0.94 }} transition={roll} />
      {!still && <m.span initial={{ x: '0vw', rotate: 0 }} animate={{ x: '94vw', rotate: 1500 }} transition={roll}><Egg width={26} line={9} /></m.span>}
    </div>
  );
};
