import { notFound } from 'next/navigation';
import Link from 'next/link';
import PostList from '@/components/PostList';
import EventCard from '@/components/EventCard';
import Gallery from '@/components/Gallery';
import NotionBlocks from '@/components/NotionBlocks';
import { TEAMS, getTeam } from '@/lib/teams';
import { getPosts, getTeamPage } from '@/lib/notion';
import { getAlbum, getTeamCalendar } from '@/lib/google';
import { CHIEF_HISTORY } from '@/lib/content';
import { todayTW } from '@/lib/date';

export const revalidate = 300;

export function generateStaticParams() {
  return TEAMS.map((t) => ({ team: t.slug }));
}

export function generateMetadata({ params }) {
  const t = getTeam(params.team);
  return t ? { title: t.name, description: `${t.name}（${t.ages}）：${t.focus}` } : {};
}

export default async function TeamPage({ params }) {
  const team = getTeam(params.team);
  if (!team) notFound();
  const [posts, page, album, { events }] = await Promise.all([
    getPosts({ team: team.slug, limit: 5 }),
    getTeamPage(team.slug),
    getAlbum(team.slug),
    getTeamCalendar(team.slug),
  ]);
  const today = todayTW();
  const upcoming = events.filter((e) => (e.endDate || e.date) >= today && !e.special).slice(0, 3);
  const light = team.slug === 'bee';

  return (
    <>
      <section className={`team-hero ${light ? 'light' : ''}`} style={{ '--c': team.color }}>
        <div className="big-emoji" aria-hidden="true">{team.emoji}</div>
        <div className="container">
          <p style={{ margin: 0, opacity: 0.85 }}>{team.ages}・代表色 {team.colorName}</p>
          <h1 style={{ margin: '4px 0' }}>{team.emoji} {team.name}</h1>
          <p style={{ margin: 0, fontSize: '1.1rem' }}>{team.focus}</p>
          {team.squads.length > 0 && <p style={{ margin: '8px 0 0' }}>小隊：{team.squads.join('・')}</p>}
          <nav className="tabs" aria-label="本頁區塊">
            <a href="#intro">分團介紹</a>
            <a href="#news">最新公告</a>
            <a href="#schedule">近期集會</a>
            <a href="#album">活動相簿</a>
            <a href="#people">團隊</a>
          </nav>
        </div>
      </section>

      <div className="container section two-col">
        <div style={{ display: 'grid', gap: 32 }}>
          {page?.message?.length > 0 && (
            <section className="card prose">
              <h2>團長的話</h2>
              <NotionBlocks blocks={page.message} />
              <p className="small muted" style={{ margin: 0 }}>— {team.name}團長 {team.leader}</p>
            </section>
          )}

          <section id="intro">
            <h2>分團介紹</h2>
            <div className="prose">
              {page?.intro?.length ? (
                <NotionBlocks blocks={page.intro} />
              ) : (
                <>
                  <p>{team.intro}</p>
                  <p><strong>活動特色：</strong>{team.features}</p>
                </>
              )}
            </div>
            <p style={{ display: 'flex', gap: 16, flexWrap: 'wrap', margin: 0 }}>
              {team.slug !== 'parents' && <Link href="/guide">查看入團條件與流程 →</Link>}
              <Link href={`/resources?team=${team.slug}`}>歷年教案與活動流程 →</Link>
            </p>
          </section>

          <section id="news">
            <h2>最新公告</h2>
            <PostList posts={posts} empty="這個分團目前還沒有公告。" />
          </section>

          <section id="schedule">
            <div className="section-head">
              <h2>近期集會</h2>
              <Link href="/calendar">完整行事曆 →</Link>
            </div>
            {team.slug === 'eagle' && (
              <p className="notice info small">翔鷹團部分日期與母團不同，請以鷹團公告為準。</p>
            )}
            <div className="grid">
              {upcoming.map((e) => (
                <EventCard key={e.date} ev={e} only={team.slug} signupTeam={team.slug !== 'parents' ? team.slug : null} />
              ))}
              {!upcoming.length && <p className="muted">本學年度集會已全部結束。</p>}
            </div>
          </section>

          <section id="album">
            <h2>活動相簿</h2>
            {album.groups.length ? (
              <Gallery groups={album.groups} />
            ) : (
              <>
                <p className="muted small">
                  {album.configured
                    ? album.error ? '相簿暫時無法讀取，請稍後再試。' : '相簿資料夾目前沒有照片。'
                    : '攝影組把照片放進這個分團的 Google Drive 資料夾後，相簿會在 5 分鐘內自動出現。'}
                </p>
                <div className="placeholder-gallery" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, i) => <div key={i} />)}
                </div>
              </>
            )}
          </section>
        </div>

        <aside id="people" style={{ display: 'grid', gap: 16 }}>
          <div className="card">
            <h3>115 學年度幹部</h3>
            <p style={{ margin: 0 }}>團長：<strong>{team.leader}</strong></p>
            <p style={{ margin: 0 }}>副團：<strong>{team.deputy}</strong></p>
            {team.headcount && <p className="small muted" style={{ margin: '6px 0 0' }}>人數：{team.headcount}</p>}
          </div>
          <div className="card">
            <h3>導引員</h3>
            {page?.guides?.length ? (
              <ul className="name-list">{page.guides.map((g) => <li key={g}>{g}</li>)}</ul>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>名單由資訊組長於 Notion 更新後顯示（只列自然名）。</p>
            )}
          </div>
          <div className="card">
            <h3>歷任複式團長</h3>
            <ul className="timeline">
              {[...CHIEF_HISTORY].reverse().map((c) => (
                <li key={c.year} className={c.current ? 'cur' : ''}>
                  {c.year}　{c.name}{c.current ? '（現任）' : ''}
                </li>
              ))}
            </ul>
            <p className="small muted" style={{ margin: '8px 0 0' }}>各分團歷任團長將由行事曆試算表讀取顯示。</p>
          </div>
          {team.slug !== 'parents' && (
            <div className="card">
              <h3>月召專區</h3>
              <p className="small muted">點名與月報表需要幹部密碼。</p>
              <div className="btn-row">
                <a className="btn" href={`/teams/${team.slug}/attendance`}>點名</a>
                <a className="btn ghost" style={{ color: 'var(--forest)' }} href={`/teams/${team.slug}/attendance/report`}>月報表</a>
              </div>
            </div>
          )}
        </aside>
      </div>
    </>
  );
}
