'use client';
import { useMemo, useState } from 'react';
import TeamChip from '@/components/TeamChip';
import { KID_TEAMS } from '@/lib/teams';

export default function ResourceList({ items }) {
  const years = useMemo(() => [...new Set(items.filter((i) => !i.external).map((i) => i.year))].sort((a, b) => b - a), [items]);
  const [scope, setScope] = useState('all');
  const [team, setTeam] = useState('all');
  const list = items.filter((i) => {
    if (scope === 'external' && !i.external) return false;
    if (typeof scope === 'number' && (i.external || i.year !== scope)) return false;
    if (team !== 'all' && i.team !== team) return false;
    return true;
  });
  return (
    <div>
      <div className="pills" role="group" aria-label="範圍">
        <button aria-pressed={scope === 'all'} onClick={() => setScope('all')}>全部</button>
        {years.map((y) => (
          <button key={y} aria-pressed={scope === y} onClick={() => setScope(y)}>{y} 學年度</button>
        ))}
        <button aria-pressed={scope === 'external'} onClick={() => setScope('external')}>北區他團</button>
      </div>
      <div className="pills" role="group" aria-label="分團">
        <button aria-pressed={team === 'all'} onClick={() => setTeam('all')}>所有分團</button>
        {KID_TEAMS.map((t) => (
          <button key={t.slug} aria-pressed={team === t.slug} onClick={() => setTeam(t.slug)}>{t.emoji} {t.short}</button>
        ))}
      </div>
      {list.length === 0 ? (
        <p className="muted">沒有符合條件的檔案。</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr><th>主題</th><th>類型</th><th>分團</th><th>學年／次數</th><th>地點</th><th>來源</th><th>上傳日期</th></tr>
            </thead>
            <tbody>
              {list.map((i) => (
                <tr key={i.id}>
                  <td><a href={i.url} target="_blank" rel="noreferrer">{i.topic}</a></td>
                  <td>{i.kind}</td>
                  <td><TeamChip slug={i.team} /></td>
                  <td>{i.year}・第 {i.no ?? '?'} 次</td>
                  <td>{i.place}</td>
                  <td>{i.group}　<span className="chip">自動同步</span></td>
                  <td>{i.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
