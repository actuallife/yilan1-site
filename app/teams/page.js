import TeamCard from '@/components/TeamCard';
import { TEAMS } from '@/lib/teams';

export const metadata = { title: '分團' };

export default function TeamsPage() {
  return (
    <div className="container section">
      <h1>分團</h1>
      <p className="muted">宜一團依孩子年齡分為四個分團，家長則一起組成育成會。</p>
      <div className="grid grid-5">
        {TEAMS.map((t) => (
          <TeamCard key={t.slug} team={t} />
        ))}
      </div>
    </div>
  );
}
