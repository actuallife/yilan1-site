import Link from 'next/link';
import { TEAMS, teamColor } from '@/lib/teams';
import northIndex from '@/data/north-index.json';
import {
  MISSION, IDEALS, CONTENTS, RULES_INTRO, MEMBERSHIP, CEREMONIES, COUNCIL_RULE,
  OFFICIAL_LINKS, REFERENCE_DOCS, SOURCE,
} from '@/lib/about';

export const metadata = {
  title: '關於荒野親子團',
  description: '荒野親子團的創設宗旨、教育理念、蟻蜂鹿鷹育四大生活規律與團員須知，摘錄自親子團總團施行細則（115 年增修）。',
};

// 學年度主題：取自北區教案區各學年度資料夾名稱（每天同步）
function yearThemes() {
  const now = new Date(Date.now() + 8 * 3600e3);
  const current = now.getUTCFullYear() - 1911 - (now.getUTCMonth() + 1 < 8 ? 1 : 0);
  const list = Object.entries(northIndex.themes || {})
    .map(([y, t]) => ({ year: Number(y), theme: t }))
    .filter((t) => t.year <= current)
    .sort((a, b) => b.year - a.year);
  return { current: list.find((t) => t.year === current), past: list.filter((t) => t.year !== current) };
}

export default function AboutPage() {
  const themes = yearThemes();
  return (
    <div className="container section" style={{ display: 'grid', gap: 40 }}>
      <header>
        <h1>關於荒野親子團</h1>
        <p className="prose">
          荒野親子團是荒野保護協會親子教育委員會推動的自然教育共學團體。宜蘭親子團第一團（宜一團）是由小蟻、炫蜂、奔鹿、翔鷹四個分團和育成會組成的複式團。
        </p>
      </header>

      <section>
        <h2>創設宗旨</h2>
        <blockquote className="mission">{MISSION}</blockquote>
      </section>

      {themes.current && (
        <section id="theme">
          <h2>年度主題</h2>
          <div className="card theme-card">
            <p className="small muted" style={{ margin: 0 }}>{themes.current.year} 學年度</p>
            <p className="theme-now">{themes.current.theme}</p>
            <p className="small" style={{ margin: 0 }}>
              北區各團的團集會依年度主題設計，<Link href="/resources">到資源庫看各團的教案與流程 →</Link>
            </p>
          </div>
          {themes.past.length > 0 && (
            <details className="box" style={{ marginTop: 12 }}>
              <summary>歷年主題</summary>
              <ul className="link-list" style={{ marginTop: 8, listStyle: 'none', paddingLeft: 0 }}>
                {themes.past.map((t) => (
                  <li key={t.year}><strong>{t.year} 學年度</strong>　{t.theme}</li>
                ))}
              </ul>
            </details>
          )}
          <p className="small muted" style={{ margin: '8px 0 0' }}>主題名稱取自北區教案區各學年度資料夾，以總團公告為準。</p>
        </section>
      )}

      <section className="grid grid-2">
        <div className="card">
          <h3>教育理念</h3>
          <ol className="num-list">{IDEALS.map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
        <div className="card">
          <h3>教育內涵</h3>
          <ol className="num-list">{CONTENTS.map((x) => <li key={x}>{x}</li>)}</ol>
        </div>
      </section>

      <section id="rules">
        <h2>蟻蜂鹿鷹育四大生活規律</h2>
        <div className="prose">{RULES_INTRO.map((p) => <p key={p.slice(0, 8)}>{p}</p>)}</div>
        <div className="rules-grid">
          {TEAMS.map((t) => (
            <article key={t.slug} className="card rule-card" style={{ '--c': t.color }}>
              <h3 style={{ color: teamColor(t) }}>
                <Link href={`/teams/${t.slug}`}>{t.emoji} {t.name}</Link>
              </h3>
              <p className="small muted" style={{ margin: '0 0 8px' }}>
                {t.stage ? `${t.stage}・${t.ages}` : '全體家長與志工'}
              </p>
              <ol className="num-list">{t.rules.map((r) => <li key={r}>{r}</li>)}</ol>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2>團員須知</h2>
        <div className="pairs">
          {MEMBERSHIP.map((m) => (
            <div key={m.title} className="card">
              <h3>{m.title}</h3>
              <p style={{ margin: 0 }}>{m.body}</p>
            </div>
          ))}
        </div>
        <p style={{ marginBottom: 0 }}><Link href="/guide">宜一團入團條件、費用與報名流程 →</Link></p>
      </section>

      <section>
        <h2>儀典</h2>
        <div className="pairs">
          {CEREMONIES.map((c) => (
            <div key={c.title} className="card">
              <h3>{c.title}</h3>
              <p style={{ margin: 0 }}>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>團務會議</h2>
        <p className="prose" style={{ marginTop: 0 }}>{COUNCIL_RULE}</p>
        <p style={{ margin: 0 }}><Link href="/meetings#council">115 學年度團務代表與會議時間 →</Link></p>
      </section>

      <section>
        <h2>官方資料</h2>
        <ul className="link-list">
          {OFFICIAL_LINKS.map((l) => (
            <li key={l.url}>
              <a href={l.url} target="_blank" rel="noreferrer">{l.title}</a>
              <span className="small muted">　{l.note}</span>
            </li>
          ))}
        </ul>
        <details className="card" style={{ marginTop: 16 }}>
          <summary>施行細則附件與相關辦法（{REFERENCE_DOCS.length} 份）</summary>
          <ul className="link-list" style={{ marginTop: 12 }}>
            {REFERENCE_DOCS.map((d) => (
              <li key={d.url}><a href={d.url} target="_blank" rel="noreferrer">{d.title}</a></li>
            ))}
          </ul>
        </details>
        <p className="small muted">本頁摘錄自《{SOURCE.title}》（{SOURCE.note}）。內容如有出入，以總團公告為準。</p>
      </section>
    </div>
  );
}
