import { notFound } from 'next/navigation';
import Link from 'next/link';
import ReportClient from './ReportClient';
import { getTeam } from '@/lib/teams';
import { todayTW } from '@/lib/date';

export const dynamic = 'force-dynamic';
export const metadata = { title: '月報表', robots: { index: false } };

export default function ReportPage({ params }) {
  const team = getTeam(params.team);
  if (!team || team.slug === 'parents') notFound();
  return (
    <div className="container section">
      <p className="small no-print"><Link href={`/teams/${team.slug}`}>← {team.name}</Link>　·　<Link href={`/teams/${team.slug}/attendance`}>點名</Link></p>
      <h1>{team.emoji} {team.name} 出席月報表</h1>
      <ReportClient team={team.slug} teamName={team.name} today={todayTW()} />
    </div>
  );
}
