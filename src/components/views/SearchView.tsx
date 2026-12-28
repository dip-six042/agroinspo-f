import React, { useEffect, useState } from 'react';
import { Search } from 'lucide-react';
import { api, Book, BusinessProfile, EventItem, formatEventDate, Job, Post, SpecialistSummary } from '../../lib/api';
import { placeLabel } from '../../data/places';
import { Button, Notice, WRAP } from '../ui';

interface Row { key: string; title: string; text: string; view: string }
interface Group { title: string; all: string; rows: Row[] }

/** One search across experts, jobs, talks, suppliers, books and posts. */
export const SearchView: React.FC<{ query?: string; onNavigate: (v: string) => void }> = ({ query = '', onNavigate }) => {
  const [text, setText] = useState(query);
  const [groups, setGroups] = useState<Group[] | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    if (!query) return;
    let live = true;
    const q = encodeURIComponent(query);
    let failed = 0;
    const find = <T,>(path: string, title: string, all: string, pick: (r: any) => T[], row: (x: T) => Row): Promise<Group> =>
      api.get<any>(path).then((r) => ({ title, all, rows: pick(r).slice(0, 5).map(row) })).catch(() => (failed++, { title, all, rows: [] }));
    Promise.all([
      find<SpecialistSummary>(`/specialists?q=${q}`, 'Experts', 'specialists', (r) => r.specialists, (s) => ({ key: s.id, title: s.name, text: [s.headline || s.title, placeLabel(s.location, s.country)].filter(Boolean).join(' · '), view: `specialists:${s.id}` })),
      find<Job>(`/jobs?limit=5&q=${q}`, 'Jobs', 'jobs', (r) => r.jobs, (j) => ({ key: j.id, title: j.title, text: `${j.employer.name} · ${j.location}`, view: `jobs:view:${j.id}` })),
      find<EventItem>(`/events?q=${q}`, 'Live talks', 'events', (r) => r.events, (e) => ({ key: e.id, title: e.title, text: formatEventDate(e.startsAt), view: `events:${e.id}` })),
      find<BusinessProfile>(`/businesses?q=${q}`, 'Suppliers', 'suppliers', (r) => r.businesses, (b) => ({ key: b.id, title: b.name, text: b.serviceArea || b.region, view: `suppliers:${b.id}` })),
      find<Book>(`/books?q=${q}`, 'Books', 'books', (r) => r.books, (b) => ({ key: b.id, title: b.title, text: `By ${b.author.name}`, view: 'books' })),
      find<Post>(`/posts?limit=5&q=${q}`, 'Posts', `community:find:${q}`, (r) => r.posts, (p) => ({ key: p.id, title: p.author.name, text: p.body.slice(0, 140), view: `community:find:${q}` }))
    ]).then((g) => {
      if (!live) return;
      setOffline(failed === g.length);
      setGroups(g.filter((x) => x.rows.length));
    });
    return () => {
      live = false;
    };
  }, [query]);

  return (
    <div className={`${WRAP} py-6 sm:py-8`}>
      <div className="max-w-[760px]">
        <h1 className="font-display text-[27px] md:text-[36px] leading-[1.15] tracking-[-0.03em] break-words">{query ? `Results for “${query}”` : 'Search'}</h1>
        <form role="search" className="mt-5 flex gap-2 md:hidden" onSubmit={(e) => (e.preventDefault(), text.trim() && onNavigate(`search:${encodeURIComponent(text.trim())}`))}>
          <label className="flex-1 min-w-0 h-[52px] px-4 rounded-xl bg-mist flex items-center gap-2.5 focus-within:outline-3 focus-within:outline-[#7fa51a]">
            <Search className="w-5 h-5 shrink-0 text-slate-500" aria-hidden="true" />
            <input type="search" autoFocus={!query} value={text} onChange={(e) => setText(e.target.value)} aria-label="Search for" placeholder="Experts, jobs, topics" className="flex-1 min-w-0 bg-transparent text-[16px] outline-none placeholder:text-slate-500" />
          </label>
          <Button type="submit" variant="lime" className="!h-[52px]">Search</Button>
        </form>
        {query && !groups && <p className="mt-8 text-[16px] text-slate-500">Searching…</p>}
        {offline && <Notice tone="error" className="mt-6">We can’t reach Agro Inspo right now. Check your connection and try again.</Notice>}
        {groups && !groups.length && !offline && (
          <div className="mt-6 rounded-3xl bg-mist p-6">
            <p className="text-[18px] font-semibold">Nothing found</p>
            <p className="mt-1 text-[16px] text-slate-500">Try one word, such as “maize”, “poultry” or a state.</p>
          </div>
        )}
        {groups?.map((g) => (
          <section key={g.title} className="mt-8">
            <div className="flex items-center justify-between">
              <h2 className="text-[20px] font-semibold">{g.title}</h2>
              <button onClick={() => onNavigate(g.all)} className="min-h-11 text-[15px] font-medium underline underline-offset-4">See all</button>
            </div>
            <ul className="border-b border-stone-200">
              {g.rows.map((r) => (
                <li key={r.key}>
                  <button onClick={() => onNavigate(r.view)} className="w-full py-3.5 border-t border-stone-200 text-left hover:bg-stone-50">
                    <span className="block text-[17px] font-semibold">{r.title}</span>
                    <span className="block mt-0.5 text-[15px] text-slate-500 break-words">{r.text}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
};
