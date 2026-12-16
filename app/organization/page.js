import Link from 'next/link';
import { TEAMS, getTeam } from '@/lib/teams';
import { ORG_TOP, ORG_VICE, ORG_GROUPS, PHOTOGRAPHERS, LEADER_HISTORY } from '@/lib/content';

export const metadata = { title: '組織架構', description: '荒野親子團宜一團 115 學年度組織架構與歷任團會長。' };

function Node({ role, name, top, color }) {
  return (
    <div className={`org-node ${top ? 'top' : ''} ${color ? 'org-team' : ''}`} style={color ? { '--c': color } : undefined}>
      <div className="r">{role}</div>
      <div className="n">{name}</div>
    </div>
  );
}

const COLS = [
  { key: 'chief', label: '複式團長' },
  { key: 'parents', label: '育成會長' },
  { key: 'ant', label: '小蟻團長' },
  { key: 'bee', label: '炫蜂團長' },
  { key: 'deer', label: '奔鹿團長' },
  { key: 'eagle', label: '翔鷹團長' },
];

export default function OrganizationPage() {
  const [chief, parentsHead] = ORG_TOP;
  const kids = TEAMS.filter((t) => t.slug !== 'parents');
  return (
    <div className="container section" style={{ display: 'grid', gap: 40 }}>
      <header>
        <h1>組織架構</h1>
        <p className="muted">115 學年度（2026 年 8 月起）。所有成員以自然名稱呼，網站不公開本名或個人資料。每年 8 月幹部交接後更新。</p>
      </header>

      <section className="org" aria-label="組織圖">
        <Node role="複式團長" name={chief.name} top />
        <div className="org-row">
          <Node role="🌿 育成會長" name={parentsHead.name} color={getTeam('parents').color} />
          {kids.map((t) => (
            <Node key={t.slug} role={`${t.emoji} ${t.name}團長`} name={t.leader} color={t.color} />
          ))}
        </div>
        <div className="org-row">
          {ORG_VICE.map((v) => (
            <Node key={v.role} role={`育成${v.role}`} name={v.name} />
          ))}
        </div>
        <div className="org-row">
          {ORG_GROUPS.map((g) => (
            <Node key={g.role} role={g.role} name={g.name} />
          ))}
        </div>
        <p className="small" style={{ marginTop: 12 }}><Link href="/meetings#council">115 學年度團務代表名單與團務會議時間 →</Link></p>
      </section>

      <section>
        <h2>各分團團隊</h2>
        <div className="table-wrap">
          <table className="stack-table">
            <thead><tr><th>分團</th><th>團長</th><th>副團／副會長</th><th>導引員／指導員</th><th>攝影</th></tr></thead>
            <tbody>
              {TEAMS.map((t) => (
                <tr key={t.slug}>
                  <td><Link href={`/teams/${t.slug}#people`}>{t.emoji} {t.name}</Link></td>
                  <td data-label={t.leaderTitle || '團長'}>{t.leader}</td>
                  <td data-label={t.deputyTitle || '副團'} style={{ whiteSpace: 'normal' }}>{t.deputy || '—'}</td>
                  <td data-label={t.guideLabel || '導引員'} style={{ whiteSpace: 'normal' }}>{t.guides?.join('、') || '—'}</td>
                  <td data-label="攝影">{PHOTOGRAPHERS[t.slug]?.join('、') || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="small muted">攝影組長：海平面；備援攝影：{PHOTOGRAPHERS.backup.join('、')}。翔鷹團的小鷹名單請見<Link href="/teams/eagle#people">翔鷹團頁面</Link>。</p>
      </section>

      <section id="history">
        <h2>歷任團會長</h2>
        <p className="small muted">2016 年 8 月起設複式團長，之前由育成會長帶領全團。「（籌）」表示籌備期。</p>
        <p className="swipe-hint">← 表格可左右滑動 →</p>
        <div className="table-wrap">
          <table className="sticky-first">
            <thead>
              <tr><th>任期</th>{COLS.map((c) => <th key={c.key}>{c.label}</th>)}</tr>
            </thead>
            <tbody>
              {[...LEADER_HISTORY].reverse().map((h) => (
                <tr key={h.term} style={h.current ? { background: '#e4f0e8', fontWeight: 700 } : undefined}>
                  <td>{h.term}{h.current ? '（現任）' : ''}</td>
                  {COLS.map((c) => <td key={c.key}>{h[c.key] || <span className="muted">—</span>}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
