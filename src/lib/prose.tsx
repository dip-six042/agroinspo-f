// Turns the simple marks used in the article editor into page elements. Nothing is ever inserted as raw HTML.
//   ## Heading   ### Small heading   - list   1. list   **bold**   [text](https://…)   ![what it shows](picture)
//   | Huddled together | Too cold |   two parts: a grid of boxes.  Three or more: a table, and the first row is its heading
//   > A tip   >! A warning   [ ] Something to tick   = 35°C | a big number   ~ Lagos | 5400 | ₦5,400 (a bar)   [[layer-costs]] the cost calculator
//   Pictures can also be one of the site's own: ![A hen](photo:hens)
import React, { useState } from 'react';
import { m } from '../motion';
import { Photo } from '../ui';
import { LayerCosts } from './LayerCosts';
import { ALT, PhotoName } from './photos';
import { Link } from './router';

const okLink = (u: string) => /^(https?:\/\/|mailto:|tel:|\/(?!\/))/.test(u);
const okImage = (u: string) => /^(https:\/\/|\/api\/images\/)/.test(u);

function inline(text: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={i}>{part.slice(2, -2)}</strong>;
    const m = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (m && okLink(m[2])) return m[2].startsWith('/') ? <Link key={i} href={m[2]}>{m[1]}</Link> : <a key={i} href={m[2]} target="_blank" rel="noopener noreferrer">{m[1]}</a>;
    return part;
  });
}

const Ticks: React.FC<{ items: string[] }> = ({ items }) => {
  const [on, set] = useState<number[]>([]);
  return (
    <div className="ticks">{items.map((t, i) => (
      <label key={i} className={on.includes(i) ? 'on' : ''}><input type="checkbox" checked={on.includes(i)} onChange={() => set(on.includes(i) ? on.filter((x) => x !== i) : [...on, i])} /><span>{inline(t)}</span></label>
    ))}</div>
  );
};
const Bars: React.FC<{ rows: string[][] }> = ({ rows }) => {
  const most = Math.max(1, ...rows.map((r) => Number(r[1]) || 0));
  return <dl className="bars">{rows.map(([name, n, label], i) => (
    <div key={i}><dt>{name}</dt><dd>{label ?? n}</dd><m.i aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 0.8, delay: i * 0.12, ease: [0.45, 0, 0.15, 1] }} style={{ width: `${(100 * (Number(n) || 0)) / most}%` }} /></div>
  ))}</dl>;
};
const cells = (l: string) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());

type Kind = 'p' | 'ul' | 'ol' | 'box' | 'tick' | 'tip' | 'big' | 'bar';
const kindOf = (l: string): Kind => (/^\[ ?\] /.test(l) ? 'tick' : /^> ?|^>! /.test(l) ? 'tip' : /^= .+\|/.test(l) ? 'big' : /^~ .+\|/.test(l) ? 'bar' : /^[-*] /.test(l) ? 'ul' : /^\d+[.)] /.test(l) ? 'ol' : /^\|.+\|.+\|$/.test(l) ? 'box' : 'p');

export const Prose: React.FC<{ text: string }> = ({ text }) => {
  const out: React.ReactNode[] = [];
  let group: string[] = [];
  let kind: Kind = 'p';
  const flush = () => {
    if (!group.length) return;
    const k = out.length;
    if (kind === 'p') out.push(<p key={k}>{group.flatMap((l, i) => (i ? [<br key={`b${i}`} />, ...inline(l)] : inline(l)))}</p>);
    if (kind === 'ul') out.push(<ul key={k}>{group.map((l, i) => <li key={i}>{inline(l.slice(2))}</li>)}</ul>);
    if (kind === 'ol') out.push(<ol key={k}>{group.map((l, i) => <li key={i}>{inline(l.replace(/^\d+[.)] /, ''))}</li>)}</ol>);
    if (kind === 'box') {
      const rows = group.map(cells);
      if (rows[0].length > 2) out.push(
        <div key={k} className="table"><table>
          <thead><tr>{rows[0].map((c, i) => <th key={i} scope="col">{inline(c)}</th>)}</tr></thead>
          <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j} data-head={rows[0][j]}>{inline(c)}</td> : <th key={j} scope="row">{inline(c)}</th>))}</tr>)}</tbody></table></div>);
      // Short answers sit in big boxes. Longer ones read better as a list.
      else out.push(<dl key={k} className={rows.some((r) => r[1].length > 30) ? 'pairs' : 'boxes'}>{rows.map(([a, b], i) => <div key={i} className={/^just right/i.test(b) ? 'good' : ''}><dt>{inline(a)}</dt><dd>{inline(b)}</dd></div>)}</dl>);
    }
    if (kind === 'tick') out.push(<Ticks key={k} items={group.map((l) => l.replace(/^\[ ?\] /, ''))} />);
    if (kind === 'tip') out.push(<aside key={k} className={`tip ${group[0].startsWith('>!') ? 'warn' : ''}`}><p>{inline(group.map((l) => l.replace(/^>!? ?/, '')).join(' '))}</p></aside>);
    if (kind === 'big') out.push(<dl key={k} className="bigs">{group.map((l, i) => { const [n, what] = cells(l.slice(2)); return <div key={i}><dt>{what}</dt><dd>{n}</dd></div>; })}</dl>);
    if (kind === 'bar') out.push(<Bars key={k} rows={group.map((l) => cells(l.slice(2)))} />);
    group = [];
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const pic = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line);
    const head = /^(#{2,3}) (.+)$/.exec(line);
    const tool = line === '[[layer-costs]]';
    if (!line || pic || head || tool) {
      flush();
      const own = pic?.[2].startsWith('photo:') ? pic[2].slice(6) : '';
      if (own in ALT) out.push(<Photo key={out.length} n={own as PhotoName} alt={pic![1]} sizes="(max-width: 800px) 100vw, 800px" />);
      if (tool) out.push(<LayerCosts key={out.length} />);
      if (pic && okImage(pic[2])) out.push(<img key={out.length} src={pic[2]} alt={pic[1]} loading="lazy" />);
      if (head) out.push(head[1].length === 2 ? <h2 key={out.length}>{head[2]}</h2> : <h3 key={out.length}>{head[2]}</h3>);
      continue;
    }
    if (kindOf(line) !== kind) flush();
    kind = kindOf(line);
    group.push(line);
  }
  flush();
  return <div className="prose">{out}</div>;
};
