import { NextResponse } from 'next/server';
import { revalidatePath, revalidateTag } from 'next/cache';

// Notion / Drive 更新後呼叫：/api/revalidate?secret=xxx
async function handle(req) {
  const { searchParams } = new URL(req.url);
  const secret = searchParams.get('secret') || req.headers.get('x-revalidate-secret');
  if (!process.env.REVALIDATE_SECRET || secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }
  ['notion', 'drive', 'sheets'].forEach((t) => revalidateTag(t));
  revalidatePath('/', 'layout');
  return NextResponse.json({ revalidated: true, at: new Date().toISOString() });
}

export const GET = handle;
export const POST = handle;
