import React from 'react';

export const Tag: React.FC<{ ok?: boolean; children: React.ReactNode }> = ({ ok, children }) => <span className={`tag ${ok ? '' : 'warn'}`}>{children}</span>;
export const Table: React.FC<{ heads: string[]; rows: { key: string; cells: React.ReactNode[] }[]; min?: number }> = ({ heads, rows, min = 660 }) => (
  <div className="table" tabIndex={0} role="region" aria-label="Table" style={{ '--min': `${min}px` } as React.CSSProperties}>
    <table><thead><tr>{heads.map((h, i) => <th key={i} scope="col">{h || <span style={{ position: 'absolute', left: -9999 }}>Actions</span>}</th>)}</tr></thead>
      <tbody>{rows.map((r) => <tr key={r.key}>{r.cells.map((c, i) => (i ? <td key={i}>{c}</td> : <th key={i} scope="row">{c}</th>))}</tr>)}</tbody></table>
  </div>
);
