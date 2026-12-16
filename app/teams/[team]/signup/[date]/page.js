import { notFound } from 'next/navigation';
import Link from 'next/link';
import SignupForm from './SignupForm';
import { getTeam } from '@/lib/teams';
import { getTeamCalendar } from '@/lib/google';
import { fmtDate, isValidDate } from '@/lib/date';

export const metadata = { title: '家長報名', robots: { index: false } };

export default async function SignupPage({ params }) {
  const team = getTeam(params.team);
  if (!team || team.slug === 'parents' || !isValidDate(params.date)) notFound();
  const { events } = await getTeamCalendar(team.slug);
  const ev = events.find((e) => e.date === params.date);
  return (
    <div className="container section" style={{ maxWidth: 640 }}>
      <p className="small"><Link href={`/teams/${team.slug}`}>← {team.name}</Link></p>
      <h1>{team.emoji} {team.name} 團集會報名</h1>
      <div className="card" style={{ marginBottom: 20 }}>
        <strong>📅 {fmtDate(params.date, { year: true })}{ev ? `　${ev.title}` : ''}</strong>
        {ev && <div className="small muted">📍 {ev.place}{ev.leads?.[team.slug] ? `・月召 ${ev.leads[team.slug]}` : ''}</div>}
      </div>
      <SignupForm team={team.slug} squads={team.squads} date={params.date} />
      <p className="small muted" style={{ marginTop: 20 }}>
        報名資料只提供給本分團月召與帶隊志工使用，不會公開於網站上。
      </p>
    </div>
  );
}
