import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { go } from './router';
import { working } from './working';
import { api, forgetPages, Me, Notice, Site, useData } from './api';

interface Auth {
  user: Me | null;
  /** True until the server has said who is signed in. */
  loading: boolean;
  /** Shown only while no email provider is set up on this computer. */
  devLink: string;
  notices: Notice[];
  unread: number;
  site?: Site;
  reloadSite: () => void;
  setUser: (u: Me | null) => void;
  login: (email: string, password: string) => Promise<Me>;
  signup: (name: string, email: string, password: string, expert: boolean) => Promise<Me>;
  logout: () => Promise<void>;
  resend: () => Promise<void>;
  readNotice: (id?: string) => void;
}
/** Who is signed in, for code outside React. Undefined until the server has said. */
export const session: { user?: Me | null; ready: Promise<void> } = {
  ready: api.get<{ user: Me | null }>('/auth/me').then((r) => { session.user ??= r.user; }, () => { session.user ??= null; })
};
const Ctx = createContext<Auth>(null!);
export const useAuth = () => useContext(Ctx);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setMe] = useState<Me | null>(session.user ?? null);
  const [loading, setLoading] = useState(session.user === undefined);
  const [devLink, setDevLink] = useState('');
  const [box, setBox] = useState<{ notifications: Notice[]; unread: number }>({ notifications: [], unread: 0 });
  const { data: site, reload: reloadSite } = useData<Site>('/site');

  const setUser = useCallback((u: Me | null) => {
    forgetPages(); // pages differ for each member
    session.user = u;
    setMe(u);
  }, []);
  useEffect(() => {
    session.ready.then(() => { setMe(session.user ?? null); setLoading(false); });
  }, []);

  useEffect(() => {
    if (!user) return setBox({ notifications: [], unread: 0 });
    const load = () => document.visibilityState === 'visible' && api.get<typeof box>('/notifications').then(setBox).catch(() => {});
    load();
    const t = window.setInterval(load, 60_000);
    return () => window.clearInterval(t);
  }, [user?.id]);

  const value: Auth = {
    user, loading, devLink, site, reloadSite, setUser, notices: box.notifications, unread: box.unread,
    async login(email, password) {
      const r = await api.post<{ user: Me }>('/auth/login', { email, password });
      setUser(r.user);
      return r.user;
    },
    async signup(name, email, password, expert) {
      const r = await api.post<{ user: Me; devVerifyLink?: string }>('/auth/signup', { name, email, password, role: expert ? 'specialist' : 'farmer', acceptTerms: true });
      setDevLink(r.devVerifyLink || '');
      setUser(r.user);
      return r.user;
    },
    async logout() {
      const done = working();
      await api.post('/auth/logout').catch(() => {});
      await go('/'); // leave the account page before it empties
      done();
      setDevLink('');
      setUser(null);
    },
    async resend() {
      const r = await api.post<{ devVerifyLink?: string }>('/auth/resend-verification');
      setDevLink(r.devVerifyLink || '');
    },
    readNotice(id) {
      setBox((b) => ({ notifications: b.notifications.map((n) => (!id || n.id === id ? { ...n, read: true } : n)), unread: id ? Math.max(0, b.unread - 1) : 0 }));
      api.post(id ? `/notifications/${id}/read` : '/notifications/read-all').catch(() => {});
    }
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};
