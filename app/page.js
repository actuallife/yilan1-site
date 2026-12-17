import Link from 'next/link';
import { SIGNUP_URL } from '@/lib/content';
import MountainSea from '@/components/MountainSea';
import TeamCard from '@/components/TeamCard';
import PostList from '@/components/PostList';
import EventCard from '@/components/EventCard';
import AlbumCard from '@/components/AlbumCard';
import { albumSummaries } from '@/lib/photos';
import { TEAMS } from '@/lib/teams';
import { getPosts, notionEnabled } from '@/lib/notion';
import { getCalendar } from '@/lib/google';
import { fmtDate, parseDate, todayTW } from '@/lib/date';

export const revalidate = 300;

export default async function Home() {
  const [posts, { events }] = await Promise.all([getPosts({ limit: 6 }), getCalendar()]);
  const today = todayTW();
  const upcoming = events.filter((e) => (e.endDate || e.date) >= today);
  const next = upcoming[0];
  const albums = albumSummaries().filter((a) => a.date).slice(0, 4);

  return (
    <>
      <section className="hero">
        <div className="container">
          <p style={{ margin: 0, opacity: 0.85 }}>荒野保護協會・宜蘭親子團第一團</p>
          <h1>荒野親子團 宜一團</h1>
          <p className="theme">115 學年度年主題：<strong>山與海～從源頭到盡頭</strong></p>
          <div className="btn-row">
            <a href={SIGNUP_URL} className="btn light" target="_blank" rel="noreferrer">✍️ 團集會報名</a>
            <Link href="/calendar" className="btn ghost">📅 看行事曆</Link>
            <Link href="/join" className="btn ghost">🌱 我想加入</Link>
          </div>
        </div>
        <MountainSea />
      </section>

      {next && (
        <section className="container" style={{ marginTop: -40, position: 'relative', zIndex: 3 }}>
          <EventCard ev={next} status="next" />
        </section>
      )}

      <section className="container section">
        <div className="section-head">
          <h2>五個分團</h2>
          <Link href="/guide">年齡與入團條件 →</Link>
        </div>
        <div className="grid grid-5">
          {TEAMS.map((t) => (
            <TeamCard key={t.slug} team={t} />
          ))}
        </div>
      </section>

      <section className="container section" style={{ paddingTop: 0 }}>
        <div className="home-main">
          <div>
            <div className="section-head">
              <h2>最新公告</h2>
              <Link href="/search">搜尋全部文章 →</Link>
            </div>
            {!notionEnabled() && (
              <p className="notice" style={{ marginBottom: 12 }}>
                目前顯示範例公告。設定 Notion 後，各分團在 Notion 發布的文章會自動出現在這裡。
              </p>
            )}
            <PostList posts={posts} />
          </div>
          <aside className="card">
            <div className="section-head" style={{ marginBottom: 8 }}>
              <h2 style={{ fontSize: '1.2rem' }}>近期團集會</h2>
              <Link href="/calendar" className="small">完整行事曆 →</Link>
            </div>
            <ul className="mini-cal">
              {upcoming.slice(0, 5).map((e) => {
                const d = parseDate(e.date);
                return (
                  <li key={e.date + e.title}>
                    <div className="d">
                      <span>{d.getUTCMonth() + 1}月</span>
                      <b>{d.getUTCDate()}</b>
                    </div>
                    <div>
                      <strong>{e.title}</strong>
                      <div className="small muted">📍 {e.place}{e.chief ? `・總召 ${e.chief}` : ''}</div>
                      <div className="small muted">{fmtDate(e.date)}</div>
                    </div>
                  </li>
                );
              })}
              {!upcoming.length && <li><span className="muted">本學年度活動已全部結束。</span></li>}
            </ul>
          </aside>
        </div>
      </section>

      {albums.length > 0 && (
        <section className="container section" style={{ paddingTop: 0 }}>
          <div className="section-head">
            <h2>最新相簿</h2>
            <Link href="/albums">全部相簿 →</Link>
          </div>
          <div className="album-grid four">
            {albums.map((a) => <AlbumCard key={a.id} album={a} />)}
          </div>
        </section>
      )}

      <section className="container section" style={{ paddingTop: 0 }}>
        <div className="card" style={{ display: 'grid', gap: 8 }}>
          <h2>什麼是荒野親子團？</h2>
          <p style={{ margin: 0 }}>
            荒野親子團是「易子而教、親子共學」的自然教育共學團體，隸屬於荒野保護協會，以生態、生活、生命三生教育為主要內涵，以自然環境為主要學習場域。
            各分團皆採<strong>混齡小隊</strong>制度——你的孩子不會在你的小隊，家長與孩子在不同小隊相互學習。
          </p>
          <div className="btn-row" style={{ marginTop: 8 }}>
            <Link href="/guide" className="btn">入團須知</Link>
            <Link href="/organization" className="btn ghost" style={{ color: 'var(--forest)' }}>認識我們的團隊</Link>
          </div>
        </div>
      </section>
    </>
  );
}
