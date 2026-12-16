import Link from 'next/link';
import { TEAMS } from '@/lib/teams';
import { ORG_TOP, ORG_GROUPS, CHIEF_HISTORY } from '@/lib/content';

export const metadata = { title: '組織架構', description: '荒野親子團宜一團 115 學年度組織架構。' };

function Node({ role, name, top, color }) {
  return (
    <div className={`org-node ${top ? 'top' : ''} ${color ? 'org-team' : ''}`} style={color ? { '--c': color } : undefined}>
      <div className="r">{role}</div>
      <div className="n">{name}</div>
    </div>
  );
}

export default function OrganizationPage() {
  const chief = ORG_TOP[0];
  const parentsHead = ORG_TOP[1];
  return (
    <div className="container section" style={{ display: 'grid', gap: 40 }}>
      <header>
        <h1>組織架構</h1>
        <p className="muted">115 學年度。所有成員以自然名稱呼，網站不公開本名或個人資料。每年 8 月幹部交接後更新。</p>
      </header>

      <section className="org" aria-label="組織圖">
        <Node role="複式團長" name={chief.name} top />
        <div className="org-row">
          <Node role="育成會長" name={parentsHead.name} color={TEAMS.find((t) => t.slug === 'parents').color} />
          {TEAMS.filter((t) => t.slug !== 'parents').map((t) => (
            <Node key={t.slug} role={`${t.emoji} ${t.name}團長`} name={t.leader} color={t.color} />
          ))}
        </div>
        <div className="org-row">
          {ORG_GROUPS.map((g) => (
            <Node key={g.role} role={g.role} name={g.name} />
          ))}
        </div>
      </section>

      <section>
        <h2>各分團領導</h2>
        <div className="table-wrap">
          <table>
            <thead><tr><th>分團</th><th>團長</th><th>副團</th><th>人數（大人＋孩子）</th></tr></thead>
            <tbody>
              {TEAMS.map((t) => (
                <tr key={t.slug}>
                  <td><Link href={`/teams/${t.slug}#people`}>{t.emoji} {t.name}</Link></td>
                  <td>{t.leader}</td>
                  <td>{t.deputy}</td>
                  <td>{t.headcount || <span className="muted">待確認</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">各分團導引員名單請見各分團頁面。</p>
      </section>

      <section>
        <h2>歷任複式團長</h2>
        <ol className="name-list">
          {CHIEF_HISTORY.map((c) => (
            <li key={c.year} style={c.current ? { background: '#d8eadf', fontWeight: 700 } : undefined}>
              {c.year} {c.name}{c.current ? '（現任）' : ''}
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
