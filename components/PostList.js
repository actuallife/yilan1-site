import Link from 'next/link';
import TeamChip from './TeamChip';
import { fmtDate } from '@/lib/date';

export default function PostList({ posts, empty = '目前還沒有文章。' }) {
  if (!posts.length) return <p className="muted">{empty}</p>;
  return (
    <ul className="post-list">
      {posts.map((p) => (
        <li key={p.id}>
          <Link href={`/posts/${p.id}`} className="post-item">
            <div className="meta">
              <TeamChip slug={p.team} />
              <span className="chip">{p.type}</span>
              <time dateTime={p.date}>{fmtDate(p.date, { year: true })}</time>
              {p.sample && <span className="chip sample">範例</span>}
            </div>
            <h3>{p.title}</h3>
            {p.excerpt && <p>{p.excerpt}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
