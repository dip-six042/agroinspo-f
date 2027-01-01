import React, { useState } from 'react';
import { Field } from '../ui';
import { naira } from './format';

// From breeder guides: about 7.9 kg of feed a bird up to week 20, then 110 g a day. We count 80 eggs a day from 100 hens.
const KG_TO_LAY = 7.9;
const KG_A_DAY = 0.11;
const LAYING = 0.8;

/** Readers put in the prices they were quoted and see what a flock costs before the first egg, and each month after. */
export const LayerCosts: React.FC = () => {
  const [d, set] = useState({ birds: '100', chick: '2100', bag: '16000', other: '', crate: '5000' });
  const put = (k: keyof typeof d) => (v: string) => set({ ...d, [k]: v });
  const n = (k: keyof typeof d) => Math.max(0, Number(d[k]) || 0);
  const feed = Math.ceil((n('birds') * KG_TO_LAY) / 25) * n('bag');
  const start = feed + n('birds') * n('chick') + n('other');
  const eats = ((n('birds') * KG_A_DAY * 30) / 25) * n('bag');
  const sells = ((n('birds') * LAYING * 30) / 30) * n('crate');
  const round = (x: number) => naira(Math.round(x / 100) * 100);
  const left = sells - eats;
  return (
    <section className="calc" aria-label="Cost calculator">
      <div className="calc-in">
        <Field label="How many birds?" type="number" inputMode="numeric" min={0} value={d.birds} onChange={put('birds')} />
        <Field label="Price of one chick (₦)" type="number" inputMode="numeric" min={0} value={d.chick} onChange={put('chick')} />
        <Field label="25 kg bag of feed (₦)" type="number" inputMode="numeric" min={0} value={d.bag} onChange={put('bag')} />
        <Field label="One crate of eggs (₦)" type="number" inputMode="numeric" min={0} value={d.crate} onChange={put('crate')} />
        <Field label="House, cages, drugs and the rest (₦)" type="number" inputMode="numeric" min={0} value={d.other} onChange={put('other')} placeholder="Put your quotes here" />
      </div>
      <div className="calc-out" aria-live="polite">
        <p>You need about<b>{round(start)}</b>before the first eggs{!n('other') && ', without the house and equipment'}.</p>
        <p>Then each month: feed {round(eats)}, eggs {round(sells)}.</p>
        <p className="strong">{left >= 0 ? `That leaves ${round(left)} a month for all your other costs.` : `The feed costs ${round(-left)} more than the eggs bring in. Don’t start at these prices.`}</p>
      </div>
      <p className="fine">A guide, not a promise. It counts 80 eggs a day from every 100 hens and no deaths.</p>
    </section>
  );
};
