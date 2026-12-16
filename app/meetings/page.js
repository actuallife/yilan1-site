import { getMeetings } from '@/lib/notion';
import { COUNCIL_115, MEETINGS_115 } from '@/lib/content';
import TeamChip from '@/components/TeamChip';
import { fmtDate, schoolYearOf, todayTW } from '@/lib/date';

export const revalidate = 300;
export const metadata = { title: '團務會議', description: '宜一團團務會議制度與決議摘要。' };

export default async function MeetingsPage() {
  const meetings = await getMeetings();
  const today = todayTW();
  const sy = schoolYearOf(today);
  const current = (meetings || []).filter((m) => m.date && schoolYearOf(m.date) === sy);
  const older = (meetings || []).filter((m) => m.date && schoolYearOf(m.date) < sy);
  const byYear = older.reduce((acc, m) => {
    const y = schoolYearOf(m.date);
    (acc[y] ||= []).push(m);
    return acc;
  }, {});

  return (
    <div className="container section" style={{ display: 'grid', gap: 32, maxWidth: 860 }}>
      <header>
        <h1>團務會議</h1>
        <p>
          團務會議<strong>每季一次</strong>，每年 4 次，由複式團長與團務代表出席。
          團務代表共 {COUNCIL_115.total} 人（不含複式團長），須<strong>半數以上（{COUNCIL_115.quorum} 人）出席</strong>才能開會。由文書組記錄，會後兩週內完成整理。
        </p>
        <p className="notice info small" style={{ margin: 0 }}>
          這裡公開<strong>決議事項摘要</strong>；完整會議記錄（含個別意見、未決事項與財務細節）存放於 Google Drive 限成員資料夾。
        </p>
      </header>

      <section>
        <h2>{sy} 學年度會議時間</h2>
        <ul className="post-list">
          {MEETINGS_115.map((m) => (
            <li key={m.date} className="card" style={{ padding: '12px 16px' }}>
              <div className="small muted">
                {fmtDate(m.date, { year: true })}{m.time ? ` ${m.time}` : ''}　<span className="chip">{m.date < today ? '已召開' : '預定'}</span>
              </div>
              <strong>{m.title}</strong>
            </li>
          ))}
        </ul>
      </section>

      <section id="council">
        <h2>{sy} 學年度團務代表</h2>
        <p className="small muted">複式團長：<strong style={{ color: 'var(--ink)' }}>{COUNCIL_115.chief}</strong>　・　團務代表 {COUNCIL_115.total} 人，開會須 {COUNCIL_115.quorum} 人以上出席</p>
        <div className="council">
          {COUNCIL_115.groups.map((g) => (
            <div key={g.label} className="card">
              <h3>
                {g.team ? <TeamChip slug={g.team} /> : <span className="chip">{g.label}</span>}
                <span className="small muted">{g.names.length} 人</span>
              </h3>
              <ul className="name-list">{g.names.map((n) => <li key={n}>{n}</li>)}</ul>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>決議摘要</h2>
        {meetings === null ? (
          <p className="muted small">決議摘要由文書組在 Notion「團務會議」資料庫上傳後，會自動顯示在這裡。</p>
        ) : current.length === 0 ? (
          <p className="muted">本學年度尚無會議紀錄。</p>
        ) : (
          <ul className="post-list">
            {current.map((m) => (
              <li key={m.id} className="card">
                <div className="small muted">{fmtDate(m.date, { year: true })}　<span className="chip">{m.date > today ? '預定' : m.status}</span></div>
                <h3 style={{ margin: '4px 0' }}>{m.title}</h3>
                {m.summary && <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{m.summary}</p>}
              </li>
            ))}
          </ul>
        )}
      </section>

      {Object.keys(byYear).length > 0 && (
        <section>
          <h2>歷年紀錄</h2>
          <div style={{ display: 'grid', gap: 8 }}>
            {Object.entries(byYear).sort(([a], [b]) => b - a).map(([y, list]) => (
              <details key={y} className="box">
                <summary>{y} 學年度（{list.length} 場）</summary>
                <ul>
                  {list.map((m) => (
                    <li key={m.id}><strong>{fmtDate(m.date)}</strong> {m.title}{m.summary ? `：${m.summary}` : ''}</li>
                  ))}
                </ul>
              </details>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
