import { notFound } from 'next/navigation';
import Link from 'next/link';
import AttendanceClient from './AttendanceClient';
import { getTeam } from '@/lib/teams';
import { getTeamCalendar } from '@/lib/google';
import { todayTW } from '@/lib/date';

export const dynamic = 'force-dynamic';
export const metadata = { title: '月召點名', robots: { index: false } };

export default async function AttendancePage({ params, searchParams }) {
  const team = getTeam(params.team);
  if (!team || team.slug === 'parents') notFound();
  const { events } = await getTeamCalendar(team.slug);
  const meetings = events.filter((e) => !e.special && !e.dateTBD).map((e) => ({ date: e.date, title: e.title }));
  const today = todayTW();
  // 預設：今天或最近一次已到的集會，否則下一次
  const past = meetings.filter((m) => m.date <= today);
  const initial = searchParams.date || past.at(-1)?.date || meetings[0]?.date || today;
  return (
    <div className="container section" style={{ maxWidth: 720 }}>
      <p className="small"><Link href={`/teams/${team.slug}`}>← {team.name}</Link>　·　<Link href={`/teams/${team.slug}/attendance/report`}>月報表</Link></p>
      <h1>{team.emoji} {team.name} 點名</h1>
      <AttendanceClient team={team.slug} squads={team.squads} meetings={meetings} initialDate={initial} />
    </div>
  );
}
