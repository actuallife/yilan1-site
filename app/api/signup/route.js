import { NextResponse } from 'next/server';
import { getTeam } from '@/lib/teams';
import { isValidDate } from '@/lib/date';
import { addSignup } from '@/lib/store';

const clip = (s, n = 100) => String(s ?? '').trim().slice(0, n);

export async function POST(req) {
  let body;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: '資料格式錯誤' }, { status: 400 });
  }
  if (body.website) return NextResponse.json({ ok: true }); // 機器人
  const team = getTeam(body.team);
  if (!team || team.slug === 'parents' || !isValidDate(body.date)) {
    return NextResponse.json({ error: '分團或日期不正確' }, { status: 400 });
  }
  const phone = clip(body.phone, 20).replace(/[\s-]/g, '');
  const rec = {
    childName: clip(body.childName, 30),
    squad: clip(body.squad, 20),
    attend: body.attend === 'leave' ? 'leave' : 'present',
    parentName: clip(body.parentName, 30),
    phone,
    allergy: clip(body.allergy, 300),
    transport: ['家長接送', '自行前往', '共乘'].includes(body.transport) ? body.transport : '',
  };
  if (!rec.childName || !rec.squad || !rec.parentName) return NextResponse.json({ error: '請填寫必填欄位' }, { status: 400 });
  if (!/^09\d{8}$/.test(phone)) return NextResponse.json({ error: '緊急電話格式不正確（09 開頭 10 碼）' }, { status: 400 });
  if (team.squads.length && !team.squads.includes(rec.squad)) return NextResponse.json({ error: '小隊不正確' }, { status: 400 });
  try {
    await addSignup(team.slug, body.date, rec);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: '系統暫時無法儲存，請聯絡月召' }, { status: 500 });
  }
}
