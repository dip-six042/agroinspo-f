// Turns the simple marks used in the article editor into page elements. Nothing is ever inserted as raw HTML.
//   ## Heading   ### Small heading   - list   1. list   **bold**   [text](https://…)   ![what it shows](picture)
//   | Huddled together | Too cold |   (rows like this become a grid of boxes)
import React from 'react';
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

type Kind = 'p' | 'ul' | 'ol' | 'box';
const kindOf = (l: string): Kind => (/^[-*] /.test(l) ? 'ul' : /^\d+[.)] /.test(l) ? 'ol' : /^\|.+\|.+\|$/.test(l) ? 'box' : 'p');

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
    if (kind === 'box') out.push(<dl key={k} className="boxes">{group.map((l, i) => { const [a, b] = l.slice(1, -1).split('|'); return <div key={i}><dt>{inline(a.trim())}</dt><dd>{inline(b.trim())}</dd></div>; })}</dl>);
    group = [];
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const pic = /^!\[([^\]]*)\]\(([^)\s]+)\)$/.exec(line);
    const head = /^(#{2,3}) (.+)$/.exec(line);
    if (!line || pic || head) {
      flush();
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
