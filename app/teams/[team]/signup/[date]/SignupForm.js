'use client';
import { useState } from 'react';

const EMPTY = { childName: '', squad: '', attend: 'present', parentName: '', phone: '', allergy: '', transport: '', website: '' };

export default function SignupForm({ team, squads, date }) {
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [state, setState] = useState('idle');
  const [msg, setMsg] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  function validate() {
    const e = {};
    if (!f.childName.trim()) e.childName = '請填寫孩子姓名';
    if (!f.squad.trim()) e.squad = '請選擇所屬小隊';
    if (!f.parentName.trim()) e.parentName = '請填寫家長姓名';
    if (!/^09\d{8}$/.test(f.phone.replace(/[\s-]/g, ''))) e.phone = '請填寫 09 開頭的 10 碼手機號碼';
    setErrors(e);
    return !Object.keys(e).length;
  }

  async function submit(ev) {
    ev.preventDefault();
    if (!validate()) return;
    setState('sending');
    const res = await fetch('/api/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...f, team, date }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      setState('done');
      setMsg(f.attend === 'leave' ? '已收到請假通知，月召會看到。' : '報名完成，團集會見！');
    } else {
      setState('idle');
      setMsg(data.error || '送出失敗，請稍後再試。');
    }
  }

  if (state === 'done') {
    return (
      <div className="card" role="status">
        <h2>✅ {msg}</h2>
        <p>孩子：{f.childName}（{f.squad}）</p>
        <button className="btn" onClick={() => { setF({ ...EMPTY, parentName: f.parentName, phone: f.phone }); setState('idle'); setMsg(''); }}>
          再幫另一位孩子報名
        </button>
      </div>
    );
  }

  const err = (k) => errors[k] && <div className="err" id={`${k}-err`}>{errors[k]}</div>;
  return (
    <form className="form card" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor="childName">孩子姓名<span className="req">*</span></label>
        <input id="childName" value={f.childName} onChange={set('childName')} aria-describedby="childName-err" aria-invalid={!!errors.childName} />
        <div className="hint">自然名或本名均可</div>
        {err('childName')}
      </div>
      <div className="field">
        <label htmlFor="squad">所屬小隊<span className="req">*</span></label>
        {squads.length ? (
          <select id="squad" value={f.squad} onChange={set('squad')} aria-invalid={!!errors.squad}>
            <option value="">請選擇</option>
            {squads.map((s) => <option key={s}>{s}</option>)}
          </select>
        ) : (
          <input id="squad" value={f.squad} onChange={set('squad')} placeholder="例如：第一小隊" aria-invalid={!!errors.squad} />
        )}
        {err('squad')}
      </div>
      <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 600, marginBottom: 6 }}>是否出席<span className="req">*</span></legend>
        <div className="radio-row">
          <label><input type="radio" name="attend" value="present" checked={f.attend === 'present'} onChange={set('attend')} /> 出席</label>
          <label><input type="radio" name="attend" value="leave" checked={f.attend === 'leave'} onChange={set('attend')} /> 請假</label>
        </div>
      </fieldset>
      <div className="field">
        <label htmlFor="parentName">家長姓名（緊急聯絡人）<span className="req">*</span></label>
        <input id="parentName" value={f.parentName} onChange={set('parentName')} aria-invalid={!!errors.parentName} />
        {err('parentName')}
      </div>
      <div className="field">
        <label htmlFor="phone">緊急電話<span className="req">*</span></label>
        <input id="phone" type="tel" inputMode="tel" placeholder="0912345678" value={f.phone} onChange={set('phone')} aria-invalid={!!errors.phone} />
        {err('phone')}
      </div>
      <div className="field">
        <label htmlFor="allergy">過敏狀況</label>
        <textarea id="allergy" rows={2} value={f.allergy} onChange={set('allergy')} placeholder="食物、藥物、蚊蟲等，提供帶隊志工參考" />
      </div>
      <div className="field">
        <label htmlFor="transport">接送方式</label>
        <select id="transport" value={f.transport} onChange={set('transport')}>
          <option value="">請選擇</option>
          <option>家長接送</option>
          <option>自行前往</option>
          <option>共乘</option>
        </select>
      </div>
      {/* 防垃圾訊息欄位，真人看不到 */}
      <input type="text" name="website" value={f.website} onChange={set('website')} tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />
      {msg && <p className="notice" role="alert">{msg}</p>}
      <button className="btn" type="submit" disabled={state === 'sending'}>{state === 'sending' ? '送出中…' : '送出報名'}</button>
    </form>
  );
}
