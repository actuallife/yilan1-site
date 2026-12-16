'use client';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import TeamChip from '@/components/TeamChip';
import { TEAMS } from '@/lib/teams';

function highlight(text, terms) {
  if (!terms.length || !text) return text;
  const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'gi');
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part));
}

function snippet(text, terms) {
  if (!text) return '';
  const lower = text.toLowerCase();
  const pos = Math.min(...terms.map((t) => lower.indexOf(t.toLowerCase())).filter((p) => p >= 0), Infinity);
  if (pos === Infinity || pos < 40) return text.slice(0, 120);
  return '…' + text.slice(pos - 30, pos + 90);
}

export default function SearchClient() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [team, setTeam] = useState('all');
  const [index, setIndex] = useState(null);

  useEffect(() => {
    fetch('/api/search').then((r) => r.json()).then(setIndex).catch(() => setIndex([]));
  }, []);

  useEffect(() => {
    const u = new URL(window.location.href);
    q ? u.searchParams.set('q', q) : u.searchParams.delete('q');
    window.history.replaceState(null, '', u);
  }, [q]);

  const terms = q.trim().split(/\s+/).filter(Boolean);
  const results = useMemo(() => {
    if (!index) return [];
    return index
      .filter((d) => team === 'all' || d.team === team || d.team === 'all')
      .map((d) => {
        const hay = `${d.title} ${d.text}`.toLowerCase();
        if (!terms.every((t) => hay.includes(t.toLowerCase()))) return null;
        const score = terms.reduce((s, t) => s + (d.title.toLowerCase().includes(t.toLowerCase()) ? 3 : 1), 0);
        return { ...d, score };
      })
      .filter(Boolean)
      .sort((a, b) => b.score - a.score || (b.date || '').localeCompare(a.date || ''));
  }, [index, team, q]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <input
        className="search-box"
        type="search"
        placeholder="搜尋公告、活動、地點、分團…（例如：淨灘、蜂團、月召）"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoFocus
        aria-label="搜尋關鍵字"
      />
      <div className="pills" style={{ marginTop: 12 }} role="group" aria-label="分團篩選">
        <button aria-pressed={team === 'all'} onClick={() => setTeam('all')}>全部</button>
        {TEAMS.map((t) => (
          <button key={t.slug} aria-pressed={team === t.slug} onClick={() => setTeam(t.slug)}>{t.emoji} {t.short}</button>
        ))}
      </div>
      {!index ? (
        <p className="muted">載入中…</p>
      ) : !terms.length ? (
        <p className="muted">輸入關鍵字開始搜尋，可用空格分隔多個關鍵字。</p>
      ) : (
        <>
          <p className="small muted" aria-live="polite">找到 {results.length} 筆結果</p>
          <ul className="post-list">
            {results.map((r, i) => (
              <li key={i}>
                <Link href={r.url} className="post-item">
                  <div className="meta">
                    <TeamChip slug={r.team} />
                    <span className="chip">{r.kind}</span>
                  </div>
                  <h3>{highlight(r.title, terms)}</h3>
                  <p>{highlight(snippet(r.text, terms), terms)}</p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
