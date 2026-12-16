import { NextResponse } from 'next/server';

// 點名、月報表與相關 API 需要幹部密碼（HTTP Basic Auth，帳號任意）
export function middleware(req) {
  const pw = process.env.STAFF_PASSWORD;
  if (!pw) {
    if (process.env.NODE_ENV === 'development') return NextResponse.next();
    return new NextResponse('尚未設定 STAFF_PASSWORD，點名功能暫停使用。', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const auth = req.headers.get('authorization') || '';
  if (auth.startsWith('Basic ')) {
    try {
      const decoded = atob(auth.slice(6));
      const given = decoded.slice(decoded.indexOf(':') + 1);
      if (given === pw) return NextResponse.next();
    } catch {}
  }
  return new NextResponse('需要幹部密碼', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="yilan1-staff", charset="UTF-8"', 'Content-Type': 'text/plain; charset=utf-8' },
  });
}

export const config = {
  matcher: ['/teams/:team/attendance/:path*', '/api/attendance/:path*', '/api/report/:path*'],
};
