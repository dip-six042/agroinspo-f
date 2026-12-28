import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff } from 'lucide-react';
import { initials } from '../lib/api';

export const WRAP = 'max-w-[1320px] mx-auto px-5 sm:px-7 lg:px-8';

export const Avatar: React.FC<{ name: string; src?: string; size?: number; className?: string }> = ({ name, src, size = 40, className = '' }) =>
  src ? (
    <img src={src} alt="" style={{ width: size, height: size }} className={`rounded-full object-cover bg-stone-200 shrink-0 ${className}`} />
  ) : (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.36) }}
      className={`rounded-full bg-mist text-ink font-medium flex items-center justify-center shrink-0 ${className}`}
    >
      {initials(name)}
    </span>
  );

export const Field: React.FC<{
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}> = ({ id, label, hint, error, children }) => (
  <div>
    <label htmlFor={id} className="block text-[14.5px] font-medium mb-1.5">
      {label}
    </label>
    {children}
    {error ? (
      <p id={`${id}-error`} className="mt-1.5 text-[13.5px] text-rose-700">
        {error}
      </p>
    ) : hint ? (
      <p className="mt-1.5 text-[13.5px] text-slate-500">{hint}</p>
    ) : null}
  </div>
);

export const inputClass =
  'w-full h-[52px] px-4 rounded-xl border-[1.5px] border-stone-200 bg-white text-[16px] text-ink placeholder:text-slate-400 focus:outline-none focus:border-ink transition-colors disabled:bg-stone-100';
/** A password field with an eye button that shows or hides what was typed. */
export const PasswordInput: React.FC<Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'>> = ({ className = inputClass, ...props }) => {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <input {...props} type={visible ? 'text' : 'password'} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        aria-label={visible ? 'Hide password' : 'Show password'}
        aria-pressed={visible}
        aria-controls={props.id}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 w-11 h-11 inline-flex items-center justify-center rounded-xl text-slate-500 hover:text-ink focus:outline-none focus-visible:ring-2 focus-visible:ring-ink"
      >
        {visible ? <EyeOff className="w-4 h-4" aria-hidden="true" /> : <Eye className="w-4 h-4" aria-hidden="true" />}
      </button>
    </div>
  );
};
export const textareaClass =
  'w-full px-4 py-3 rounded-2xl border border-stone-300 bg-white text-[15.5px] text-ink placeholder:text-slate-400 focus:outline-none focus:border-ink transition-colors resize-y';

export const Button: React.FC<
  React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'lime' | 'ink' | 'outline' | 'ghost' | 'danger'; busy?: boolean }
> = ({ variant = 'ink', busy, className = '', children, disabled, ...rest }) => {
  const styles = {
    lime: 'bg-lime hover:bg-lime-deep text-ink',
    ink: 'bg-ink hover:bg-ink-soft text-white',
    outline: 'border-[1.5px] border-ink text-ink hover:bg-mist',
    ghost: 'text-ink hover:bg-stone-100',
    danger: 'bg-rose-700 hover:bg-rose-800 text-white'
  }[variant];
  return (
    <button
      {...rest}
      disabled={disabled || busy}
      className={`inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl text-[15.5px] font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${styles} ${className}`}
    >
      {busy && <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-r-transparent animate-spin" aria-hidden="true" />}
      {children}
    </button>
  );
};

export const Notice: React.FC<{ tone?: 'info' | 'error' | 'success'; children: React.ReactNode; className?: string }> = ({
  tone = 'info',
  children,
  className = ''
}) => {
  const styles = {
    info: 'bg-mist text-slate-700',
    error: 'bg-rose-50 text-rose-800 border border-rose-200',
    success: 'bg-emerald-50 text-emerald-700 border border-emerald-200'
  }[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`rounded-2xl px-4 py-3 text-[14.5px] leading-relaxed ${styles} ${className}`}>
      {children}
    </div>
  );
};

export const Chip: React.FC<{ selected: boolean; onClick: () => void; children: React.ReactNode }> = ({ selected, onClick, children }) => (
  <button
    type="button"
    aria-pressed={selected}
    onClick={onClick}
    className={`min-h-11 px-4 rounded-xl border-[1.5px] text-[15px] font-medium transition-colors ${
      selected ? 'bg-ink border-ink text-white' : 'border-stone-300 hover:border-ink text-ink'
    }`}
  >
    {children}
  </button>
);

/** Small "• Label" kicker used across the site. */
export const Kicker: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = 'text-slate-600' }) => (
  <span className={`kicker ${className}`}>{children}</span>
);

/** Accessible dialog: closes on Escape and backdrop click, traps nothing fancy. */
export const Modal: React.FC<{ title: string; onClose: () => void; children: React.ReactNode; wide?: boolean }> = ({ title, onClose, children, wide }) => {
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);
  return (
    <motion.div
      className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-4"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
        initial={{ opacity: 0, y: 18, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        className={`w-full ${wide ? 'sm:max-w-3xl' : 'sm:max-w-lg'} max-h-[92vh] overflow-y-auto bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl`}
      >
        <div className="sticky top-0 bg-white/95 backdrop-blur px-6 pt-5 pb-3 flex items-start justify-between gap-4 border-b border-stone-100 z-10">
          <h2 className="font-display text-[22px] font-normal leading-tight">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="p-2 -mr-2 rounded-full hover:bg-stone-100 text-slate-500">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
          </button>
        </div>
        <div className="px-6 py-5">{children}</div>
      </motion.div>
    </motion.div>
  );
};

const PILL_TONES = {
  neutral: 'bg-mist text-slate-700',
  good: 'bg-emerald-50 text-emerald-700',
  lime: 'bg-lime text-ink',
  warn: 'bg-amber-50 text-amber-800',
  bad: 'bg-rose-50 text-rose-800',
  ink: 'bg-ink text-white'
};
export const Pill: React.FC<{ tone?: keyof typeof PILL_TONES; children: React.ReactNode; className?: string }> = ({ tone = 'neutral', children, className = '' }) => (
  <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[12.5px] font-medium whitespace-nowrap ${PILL_TONES[tone]} ${className}`}>{children}</span>
);

export const Toast: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => {
  React.useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [message]);
  return (
    <div role="status" className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-ink text-white text-[14.5px] px-5 py-3 rounded-full shadow-xl max-w-[calc(100vw-2rem)]">
      {message}
    </div>
  );
};

export const naira = (n: number) => `₦\u2002${Math.round(n).toLocaleString('en-NG')}`;
export const selectClass = 'h-12 px-4 rounded-xl border-[1.5px] border-stone-200 bg-white text-[15.5px] focus:outline-none focus:border-ink';
