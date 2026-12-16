'use client';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import TeamChip from '@/components/TeamChip';
import { TEAMS } from '@/lib/teams';

const PAGE = 60;
const KINDS = ['教案', '活動流程', '紀錄', '其他'];

export default function ResourceList({ items }) {
  const initialTeam = useSearchParams().get('team');
  const years = useMemo(() => [...new Set(items.map((i) => i.year).filter(Boolean))].sort((a, b) => b - a), [items]);
  const groups = useMemo(() => {
    const count = {};
    items.forEach((i) => (count[i.group] = (count[i.group] || 0) + 1));
    return Object.keys(count).sort((a, b) => (a === '宜一團' ? -1 : b === '宜一團' ? 1 : count[b] - count[a]));
  }, [items]);
  const themes = useMemo(() => Object.fromEntries(items.filter((i) => i.theme).map((i) => [i.year, i.theme])), [items]);

  const [group, setGroup] = useState(groups.includes('宜一團') ? '宜一團' : 'all');
  const [year, setYear] = useState('all');
  const [team, setTeam] = useState(TEAMS.some((t) => t.slug === initialTeam) ? initialTeam : 'all');
  const [kind, setKind] = useState('all');
  const [q, setQ] = useState('');
  const [shown, setShown] = useState(PAGE);

  const reset = (fn) => (v) => { fn(v); setShown(PAGE); };
  const terms = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const sorted = useMemo(
    () => [...items].sort((a, b) => (b.year || 0) - (a.year || 0) || (b.ym || '').localeCompare(a.ym || '') || a.title.localeCompare(b.title, 'zh-Hant')),
    [items],
  );
  const list = sorted.filter(
    (i) =>
      (group === 'all' || i.group === group) &&
      (year === 'all' || i.year === Number(year)) &&
      (team === 'all' || i.team === team) &&
      (kind === 'all' || i.kind === kind) &&
      terms.every((t) => `${i.title} ${i.group} ${i.theme} ${i.path || ''}`.toLowerCase().includes(t)),
  );

  // 依學年度分段顯示
  const sections = [];
  list.slice(0, shown).forEach((i) => {
    const y = i.year || 0;
    if (!sections.length || sections.at(-1).year !== y) sections.push({ year: y, rows: [] });
    sections.at(-1).rows.push(i);
  });

  return (
    <div>
      <div className="filters">
        <div className="field">
          <label htmlFor="f-q" className="small">關鍵字</label>
          <input id="f-q" type="search" placeholder="例如：淨灘、植物、夜觀" value={q} onChange={(e) => reset(setQ)(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="f-group" className="small">團</label>
          <select id="f-group" value={group} onChange={(e) => reset(setGroup)(e.target.value)}>
            <option value="all">北區全部（{items.length}）</option>
            {groups.map((g) => (
              <option key={g} value={g}>{g}（{items.filter((i) => i.group === g).length}）</option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-year" className="small">學年度</label>
          <select id="f-year" value={year} onChange={(e) => reset(setYear)(e.target.value)}>
            <option value="all">全部</option>
            {years.map((y) => <option key={y} value={y}>{y} 學年度</option>)}
          </select>
        </div>
        <div className="field">
          <label htmlFor="f-kind" className="small">類型</label>
          <select id="f-kind" value={kind} onChange={(e) => reset(setKind)(e.target.value)}>
            <option value="all">全部</option>
            {KINDS.map((k) => <option key={k}>{k}</option>)}
          </select>
        </div>
      </div>
      <div className="pills" role="group" aria-label="分團">
        <button aria-pressed={team === 'all'} onClick={() => reset(setTeam)('all')}>所有分團</button>
        {TEAMS.map((t) => (
          <button key={t.slug} aria-pressed={team === t.slug} onClick={() => reset(setTeam)(t.slug)}>{t.emoji} {t.short}</button>
        ))}
      </div>

      <p className="small muted" aria-live="polite">共 {list.length} 份</p>
      {list.length === 0 && <p className="muted">沒有符合條件的檔案，試試放寬篩選條件。</p>}
      {sections.map((s) => (
        <section key={s.year}>
          <div className="month-label">
            {s.year ? `${s.year} 學年度` : '未標學年度'}
            {themes[s.year] && <span className="muted small" style={{ fontWeight: 400 }}>{themes[s.year]}</span>}
          </div>
          <ul className="res-list">
            {s.rows.map((i) => (
              <li key={i.id}>
                <a href={i.url} target="_blank" rel="noreferrer" className="res-title">{i.title}</a>
                <div className="res-meta">
                  {i.team && <TeamChip slug={i.team} />}
                  <span className="chip">{i.kind}</span>
                  <span>{i.group}</span>
                  {i.ym && <span>{i.ym.replace('-', '/')}</span>}
                  {i.source === 'north' && <span className="chip">自動同步</span>}
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}
      {shown < list.length && (
        <p style={{ textAlign: 'center' }}>
          <button className="btn" onClick={() => setShown(shown + PAGE)}>顯示更多（還有 {list.length - shown} 份）</button>
        </p>
      )}
    </div>
  );
}
