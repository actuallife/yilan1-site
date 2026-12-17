import { TEAMS, getTeam } from '@/lib/teams';
import { fmtRange } from '@/lib/date';
import { eagleDate, leadOf, placeOf } from '@/lib/calendar';
import { SIGNUP_URL } from '@/lib/content';

const short = (iso) => iso && `${Number(iso.slice(5, 7))}/${Number(iso.slice(8, 10))}`;

export default function EventCard({ ev, status, only, signup = true }) {
  const cls = ['event', ev.joint && 'joint', ev.special === 'recruit' && 'recruit', status].filter(Boolean).join(' ');
  const teams = only ? TEAMS.filter((t) => t.slug === only) : TEAMS;
  const ed = eagleDate(ev);
  // 各分團地點與母團（育成）不同時列出
  const otherPlaces = !only
    ? TEAMS.filter((t) => t.slug !== 'parents' && placeOf(ev, t.slug) !== ev.place).map((t) => ({ t, place: placeOf(ev, t.slug) }))
    : [];
  const ownPlace = only ? placeOf(ev, only) : ev.place;
  const onlyTeam = ev.only && getTeam(ev.only);
  return (
    <article className={cls}>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 4 }}>
        {status === 'next' && <span className="chip">下一次集會</span>}
        {ev.joint && <span className="chip joint">聯團</span>}
        {ev.special === 'recruit' && <span className="chip sample">招生</span>}
        {onlyTeam && <span className="chip team" style={{ '--c': onlyTeam.color }}>{onlyTeam.emoji} {onlyTeam.short}</span>}
        {ev.seasonTheme && <span className="chip">季主題：{ev.seasonTheme}</span>}
      </div>
      <h3>
        📅 {ev.dateTBD ? `${Number(ev.date.slice(5, 7))}月（日期待公告）` : fmtRange(ev.date, ev.endDate)}　{ev.title}
      </h3>
      <div className="row">📍 <span>{only || ev.special ? ownPlace : `育成：${ev.place}`}</span></div>
      {otherPlaces.length > 0 && (
        <div className="row small" style={{ flexWrap: 'wrap' }}>
          {otherPlaces.map(({ t, place }) => (
            <span key={t.slug} style={{ marginRight: 10 }}>{t.emoji} {t.short}：{place}</span>
          ))}
        </div>
      )}
      {ev.chief && <div className="row">👤 <span>總召：{ev.chief}</span></div>}
      {!ev.special && (
        <div className="leads" aria-label="各分團月召">
          <div className="leads-title">{only ? '月召' : '各分團月召'}</div>
          {teams.map((t) => {
            const lead = leadOf(ev, t.slug);
            return (
              <div key={t.slug} className={t.slug === 'eagle' && !only ? 'wide' : ''}>
                {t.emoji} {t.short}：{lead ? <b>{lead}</b> : <span className="tbd">待公告</span>}
                {t.slug === 'eagle' && !only && ed.differs && (
                  <span className="small muted">（鷹團{ed.date ? `另於 ${fmtRange(ed.date, ed.endDate)}` : '日期待公告'}）</span>
                )}
              </div>
            );
          })}
        </div>
      )}
      {ev.eagle?.note && only === 'eagle' && <p className="small muted" style={{ margin: '8px 0 0' }}>月主題：{ev.eagle.note}</p>}
      {ev.scout && (only || !ev.special) && (
        <p className="small muted" style={{ margin: '8px 0 0' }}>
          初勘 {short(ev.scout[0])}・總勘 {short(ev.scout[1])}
        </p>
      )}
      {signup && status !== 'past' && !ev.special && !ev.dateTBD && (
        <p style={{ margin: '12px 0 0' }}>
          <a className="btn" href={SIGNUP_URL} target="_blank" rel="noreferrer">✍️ 團集會報名</a>
        </p>
      )}
    </article>
  );
}
