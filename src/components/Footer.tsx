import React from 'react';
import { BrandMark } from './Navbar';
import { CurrencySwitch } from './Sidebar';

const LINKS = [['about', 'About'], ['help', 'Help'], ['terms', 'Terms'], ['privacy', 'Privacy'], ['refunds', 'Refunds'], ['guidelines', 'Guidelines']];

export const Footer: React.FC<{ onNavigate: (view: string) => void }> = ({ onNavigate }) => (
  <footer className="border-t border-stone-200">
    <div className="max-w-[1240px] mx-auto px-5 sm:px-7 pt-8 pb-9 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-x-7 gap-y-4">
        <button onClick={() => onNavigate('landing')} className="min-h-11 flex items-center gap-2.5">
          <BrandMark className="w-[30px] h-[30px] text-emerald-600" />
          <span className="font-display text-[19px] tracking-[-0.02em]">Agro Inspo</span>
        </button>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5">
          {LINKS.map(([id, label]) => <button key={id} onClick={() => onNavigate(`info:${id}`)} className="min-h-11 text-[15px] underline-offset-4 hover:underline">{label}</button>)}
        </nav>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 text-[14px] text-slate-500">
        <span>© 2026 Agro Inspo</span>
        <CurrencySwitch />
      </div>
    </div>
  </footer>
);
