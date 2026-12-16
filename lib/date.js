const WEEK = '日一二三四五六';

// 以台灣時間解析 YYYY-MM-DD
export function parseDate(s) {
  const [y, m, d] = String(s).slice(0, 10).split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function fmtDate(s, { year = false } = {}) {
  if (!s) return '';
  const d = parseDate(s);
  const base = `${d.getUTCMonth() + 1}月${d.getUTCDate()}日（${WEEK[d.getUTCDay()]}）`;
  return year ? `${d.getUTCFullYear()}年${base}` : base;
}

export function fmtRange(start, end) {
  if (!end || end === start) return fmtDate(start);
  const e = parseDate(end);
  return `${fmtDate(start)}～${e.getUTCDate()}日（${WEEK[e.getUTCDay()]}）`;
}

export function todayTW() {
  const now = new Date(Date.now() + 8 * 3600 * 1000);
  return now.toISOString().slice(0, 10);
}

export function monthKey(s) {
  return String(s).slice(0, 7);
}

export function monthLabel(key) {
  const [y, m] = key.split('-').map(Number);
  return `${y}年${m}月`;
}

export function isValidDate(s) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = parseDate(s);
  return d.toISOString().slice(0, 10) === s;
}

// 學年度：8 月起算。2026-08 ~ 2027-07 為 115 學年度
export function schoolYearOf(s) {
  const d = parseDate(s);
  const y = d.getUTCFullYear() - 1911;
  return d.getUTCMonth() + 1 >= 8 ? y : y - 1;
}
