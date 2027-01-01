// What each page needs before it can be shown, so it can be fetched before the old page leaves.
import { ComponentType } from 'react';
import { preload } from './api';
import { session } from './auth';

type AdminPage = ComponentType<{ path: string[] }>;
/** The admin is its own download. Once it's here, it opens without a pause. */
export const admin: { Page: AdminPage | null } = { Page: null };
export const loadAdmin = () => import('../admin/Admin').then((m) => { admin.Page = m.default; return m; });

const ADMIN: Record<string, string[]> = {
  '': ['/admin/institute', '/admin/payments'], webinars: ['/admin/webinars'], articles: ['/admin/articles'], books: ['/admin/shop'], people: ['/admin/people', '/admin/experts'],
  forum: ['/admin/reports', '/admin/appeals'], payments: ['/admin/payments', '/admin/money', '/admin/support?status=open', '/admin/support?status=waiting_on_user'], messages: ['/admin/contact']
};
const MINE: Record<string, string[]> = { '': ['/me/webinars', '/me/library'], classes: ['/me/webinars'], books: ['/me/library'], questions: ['/me/questions'], payments: ['/me/payments', '/me/support'], expert: ['/me/expert'] };

/** `mine` marks pages that need an account. */
function needs(to: string): { data: string[]; mine?: boolean } {
  const [path, search = ''] = to.split('?');
  const [a = '', b = '', c = ''] = path.split('/').filter(Boolean);
  switch (a) {
    case '': return { data: ['/home'] };
    case 'webinars': return { data: !b ? ['/webinars'] : c === 'ticket' ? [`/webinars/${b}`, '/articles'] : [`/webinars/${b}`], mine: !!c };
    case 'learn': return { data: [b ? `/articles/${b}` : '/articles'] };
    case 'books': return { data: [b ? `/books/${b}` : '/books'] };
    case 'forum': {
      if (b) return b === 'ask' ? { data: [], mine: true } : { data: [`/forum/${b}`, `/posts/${b}/comments`] };
      const from = new URLSearchParams(search);
      const q = new URLSearchParams(['section', 'q'].flatMap((k) => (from.get(k) ? [[k, from.get(k)!]] : []))).toString();
      return { data: [q ? `/forum?${q}` : '/forum'] };
    }
    case 'about': return { data: ['/people'] };
    case 'people': return { data: b ? [`/people/${b}`] : [] };
    case 'payment': return { data: [], mine: true };
    case 'account': return { data: [...(MINE[b] || []), ...(!b && session.user?.role === 'specialist' ? ['/me/expert'] : [])], mine: true };
    case 'admin': {
      if (session.user?.role !== 'admin') return { data: [], mine: true };
      if (b === 'members') { const q = new URLSearchParams(search).get('q'); return { data: [`/admin/members${q ? `?q=${encodeURIComponent(q)}` : ''}`], mine: true }; }
      if (b === 'webinars' && c) return { data: [...(c === 'new' ? [] : [`/webinars/${c}`]), '/admin/people'], mine: true };
      if (b === 'articles' && c) return { data: ['/admin/articles', '/articles'], mine: true };
      return { data: ADMIN[b] || [], mine: true };
    }
  }
  return { data: [] };
}

export async function prepare(to: string): Promise<string | void> {
  const { data, mine } = needs(to);
  if (mine && session.user === undefined) await session.ready;
  if (mine && !session.user) return `/login?next=${encodeURIComponent(to)}`;
  // Asked again: an admin's list depends on who is signed in, which may only be known now.
  await Promise.all([...(mine ? needs(to).data : data).map(preload), to.startsWith('/admin') ? loadAdmin() : null]);
}
