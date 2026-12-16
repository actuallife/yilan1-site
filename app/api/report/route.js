import { NextResponse } from 'next/server';
import { getTeam } from '@/lib/teams';
import { isValidDate } from '@/lib/date';
import { getReport } from '@/lib/store';

export const dynamic = 'force-dynamic';

export async function GET(req) {
  const { searchParams } = new URL(req.url);
  const team = searchParams.get('team');
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  if (!getTeam(team) || !isValidDate(from) || !isValidDate(to)) {
    return NextResponse.json({ error: '參數不正確' }, { status: 400 });
  }
  try {
    return NextResponse.json(await getReport(team, { from, to }));
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
