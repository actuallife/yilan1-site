import { getTeam } from '@/lib/teams';

export default function TeamChip({ slug }) {
  if (slug === 'all') return <span className="chip">🏕️ 全團</span>;
  const t = getTeam(slug);
  if (!t) return null;
  return (
    <span className="chip team" style={{ '--c': t.color, '--tc': t.textColor || t.color }}>
      {t.emoji} {t.short}
    </span>
  );
}
