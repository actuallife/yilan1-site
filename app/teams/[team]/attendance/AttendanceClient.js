'use client';
import { useCallback, useEffect, useState } from 'react';

const LABEL = { present: '到', leave: '假', absent: '缺' };

export default function AttendanceClient({ team, squads, meetings, initialDate }) {
  const [date, setDate] = useState(initialDate);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(null);
  const [name, setName] = useState('');
  const [squad, setSquad] = useState('');
  const [link, setLink] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    const res = await fetch(`/api/attendance?team=${team}&date=${date}`, { cache: 'no-store' });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setMembers(data.members);
    else setError(data.error || '讀取失敗');
    setLoading(false);
  }, [team, date]);

  useEffect(() => {
    load();
    const u = new URL(window.location.href);
    u.searchParams.set('date', date);
    window.history.replaceState(null, '', u);
    setLink(`${window.location.origin}/teams/${team}/signup/${date}`);
  }, [load, date, team]);

  async function post(body) {
    const res = await fetch('/api/attendance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ team, date, ...body }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) setMembers(data.members);
    else setError(data.error || '儲存失敗，請再試一次');
    return res.ok;
  }

  async function mark(m, status) {
    const next = m.status === status ? null : status;
    setMembers((ms) => ms.map((x) => (x.id === m.id ? { ...x, status: next } : x))); // 先更新畫面
    setSaving(m.id);
    await post({ id: m.id, status: next });
    setSaving(null);
  }

  async function add(e) {
    e.preventDefault();
    if (!name.trim()) return;
    if (await post({ action: 'add', name, squad })) setName('');
  }

  async function remove(m) {
    if (!confirm(`從這次名冊移除「${m.name}」？`)) return;
    await post({ action: 'remove', id: m.id });
  }

  const count = (s) => members.filter((m) => m.status === s).length;
  const unmarked = members.filter((m) => !m.status).length;

  return (
    <>
      <div className="field" style={{ marginBottom: 8 }}>
        <label htmlFor="date">集會日期</label>
        <select id="date" value={date} onChange={(e) => setDate(e.target.value)}>
          {!meetings.some((m) => m.date === date) && <option value={date}>{date}</option>}
          {meetings.map((m) => (
            <option key={m.date} value={m.date}>{m.date}　{m.title}</option>
          ))}
        </select>
      </div>
      <p className="small muted">
        家長報名連結：<a href={link}>{link}</a>
        <button className="pills" style={{ display: 'inline', margin: '0 0 0 8px', border: 0, background: 'none', color: 'var(--forest)', cursor: 'pointer', font: 'inherit' }} onClick={() => navigator.clipboard?.writeText(link)}>複製</button>
      </p>

      <div className="stats" role="status" aria-live="polite">
        <div className="stat present"><b>{count('present')}</b>出席</div>
        <div className="stat leave"><b>{count('leave')}</b>請假</div>
        <div className="stat absent"><b>{count('absent')}</b>缺席</div>
        <div className="stat"><b>{unmarked}</b>未點</div>
      </div>

      {error && <p className="notice" role="alert">{error}</p>}
      {loading ? (
        <p className="muted">讀取名冊中…</p>
      ) : members.length === 0 ? (
        <p className="notice info">這次集會還沒有人報名。家長報名後名冊會自動出現，也可以在下方手動加入。</p>
      ) : (
        <ul className="roll">
          {members.map((m) => (
            <li key={m.id}>
              <div className="who">
                <b>{m.name}</b>
                <span>
                  {m.squad || '未分隊'}
                  {m.source === 'manual' ? '・現場加入' : ''}
                  {m.allergy ? `・⚠️ ${m.allergy}` : ''}
                  {saving === m.id ? '・儲存中…' : ''}
                </span>
              </div>
              <div className="btns" role="group" aria-label={`${m.name} 出缺席`}>
                {['present', 'leave', 'absent'].map((s) => (
                  <button key={s} className={s} aria-pressed={m.status === s} onClick={() => mark(m, s)}>
                    {LABEL[s]}
                  </button>
                ))}
              </div>
              <button className="icon-btn" aria-label={`移除 ${m.name}`} onClick={() => remove(m)}>✕</button>
            </li>
          ))}
        </ul>
      )}

      <form className="card form" style={{ marginTop: 20 }} onSubmit={add}>
        <strong>現場加入（未報名的成員）</strong>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <div className="field" style={{ flex: 2, minWidth: 140 }}>
            <label htmlFor="add-name" className="small">自然名</label>
            <input id="add-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="field" style={{ flex: 1, minWidth: 120 }}>
            <label htmlFor="add-squad" className="small">小隊</label>
            {squads.length ? (
              <select id="add-squad" value={squad} onChange={(e) => setSquad(e.target.value)}>
                <option value="">未分隊</option>
                {squads.map((s) => <option key={s}>{s}</option>)}
              </select>
            ) : (
              <input id="add-squad" value={squad} onChange={(e) => setSquad(e.target.value)} />
            )}
          </div>
        </div>
        <button className="btn" type="submit">加入名冊</button>
      </form>
    </>
  );
}
