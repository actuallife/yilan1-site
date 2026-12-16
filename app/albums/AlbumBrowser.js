'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import AlbumCard from '@/components/AlbumCard';
import { TEAMS } from '@/lib/teams';
import { monthLabel } from '@/lib/date';

const FILTERS = [{ slug: '', label: '全部' }, ...TEAMS.map((t) => ({ slug: t.slug, label: `${t.emoji} ${t.short}` })), { slug: 'all', label: '🏕️ 全團・聯團' }];

export default function AlbumBrowser({ groups }) {
  const params = useSearchParams();
  const router = useRouter();
  const team = FILTERS.some((f) => f.slug === params.get('team')) ? params.get('team') : '';
  const pick = (slug) => router.replace(slug ? `/albums?team=${slug}` : '/albums', { scroll: false });
  const shown = groups
    .map((g) => ({ ...g, albums: team ? g.albums.filter((a) => a.team === team) : g.albums }))
    .filter((g) => g.albums.length);
  return (
    <>
      <div className="pills" role="group" aria-label="依分團篩選">
        {FILTERS.map((f) => (
          <button key={f.slug} aria-pressed={team === f.slug} onClick={() => pick(f.slug)}>{f.label}</button>
        ))}
      </div>
      {shown.map((g) => (
        <section key={g.month}>
          <div className="month-label">{g.month === '未分類' ? g.month : monthLabel(g.month)}{g.theme && `・${g.theme}`}</div>
          <div className="album-grid">
            {g.albums.map((a) => <AlbumCard key={a.id} album={a} showTeam={!team || team === 'all'} />)}
          </div>
        </section>
      ))}
      {!shown.length && <p className="muted">這個分團還沒有相簿。</p>}
    </>
  );
}
