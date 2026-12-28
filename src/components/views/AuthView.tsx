import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, GraduationCap, Leaf, Mail, Store, Tractor, type LucideIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError, Role } from '../../lib/api';
import { Button, Field, inputClass, Notice, PasswordInput } from '../ui';
import { BrandMark } from '../Navbar';
import { AGRONOMIST, FIELD_FARMER } from '../../data/photos';

export type AuthMode = 'login' | 'signup' | 'forgot' | 'reset' | 'verify';

interface AuthViewProps {
  mode: AuthMode;
  token?: string;
  initialRole?: Exclude<Role, 'admin'>;
  onNavigate: (view: string) => void;
  onAuthenticated: (firstTime: boolean) => void;
}

const ROLE_OPTIONS: { role: Exclude<Role, 'admin'>; icon: LucideIcon; title: string; text: string }[] = [
  { role: 'farmer', icon: Tractor, title: 'I farm', text: 'Get advice, hire workers, find suppliers' },
  { role: 'specialist', icon: Leaf, title: 'I’m an expert', text: 'Offer paid consultations and training' },
  { role: 'business', icon: Store, title: 'I run a business', text: 'Advertise, sell and hire' },
  { role: 'enthusiast', icon: GraduationCap, title: 'I’m learning', text: 'Join talks, find jobs, meet people' }
];
const MIN_PASSWORD = 10;

export const AuthView: React.FC<AuthViewProps> = ({ mode, token, initialRole, onNavigate, onAuthenticated }) => {
  const { user, devLink: verifyLink, login, signup, setUser, resendVerification } = useAuth();
  const [role, setRole] = useState<Exclude<Role, 'admin'>>(initialRole ?? 'farmer');
  // Sign-up steps: 1 choose what you do, 2 your details, 3 check your email.
  const [step, setStep] = useState<1 | 2 | 3>(initialRole ? 2 : 1);
  const [resent, setResent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [emailTaken, setEmailTaken] = useState(false);
  const [done, setDone] = useState('');
  const [devLink, setDevLink] = useState('');

  useEffect(() => {
    setError('');
    setEmailTaken(false);
    setDone('');
  }, [mode]);

  // Email verification runs as soon as the page opens with a token.
  useEffect(() => {
    if (mode !== 'verify' || !token) return;
    setBusy(true);
    api
      .post<{ user: any }>('/auth/verify-email', { token })
      .then((r) => {
        setUser(r.user);
        setDone('Your email is confirmed. You can now post, comment and book.');
      })
      .catch((e: ApiError) => setError(e.message))
      .finally(() => setBusy(false));
  }, [mode, token]);

  const resend = async () => {
    setError('');
    try {
      await resendVerification();
      setResent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Couldn’t send it. Try again later.');
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setEmailTaken(false);
    setBusy(true);
    try {
      if (mode === 'login') {
        await login(email, password);
        onAuthenticated(false);
      } else if (mode === 'signup') {
        try {
          await signup({ name, email, password, role, acceptTerms });
          setStep(3);
        } catch (err) {
          // The account may exist because an earlier try went through but its reply was lost on a
          // weak connection. The same email and password then simply sign the person in.
          if (!(err instanceof ApiError && err.code === 'email_taken')) throw err;
          const me = await login(email, password).catch(() => null);
          if (!me) {
            setEmailTaken(true);
            throw err;
          }
          if (me.onboarded) onAuthenticated(false);
          else setStep(3);
        }
      } else if (mode === 'forgot') {
        const r = await api.post<{ devResetLink?: string }>('/auth/request-reset', { email });
        setDone('If an account exists for that email, we’ve sent a link to reset your password. It expires in 1 hour.');
        if (r.devResetLink) setDevLink(r.devResetLink);
      } else if (mode === 'reset') {
        await api.post('/auth/reset-password', { token, password });
        setDone('Your password has been changed and you’ve been signed out everywhere. Log in with your new password.');
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Try again.');
    } finally {
      setBusy(false);
    }
  };

  const photo = mode === 'signup' ? FIELD_FARMER : AGRONOMIST;
  const line = mode === 'signup' ? 'One account for advice, work and trade in agriculture.' : 'Your messages, bookings and jobs are where you left them.';
  const h1 = 'font-display text-[30px] md:text-[34px] lg:text-[40px] leading-[1.1] tracking-[-0.03em] text-balance';
  const bigButton = 'w-full !h-[52px] !text-[16px]';
  const left = MIN_PASSWORD - password.length;
  const policy = (id: string, label: string) => (
    <a href={`/?view=info:${id}`} target="_blank" rel="noopener" className="font-medium text-ink underline underline-offset-4">{label}</a>
  );

  const errorNotice = error && (
    <Notice tone="error">
      {error}
      {emailTaken && (
        <span className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
          <button type="button" onClick={() => onNavigate('auth:login')} className="min-h-11 font-medium underline underline-offset-4">Log in</button>
          <button type="button" onClick={() => onNavigate('auth:forgot')} className="min-h-11 font-medium underline underline-offset-4">Reset my password</button>
        </span>
      )}
    </Notice>
  );

  const nameField = (
    <Field id="name" label={role === 'business' ? 'Business name' : 'Your full name'}>
      <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} autoComplete={role === 'business' ? 'organization' : 'name'} required />
    </Field>
  );
  const emailField = (
    <Field id="email" label="Email">
      <input id="email" type="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
    </Field>
  );
  const passwordField = (
    <div>
      <Field id="password" label={mode === 'reset' ? 'New password' : 'Password'}>
        <PasswordInput id="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} required />
      </Field>
      {mode !== 'login' && (
        <div className="mt-2 flex items-center gap-3 text-[14px] text-slate-500">
          <span className="flex-1 h-[5px] rounded-full bg-stone-200 overflow-hidden" aria-hidden="true">
            <span className="block h-full bg-emerald-600 transition-all" style={{ width: `${Math.min(100, password.length * MIN_PASSWORD)}%` }} />
          </span>
          <span>{!password ? `Use at least ${MIN_PASSWORD} characters` : left > 0 ? `${left} more to go` : 'Long enough'}</span>
        </div>
      )}
    </div>
  );

  let content: React.ReactNode;
  if (mode === 'signup') {
    content = (
      <div className="flex flex-col gap-5">
        <div role="img" aria-label={`Step ${step} of 3`} className="flex gap-1.5">
          {[1, 2, 3].map((n) => <span key={n} className={`flex-1 h-[5px] rounded-full transition-colors ${n <= step ? 'bg-ink' : 'bg-stone-200'}`} />)}
        </div>
        {step === 1 && (
          <>
            <h1 className={h1}>What brings you to Agro&nbsp;Inspo?</h1>
            <div role="group" aria-label="What brings you here" className="grid lg:grid-cols-2 gap-2.5">
              {ROLE_OPTIONS.map(({ role: r, icon: Icon, title, text }) => {
                const on = role === r;
                return (
                  <button key={r} type="button" aria-pressed={on} onClick={() => setRole(r)}
                    className={`w-full min-h-[76px] px-4 py-3.5 rounded-2xl border-[1.5px] flex items-center gap-3.5 text-left transition-colors ${on ? 'bg-ink border-ink text-white' : 'bg-white border-stone-200 hover:border-ink'}`}>
                    <Icon className={`w-7 h-7 shrink-0 ${on ? 'text-lime' : ''}`} strokeWidth={1.7} aria-hidden="true" />
                    <span className="flex-1 min-w-0">
                      <span className="block text-[17px] font-semibold">{title}</span>
                      <span className={`block mt-0.5 text-[14px] leading-[1.35] ${on ? 'text-white/80' : 'text-slate-500'}`}>{text}</span>
                    </span>
                    {on && <span className="w-[26px] h-[26px] rounded-full bg-lime text-ink inline-flex items-center justify-center shrink-0"><Check className="w-4 h-4" aria-hidden="true" /></span>}
                  </button>
                );
              })}
            </div>
            <Button variant="lime" className={bigButton} onClick={() => setStep(2)}>Continue <ArrowRight className="w-5 h-5" aria-hidden="true" /></Button>
            <p className="text-center text-[15px] text-slate-500">
              Already a member? <button type="button" onClick={() => onNavigate('auth:login')} className="min-h-11 font-semibold text-ink underline underline-offset-4">Log in</button>
            </p>
          </>
        )}
        {step === 2 && (
          <form onSubmit={submit} noValidate className="flex flex-col gap-[18px]">
            <h1 className={h1}>Create your account</h1>
            {nameField}
            {emailField}
            {passwordField}
            <label className="flex items-start gap-3 text-[14.5px] leading-[1.45] text-slate-500">
              <input type="checkbox" checked={acceptTerms} onChange={(e) => setAcceptTerms(e.target.checked)} className="w-[22px] h-[22px] shrink-0 accent-ink" />
              <span>I agree to the {policy('terms', 'Terms of Use')}, {policy('privacy', 'Privacy Policy')} and {policy('guidelines', 'Community Guidelines')}.</span>
            </label>
            {errorNotice}
            <div className="flex gap-2.5">
              <button type="button" aria-label="Back" onClick={() => (setError(''), setEmailTaken(false), setStep(1))} className="w-[52px] h-[52px] shrink-0 rounded-xl border-[1.5px] border-stone-200 inline-flex items-center justify-center hover:border-ink"><ArrowLeft className="w-5 h-5" /></button>
              <Button type="submit" variant="lime" busy={busy} className={bigButton}>Create account</Button>
            </div>
          </form>
        )}
        {step === 3 && (
          <>
            <span className="w-[72px] h-[72px] rounded-[22px] bg-lime inline-flex items-center justify-center"><Mail className="w-8 h-8" strokeWidth={1.7} aria-hidden="true" /></span>
            <h1 className={h1}>Check your email</h1>
            <p className="text-[17px] leading-normal text-slate-500">
              We sent a link to <strong className="text-ink break-words">{user?.email ?? email}</strong>. Open it to confirm your account. If it isn’t there in a minute, look in spam.
            </p>
            {verifyLink && <Notice>Test mode, no email is sent: <a className="underline" href={verifyLink}>open the confirmation link</a></Notice>}
            {errorNotice}
            <Button variant="lime" className={bigButton} onClick={() => onAuthenticated(true)}>Set up my feed <ArrowRight className="w-5 h-5" aria-hidden="true" /></Button>
            <Button variant="outline" className="w-full" onClick={resend}>{resent ? 'Sent again' : 'Send it again'}</Button>
          </>
        )}
      </div>
    );
  } else if (mode === 'verify') {
    content = (
      <div className="flex flex-col gap-5">
        <h1 className={h1}>{done ? 'You’re confirmed' : error ? 'That link didn’t work' : 'Confirming your email'}</h1>
        {busy && <Notice>Checking your link…</Notice>}
        {error && <Notice tone="error">{error}{user && !user.emailVerified ? '' : ' Log in to ask for a new link.'}</Notice>}
        {done && <Notice tone="success">{done}</Notice>}
        {!busy && error && user && !user.emailVerified && <Button variant="outline" className="w-full" onClick={() => { resend(); }}>{resent ? 'New link sent' : 'Send a new link'}</Button>}
        {!busy && <Button variant="lime" className={bigButton} onClick={() => onNavigate(done || user ? 'community' : 'auth:login')}>{done || user ? 'Go to my home' : 'Log in'}</Button>}
      </div>
    );
  } else if (done) {
    content = (
      <div className="flex flex-col gap-5">
        <h1 className={h1}>{mode === 'reset' ? 'Password changed' : 'Check your email'}</h1>
        <Notice tone="success">{done}</Notice>
        {devLink && <Notice>Test mode, no email is sent: <a className="underline" href={devLink}>open the reset link</a></Notice>}
        <Button variant={mode === 'reset' ? 'lime' : 'outline'} className={bigButton} onClick={() => onNavigate('auth:login')}>{mode === 'reset' ? 'Log in' : 'Back to log in'}</Button>
      </div>
    );
  } else {
    content = (
      <form onSubmit={submit} noValidate className="flex flex-col gap-5">
        <h1 className={h1}>{{ login: 'Welcome back', forgot: 'Reset your password', reset: 'Choose a new password' }[mode]}</h1>
        {mode === 'forgot' && <p className="-mt-2 text-[16px] text-slate-500">Type your email and we’ll send you a link.</p>}
        {mode !== 'reset' && emailField}
        {mode !== 'forgot' && passwordField}
        {mode === 'login' && <button type="button" onClick={() => onNavigate('auth:forgot')} className="self-start -my-1 min-h-11 text-[15px] font-medium underline underline-offset-4">Forgot your password?</button>}
        {errorNotice}
        <Button type="submit" variant="lime" busy={busy} className={bigButton}>{{ login: 'Log in', forgot: 'Send reset link', reset: 'Save new password' }[mode]}</Button>
        <p className="text-center text-[15px] text-slate-500">
          {mode === 'login' ? 'New here? ' : 'Remembered it? '}
          <button type="button" onClick={() => onNavigate(mode === 'login' ? 'auth:signup' : 'auth:login')} className="min-h-11 font-semibold text-ink underline underline-offset-4">{mode === 'login' ? 'Create an account' : 'Log in'}</button>
        </p>
      </form>
    );
  }

  return (
    <div className="min-h-dvh md:h-dvh flex flex-col md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] bg-white">
      <div className={`relative shrink-0 md:h-full ${mode === 'signup' ? 'h-[178px]' : 'h-[min(300px,34dvh)]'}`}>
        <img src={photo.src} srcSet={`${photo.small} 860w, ${photo.src} 1600w`} sizes="(min-width: 768px) 45vw, 100vw" alt="" style={{ objectPosition: photo.position }} className="absolute inset-0 w-full h-full object-cover" />
        <button type="button" onClick={() => onNavigate('landing')} aria-label="Agro Inspo front page" className="absolute left-4 top-4 md:left-7 md:top-7 h-12 pl-3 pr-4 rounded-xl bg-ink text-white flex items-center gap-2.5">
          <BrandMark className="w-7 h-7 text-lime" />
          <span className="font-display text-[18px] tracking-[-0.02em]">Agro Inspo</span>
        </button>
        <p className="hidden md:block absolute inset-x-7 bottom-7 px-6 py-5 rounded-[20px] bg-lime text-[20px] lg:text-[22px] leading-tight font-semibold tracking-[-0.02em]">{line}</p>
      </div>
      <main className="relative flex-1 min-w-0 -mt-6 md:mt-0 rounded-t-[26px] md:rounded-none bg-white px-5 pt-6 pb-8 md:px-8 md:py-10 md:h-full md:overflow-y-auto flex flex-col">
        <div className={`w-full mx-auto md:my-auto ${mode === 'signup' ? 'max-w-[560px]' : 'max-w-[420px]'}`}>{content}</div>
      </main>
    </div>
  );
};
