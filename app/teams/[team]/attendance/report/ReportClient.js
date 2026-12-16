'use client';
import { useEffect, useState } from 'react';

const pct = (r) => (r === null || r === undefined ? '—' : `${Math.round(r * 100)}%`);

function monthRange(ym) {
  const [y, m] = ym.split('-').map(Number);
  const last = new Date(Date.UTC(y, m, 0)).getUTCDate();
  return { from: `${ym}-01`, to: `${ym}-${String(last).padStart(2, '0')}` };
}
function schoolYearRange(today) {
  const [y, m] = today.split('-').map(Number);
  const start = m >= 8 ? y : y - 1;
  return { from: `${start}-08-01`, to: `${start + 1}-07-31`, label: `${start - 1911} 學年度` };
}

export default function ReportClient({ team, teamName, today }) {
  const [mode, setMode] = useState('month');
  const [month, setMonth] = useState(today.slice(0, 7));
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const sy = schoolYearRange(today);
  const range = mode === 'month' ? monthRange(month) : sy;
  const title = mode === 'month' ? `${month.replace('-', ' 年 ')} 月` : sy.label;

  useEffect(() => {
    setData(null);
    setError('');
    fetch(`/api/report?team=${team}&from=${range.from}&to=${range.to}`, { cache: 'no-store' })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setData(d);
      })
      .catch((e) => setError(e.message || '讀取失敗'));
  }, [team, range.from, range.to]);

  function asText() {
    if (!data) return '';
    const lines = [
      `【${teamName}】${title}出席報表`,
      `集會次數：${data.meetings} 次｜整體出席率：${pct(data.overallRate)}`,
      `集會日期：${data.dates.map((d) => d.date.slice(5)).join('、') || '—'}`,
    ];
    const care = data.rows.filter((r) => r.care);
    lines.push(`需關懷（缺席 2 次以上）：${care.length ? care.map((r) => `${r.name}（缺 ${r.absent}）`).join('、') : '無'}`);
    lines.push('', '姓名｜小隊｜到｜假｜缺｜出席率');
    data.rows.forEach((r) => lines.push(`${r.name}｜${r.squad || '-'}｜${r.present}｜${r.leave}｜${r.absent}｜${pct(r.rate)}`));
    return lines.join('\n');
  }

  async function copy() {
    await navigator.clipboard.writeText(asText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const care = data?.rows.filter((r) => r.care) || [];
  return (
    <>
      <div className="no-print" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'end', marginBottom: 16 }}>
        <div className="pills" style={{ margin: 0 }}>
          <button aria-pressed={mode === 'month'} onClick={() => setMode('month')}>月報</button>
          <button aria-pressed={mode === 'year'} onClick={() => setMode('year')}>{sy.label}</button>
        </div>
        {mode === 'month' && (
          <div className="field">
            <label htmlFor="month" className="small">月份</label>
            <input id="month" type="month" value={month} onChange={(e) => e.target.value && setMonth(e.target.value)} />
          </div>
        )}
        <div className="btn-row" style={{ marginLeft: 'auto' }}>
          <button className="btn" onClick={() => window.print()} disabled={!data}>匯出 PDF</button>
          <button className="btn ghost" style={{ color: 'var(--forest)' }} onClick={copy} disabled={!data}>
            {copied ? '已複製 ✓' : '複製到剪貼簿'}
          </button>
        </div>
      </div>

      <h2>{title}</h2>
      {error && <p className="notice" role="alert">{error}</p>}
      {!data && !error && <p className="muted">統計中…</p>}
      {data && (
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="grid grid-3">
            <div className="card"><div className="small muted">集會次數</div><b style={{ fontSize: '1.8rem' }}>{data.meetings}</b> 次</div>
            <div className="card"><div className="small muted">整體出席率</div><b style={{ fontSize: '1.8rem' }}>{pct(data.overallRate)}</b></div>
            <div className="card" style={care.length ? { borderColor: 'var(--bad)' } : undefined}>
              <div className="small muted">需關懷（缺席 2 次以上）</div>
              <b style={{ fontSize: '1.8rem', color: care.length ? 'var(--bad)' : undefined }}>{care.length}</b> 人
              {care.length > 0 && <div className="small" style={{ color: 'var(--bad)' }}>{care.map((r) => r.name).join('、')}</div>}
            </div>
          </div>

          <div>
            <h3>集會日期</h3>
            {data.dates.length ? (
              <ul className="name-list">
                {data.dates.map((d) => <li key={d.date}>{d.date}（已點 {d.marked}/{d.total}）</li>)}
              </ul>
            ) : (
              <p className="muted">這段期間沒有點名紀錄。</p>
            )}
          </div>

          {data.rows.length > 0 && (
            <div>
              <h3>個人出席明細</h3>
              <div className="table-wrap">
                <table className="sticky-first">
                  <thead>
                    <tr><th>姓名</th><th>小隊</th><th className="num">到</th><th className="num">假</th><th className="num">缺</th><th className="num">未點</th><th className="num">出席率</th></tr>
                  </thead>
                  <tbody>
                    {data.rows.map((r) => (
                      <tr key={r.id} className={r.care ? 'care' : ''}>
                        <td>{r.care ? '⚠️ ' : ''}{r.name}</td>
                        <td>{r.squad || '—'}</td>
                        <td className="num">{r.present}</td>
                        <td className="num">{r.leave}</td>
                        <td className="num">{r.absent}</td>
                        <td className="num">{r.unmarked}</td>
                        <td className="num">{pct(r.rate)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="small muted">出席率＝到 ÷（到＋假＋缺）。紅色列為缺席 2 次以上，請月召主動關懷。</p>
            </div>
          )}
        </div>
      )}
    </>
  );
}
