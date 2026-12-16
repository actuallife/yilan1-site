import { notFound } from 'next/navigation';
import Link from 'next/link';
import NotionBlocks from '@/components/NotionBlocks';
import TeamChip from '@/components/TeamChip';
import { getPost } from '@/lib/notion';
import { getTeam } from '@/lib/teams';
import { fmtDate } from '@/lib/date';

export const revalidate = 300;

export async function generateMetadata({ params }) {
  const p = await getPost(params.id);
  return p ? { title: p.title, description: p.excerpt } : {};
}

export default async function PostPage({ params }) {
  const post = await getPost(params.id);
  if (!post) notFound();
  const team = getTeam(post.team);
  return (
    <article className="container section prose" style={{ maxWidth: 760 }}>
      <p className="small">
        {team ? <Link href={`/teams/${team.slug}`}>← {team.name}</Link> : <Link href="/">← 首頁</Link>}
      </p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
        <TeamChip slug={post.team} />
        <span className="chip">{post.type}</span>
        <time className="small muted" dateTime={post.date}>{fmtDate(post.date, { year: true })}</time>
        {post.sample && <span className="chip sample">範例</span>}
      </div>
      <h1>{post.title}</h1>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {post.cover && <img src={post.cover} alt="" />}
      <NotionBlocks blocks={post.blocks} />
      {post.tags?.length > 0 && (
        <p style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {post.tags.map((t) => <span key={t} className="chip">#{t}</span>)}
        </p>
      )}
    </article>
  );
}
