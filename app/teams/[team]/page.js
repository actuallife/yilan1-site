import { notFound } from 'next/navigation';
import Link from 'next/link';
import PostList from '@/components/PostList';
import EventCard from '@/components/EventCard';
import AlbumCard from '@/components/AlbumCard';
import NotionBlocks from '@/components/NotionBlocks';
import { TEAMS, getTeam } from '@/lib/teams';
import { getPosts, getTeamPage } from '@/lib/notion';
import { getTeamCalendar } from '@/lib/google';
import { albumSummaries } from '@/lib/photos';
import { LEADER_HISTORY, PHOTOGRAPHERS, SIGNUP_URL } from '@/lib/content';
import { ROSTER, ROSTER_YEAR, ROSTER_UPDATED } from '@/lib/roster';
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
  const [posts, page, { events }] = await Promise.all([
    getPosts({ team: team.slug, limit: 5 }),
    getTeamPage(team.slug),
    getTeamCalendar(team.slug),
  ]);
  const albums = albumSummaries(team.slug);
  const today = todayTW();
  const upcoming = events.filter((e) => (e.endDate || e.date) >= today && !['recruit', 'camp'].includes(e.special)).slice(0, 3);
  const history = LEADER_HISTORY.filter((h) => h[team.slug]).reverse();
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
            {ROSTER[team.slug] && <a href="#squads">小隊名單</a>}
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
            {team.rules && (
              <div className="card team-rules" style={{ '--c': team.color }}>
                <h3>{team.name}生活規律{team.stage ? `・${team.stage}` : ''}</h3>
                <ol className="num-list">{team.rules.map((r) => <li key={r}>{r}</li>)}</ol>
                <p className="small" style={{ margin: '8px 0 0' }}><Link href="/about#rules">認識蟻蜂鹿鷹育四大生活規律 →</Link></p>
              </div>
            )}
            <p style={{ display: 'flex', gap: 16, flexWrap: 'wrap', margin: '16px 0 0' }}>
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
              <span style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                <a href={SIGNUP_URL} target="_blank" rel="noreferrer">✍️ 團集會報名</a>
                <Link href="/calendar">完整行事曆 →</Link>
              </span>
            </div>
            {team.slug === 'eagle' && (
              <p className="notice info small">翔鷹團部分日期與母團不同，請以鷹團公告為準。</p>
            )}
            <div className="grid">
              {upcoming.map((e) => (
                <EventCard key={e.date} ev={e} only={team.slug} />
              ))}
              {!upcoming.length && <p className="muted">本學年度集會已全部結束。</p>}
            </div>
          </section>

          {ROSTER[team.slug] && (
            <section id="squads">
              <div className="section-head">
                <h2>{ROSTER_YEAR} 學年度{team.slug === 'eagle' ? '小鷹' : '小隊'}名單</h2>
                <span className="small muted">共 {ROSTER[team.slug].reduce((n, s) => n + s.kids.length, 0)} 位</span>
              </div>
              <div className={team.slug === 'eagle' ? '' : 'squad-grid'}>
                {ROSTER[team.slug].map((sq) => (
                  <article key={sq.name} className="card squad-card" style={{ '--c': team.color }}>
                    {team.slug !== 'eagle' && <h3>{sq.name}<span className="small muted">　{sq.kids.length} 位</span></h3>}
                    {sq.guides.length > 0 && <p className="small muted" style={{ margin: '0 0 8px' }}>導引員：{sq.guides.join('、')}</p>}
                    <ul className="kid-list">
                      {sq.kids.map((k) => (
                        <li key={k.n}>{k.n}{k.lv && <span className="lv">{k.lv}</span>}{k.role && <span className="role">{k.role}</span>}</li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
              <p className="small muted" style={{ margin: '8px 0 0' }}>名單每天與團集會報名系統同步（{ROSTER_UPDATED} 更新），只列自然名與團級。</p>
            </section>
          )}

          <section id="album">
            <div className="section-head">
              <h2>活動相簿</h2>
              {albums.length > 0 && <a href={`/albums?team=${team.slug}`}>{team.short}所有相簿 →</a>}
            </div>
            {albums.length ? (
              <div className="album-grid">
                {albums.slice(0, 6).map((a) => <AlbumCard key={a.id} album={a} showTeam={a.team !== team.slug} />)}
              </div>
            ) : (
              <>
                <p className="muted small">攝影組把照片放進團的 Google Drive 後，相簿會在隔天自動出現。</p>
                <div className="placeholder-gallery" aria-hidden="true">
                  {Array.from({ length: 6 }, (_, i) => <div key={i} />)}
                </div>
              </>
            )}
          </section>
        </div>

        <aside id="people" className="side-cards">
          <div className="card">
            <h3>115 學年度幹部</h3>
            <p style={{ margin: 0 }}>{team.leaderTitle || '團長'}：<strong>{team.leader}</strong></p>
            {team.deputy && <p style={{ margin: 0 }}>{team.deputyTitle || '副團'}：<strong>{team.deputy}</strong></p>}
            {team.headcount && <p className="small muted" style={{ margin: '6px 0 0' }}>{team.headcount}</p>}
          </div>
          <div className="card">
            <h3>{team.guideLabel || '導引員'}</h3>
            {(page?.guides?.length ? page.guides : team.guides)?.length ? (
              <ul className="name-list">{(page?.guides?.length ? page.guides : team.guides).map((g) => <li key={g}>{g}</li>)}</ul>
            ) : (
              <p className="small muted" style={{ margin: 0 }}>名單待更新。</p>
            )}
            {PHOTOGRAPHERS[team.slug] && (
              <p className="small" style={{ margin: '10px 0 0' }}>📷 攝影：{PHOTOGRAPHERS[team.slug].join('、')}</p>
            )}
          </div>
          <div className="card">
            <h3>歷任{team.slug === 'parents' ? '育成會長' : '團長'}</h3>
            <ul className="timeline">
              {history.map((h) => (
                <li key={h.term} className={h.current ? 'cur' : ''}>
                  {h.term}　{h[team.slug]}{h.current ? '（現任）' : ''}
                </li>
              ))}
            </ul>
            <p className="small" style={{ margin: '8px 0 0' }}><a href="/organization#history">全團歷任團會長 →</a></p>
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
