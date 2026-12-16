import { NextResponse } from 'next/server';
import { getTeam } from '@/lib/teams';
import { isValidDate } from '@/lib/date';
import { STATUSES, addRosterMember, getAttendance, getSignups, removeRosterMember, setStatus } from '@/lib/store';

export const dynamic = 'force-dynamic';

function check(team, date) {
  if (!getTeam(team) || team === 'parents') return '分團不正確';
  if (!isValidDate(date)) return '日期不正確';
  return null;
}

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const team = searchParams.get('team');
  const date = searchParams.get('date');
  const bad = check(team, date);
  if (bad) return NextResponse.json({ error: bad }, { status: 400 });
  try {
    const data = await getAttendance(team, date);
    if (searchParams.get('detail') === '1') data.signups = await getSignups(team, date);
    return NextResponse.json(data);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const { team, date, action } = body;
  const bad = check(team, date);
  if (bad) return NextResponse.json({ error: bad }, { status: 400 });
  try {
    if (action === 'add') {
      const name = String(body.name || '').trim().slice(0, 30);
      if (!name) return NextResponse.json({ error: '請輸入姓名' }, { status: 400 });
      await addRosterMember(team, date, name, String(body.squad || '').slice(0, 20));
    } else if (action === 'remove') {
      await removeRosterMember(team, date, String(body.id));
    } else {
      const status = body.status === null ? null : body.status;
      if (status !== null && !STATUSES.includes(status)) return NextResponse.json({ error: '狀態不正確' }, { status: 400 });
      await setStatus(team, date, String(body.id), status);
    }
    return NextResponse.json(await getAttendance(team, date));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
