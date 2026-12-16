import { TEAMS } from '@/lib/teams';
import { fmtRange } from '@/lib/date';

export default function EventCard({ ev, status, only, signupTeam }) {
  const cls = ['event', ev.joint && 'joint', ev.special === 'recruit' && 'recruit', status].filter(Boolean).join(' ');
  const teams = only ? TEAMS.filter((t) => t.slug === only) : TEAMS;
  return (
    <article className={cls}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
        {status === 'next' && <span className="chip">下一次集會</span>}
        {ev.joint && <span className="chip joint">聯團</span>}
        {ev.special === 'recruit' && <span className="chip sample">招生</span>}
      </div>
      <h3>
        📅 {fmtRange(ev.date, ev.endDate)}　{ev.title}
      </h3>
      <div className="row">📍 <span>{ev.place}</span></div>
      {ev.chief && <div className="row">👤 <span>總召：{ev.chief}</span></div>}
      {!ev.special && (
        <div className="leads" aria-label="各分團月召">
          {teams.map((t) => (
            <div key={t.slug}>
              {t.emoji} {t.short}：{ev.leads?.[t.slug] ? <b>{ev.leads[t.slug]}</b> : <span className="tbd">待公告</span>}
            </div>
          ))}
        </div>
      )}
      {signupTeam && status !== 'past' && !ev.special && (
        <p style={{ margin: '12px 0 0' }}>
          <a className="btn" href={`/teams/${signupTeam}/signup/${ev.date}`}>家長報名</a>
        </p>
      )}
    </article>
  );
}
