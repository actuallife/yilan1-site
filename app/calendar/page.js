import EventCard from '@/components/EventCard';
import { SIGNUP_URL } from '@/lib/content';
import { getCalendar } from '@/lib/google';
import { monthKey, monthLabel, todayTW } from '@/lib/date';

export const revalidate = 300;
export const metadata = { title: '行事曆' };

export default async function CalendarPage() {
  const { events, source } = await getCalendar();
  const today = todayTW();
  const nextIdx = events.findIndex((e) => (e.endDate || e.date) >= today);
  const groups = [];
  events.forEach((e, i) => {
    const k = monthKey(e.date);
    if (!groups.length || groups.at(-1).k !== k) groups.push({ k, items: [] });
    groups.at(-1).items.push({ e, status: i === nextIdx ? 'next' : (e.endDate || e.date) < today ? 'past' : '' });
  });
  return (
    <div className="container section">
      <h1>115 學年度行事曆</h1>
      <p className="muted">
        每月一次團集會（通常為週日）。每筆活動列出各分團當次的<strong>月召</strong>——月召是團集會的現場負責人，請假或有任何問題請聯絡月召。
      </p>
      <p><a href={SIGNUP_URL} className="btn" target="_blank" rel="noreferrer">✍️ 團集會報名</a></p>
      {source === 'default' && (
        <p className="notice info small">資料取自「宜一行事曆115學年度」試算表（2026/11/21 版）。翔鷹團日期與地點不同時另外標示。</p>
      )}
      {groups.map((g) => (
        <section key={g.k}>
          <div className="month-label">{monthLabel(g.k)}</div>
          <div className="grid">
            {g.items.map(({ e, status }) => (
              <EventCard key={e.date + e.title} ev={e} status={status} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
