import { CALENDAR_115, SITE } from './content';
import { getTeam } from './teams';
import { calendarForTeam } from './calendar';

const REVALIDATE = 300;
const key = () => process.env.GOOGLE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY || process.env.GOOGLE_SHEETS_API_KEY;

async function gfetch(url, tags) {
  const res = await fetch(url, { next: { revalidate: REVALIDATE, tags } });
  if (!res.ok) throw new Error(`Google API ${res.status}: ${url.split('?')[0]}`);
  return res.json();
}

/* ───────────────────────── 行事曆（Google Sheets） ───────────────────────── */

const LEAD_COLS = { ant: '蟻', bee: '蜂', deer: '鹿', eagle: '鷹', parents: '育' };

function findCol(header, ...words) {
  return header.findIndex((h) => words.some((w) => String(h).includes(w)));
}

/** 將工作表資料解析成事件。第一個含「日期」或「活動」的列視為欄位名稱列 */
export function parseCalendarRows(rows, schoolYear = SITE.schoolYear) {
  const hIdx = rows.findIndex((r) => r.some((c) => /日期|活動/.test(String(c))));
  if (hIdx < 0) return [];
  const header = rows[hIdx];
  const col = {
    month: findCol(header, '月份'),
    date: findCol(header, '日期'),
    title: findCol(header, '活動', '主題'),
    place: findCol(header, '地點'),
    chief: findCol(header, '總召'),
  };
  const leadCols = Object.fromEntries(
    Object.entries(LEAD_COLS).map(([slug, ch]) => [
      slug,
      header.findIndex((h, i) => i !== col.chief && String(h).includes(ch) && /月召|召/.test(String(h))),
    ]),
  );
  const events = [];
  let month = null;
  for (const r of rows.slice(hIdx + 1)) {
    const cell = (i) => (i >= 0 ? String(r[i] ?? '').trim() : '');
    const m = cell(col.month).match(/(\d{1,2})/);
    if (m) month = Number(m[1]);
    const raw = cell(col.date);
    const title = cell(col.title);
    if (!raw || !title) continue;
    let y, mo, d1, d2;
    const full = raw.match(/(\d{4})[/-](\d{1,2})[/-](\d{1,2})/);
    if (full) {
      [y, mo, d1] = [Number(full[1]), Number(full[2]), Number(full[3])];
    } else {
      const md = raw.match(/(?:(\d{1,2})\s*[/月])?\s*(\d{1,2})(?:\s*[-~～]\s*(\d{1,2}))?/);
      if (!md) continue;
      mo = md[1] ? Number(md[1]) : month;
      d1 = Number(md[2]);
      d2 = md[3] ? Number(md[3]) : null;
      if (!mo) continue;
      y = (mo >= 8 ? schoolYear : schoolYear + 1) + 1911;
    }
    const iso = (d) => `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const leads = {};
    for (const [slug, i] of Object.entries(leadCols)) if (cell(i)) leads[slug] = cell(i);
    events.push({
      date: iso(d1),
      endDate: d2 ? iso(d2) : undefined,
      title,
      place: cell(col.place) || '待定',
      chief: cell(col.chief),
      joint: title.includes('聯團'),
      special: title.includes('招生') ? 'recruit' : undefined,
      leads: Object.keys(leads).length ? leads : undefined,
    });
  }
  return events;
}

async function readRange(range) {
  const id = process.env.GOOGLE_SHEETS_ID;
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${encodeURIComponent(range)}?key=${key()}`;
  const data = await gfetch(url, ['sheets']);
  return data.values || [];
}

/** 取得行事曆；Sheets 未設定或讀取失敗時使用內建的 115 學年度資料 */
export async function getCalendar() {
  const range = process.env.GOOGLE_SHEETS_CALENDAR_RANGE;
  if (key() && process.env.GOOGLE_SHEETS_ID && range) {
    try {
      const events = parseCalendarRows(await readRange(range));
      if (events.length) return { events, source: 'sheets' };
    } catch (e) {
      console.error(e);
    }
  }
  return { events: CALENDAR_115, source: 'default' };
}

/** 翔鷹團日期與母團不同，另讀一個範圍；未設定則沿用母團行事曆 */
export async function getTeamCalendar(slug) {
  if (slug === 'eagle' && key() && process.env.GOOGLE_SHEETS_EAGLE_RANGE) {
    try {
      const events = parseCalendarRows(await readRange(process.env.GOOGLE_SHEETS_EAGLE_RANGE));
      if (events.length) return { events, source: 'sheets' };
    } catch (e) {
      console.error(e);
    }
  }
  const { events, source } = await getCalendar();
  return { events: calendarForTeam(events, slug), source };
}

/* ───────────────────────── Google Drive ───────────────────────── */

const FOLDER = 'application/vnd.google-apps.folder';

async function listChildren(folderId) {
  const files = [];
  let pageToken = '';
  do {
    const q = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent(
      'nextPageToken,files(id,name,mimeType,createdTime,modifiedTime,webViewLink,imageMediaMetadata(width,height,time))',
    );
    const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000&orderBy=createdTime desc&key=${key()}${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const data = await gfetch(url, ['drive']);
    files.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);
  return files;
}

/** 遞迴讀取資料夾（最多 depth 層），回傳檔案並附上所在資料夾路徑 */
async function walk(folderId, depth, path = []) {
  const items = await listChildren(folderId);
  const out = [];
  for (const f of items) {
    if (f.mimeType === FOLDER) {
      if (depth > 0) out.push(...(await walk(f.id, depth - 1, [...path, f.name])));
    } else {
      out.push({ ...f, path });
    }
  }
  return out;
}

export const thumb = (id, w = 800) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;

/** 分團相簿：讀取 Drive 資料夾內的照片，依拍攝／上傳月份分組 */
export async function getAlbum(slug) {
  const team = getTeam(slug);
  const folderId = team && process.env[team.driveEnv];
  if (!key() || !folderId) return { configured: false, groups: [] };
  try {
    const files = (await walk(folderId, 2)).filter((f) => f.mimeType.startsWith('image/'));
    const photos = files.map((f) => {
      const taken = f.imageMediaMetadata?.time?.replace(/^(\d{4}):(\d{2}):(\d{2}).*/, '$1-$2-$3');
      const date = (taken && /^\d{4}-\d{2}-\d{2}$/.test(taken) ? taken : f.createdTime).slice(0, 10);
      return {
        id: f.id,
        name: f.name,
        album: f.path.join(' / '),
        date,
        w: f.imageMediaMetadata?.width || 4,
        h: f.imageMediaMetadata?.height || 3,
        src: thumb(f.id, 800),
        full: thumb(f.id, 2000),
      };
    });
    photos.sort((a, b) => b.date.localeCompare(a.date));
    const byMonth = new Map();
    for (const p of photos) {
      const k = p.date.slice(0, 7);
      if (!byMonth.has(k)) byMonth.set(k, []);
      byMonth.get(k).push(p);
    }
    return { configured: true, groups: [...byMonth].map(([month, items]) => ({ month, items })) };
  } catch (e) {
    console.error(e);
    return { configured: true, error: true, groups: [] };
  }
}

/* ───────────────────────── 團集會資源庫 ───────────────────────── */

const TEAM_CHARS = { 蟻: 'ant', 蜂: 'bee', 鹿: 'deer', 鷹: 'eagle', 育: 'parents' };

/**
 * 解析檔名：
 *   115_蜂_02_淨灘_壯圍_活動流程.docx
 *   北七_115_蜂_02_淨灘_挖仔尾_活動流程.docx
 */
export function parseResourceName(filename) {
  const base = filename.replace(/\.(docx?|pdf)$/i, '');
  const parts = base.split('_');
  let group = '宜一';
  if (!/^\d{3}$/.test(parts[0])) group = parts.shift();
  if (parts.length < 6) return null;
  const [year, teamChar, no, topic, place, ...rest] = parts;
  const kind = rest.join('_');
  if (!/^\d{3}$/.test(year) || !TEAM_CHARS[teamChar]) return null;
  if (!/活動流程|教案/.test(kind)) return null;
  return {
    group,
    year: Number(year),
    team: TEAM_CHARS[teamChar],
    no: Number(no) || null,
    topic,
    place,
    kind: kind.includes('教案') ? '教案' : '活動流程',
  };
}

export async function getResources() {
  const root = process.env.DRIVE_FOLDER_RESOURCES;
  if (!key() || !root) return { configured: false, items: [] };
  try {
    const files = await walk(root, 3);
    const items = files
      .map((f) => {
        const meta = parseResourceName(f.name);
        if (!meta) return null;
        return {
          id: f.id,
          name: f.name,
          url: f.webViewLink || `https://drive.google.com/file/d/${f.id}/view`,
          date: f.createdTime.slice(0, 10),
          external: meta.group !== '宜一',
          ...meta,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.year - a.year || (b.no || 0) - (a.no || 0));
    return { configured: true, items };
  } catch (e) {
    console.error(e);
    return { configured: true, error: true, items: [] };
  }
}
