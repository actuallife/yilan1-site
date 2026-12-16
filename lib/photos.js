import index from '@/data/photos-index.json';
import highlights from '@/data/photo-highlights.json';

// 團集會照片（宜一團共用雲端硬碟中「知道連結即可檢視」的月份資料夾）
// 結構：月份資料夾（115年8月相見歡）/ 相簿資料夾（0809蟻團活動、1213-14鷹團新竹聯團）/ 照片（可再有小隊子資料夾）
// 由 scripts/sync-photos.mjs 每天同步成 data/photos-index.json
// 網站只顯示精華：scripts/curate 去除重複、相似照片後挑出的照片（data/photo-highlights.json），完整照片請到 Google Drive 看

const TEAM_WORDS = [
  ['ant', /蟻/],
  ['bee', /蜂/],
  ['deer', /鹿/],
  ['eagle', /鷹/],
  ['parents', /育成|育/],
];

export const thumb = (id, w = 600) => `https://drive.google.com/thumbnail?id=${id}&sz=w${w}`;
const pad = (n) => String(n).padStart(2, '0');

export function teamFromAlbum(name) {
  for (const [slug, re] of TEAM_WORDS) if (re.test(name)) return slug;
  return 'all';
}

// 「115年8月相見歡」→ { year: 2026, month: 8, theme: '相見歡' }
export function parseMonthFolder(title) {
  const m = String(title).match(/(\d{3})\s*年\s*(\d{1,2})\s*月\s*(.*)$/);
  if (!m) return { year: null, month: null, theme: String(title).trim() };
  return { year: Number(m[1]) + 1911, month: Number(m[2]), theme: m[3].replace(/^[\s_\-－・]+/, '').trim() };
}

// 「1213-14鷹團新竹聯團」→ { date: '2026-12-13', endDate: '2026-12-14', title: '鷹團新竹聯團' }
export function parseAlbumName(name, { year, month }) {
  const m = String(name).match(/^\s*(\d{2})(\d{2})(?:\s*[-~～－]\s*(?:(\d{2})(?=\d{2}))?(\d{2}))?[\s_\-－・]*(.*)$/);
  const ym = year && month ? `${year}-${pad(month)}` : null;
  if (!m || !year) return { date: null, month: ym, endDate: null, title: String(name).trim() };
  const [, mm, dd, em, ed, rest] = m;
  // 學年度跨年：1 月資料夾裡的 12 月相簿屬於前一年，反之亦然
  let y = year;
  if (month && Number(mm) - month > 6) y -= 1;
  if (month && month - Number(mm) > 6) y += 1;
  const date = `${y}-${mm}-${dd}`;
  const endDate = ed ? `${y}-${em || mm}-${ed}` : null;
  return { date, endDate, month: date.slice(0, 7), title: rest.trim() || String(name).trim() };
}

function build() {
  const months = new Map(index.months.map((m) => [m.id, { ...m, ...parseMonthFolder(m.title) }]));
  return index.albums.map((a) => {
    const mon = months.get(a.month) || { year: null, month: null, theme: '' };
    const parsed = parseAlbumName(a.name, mon);
    const photos = a.items.filter((i) => !i.v);
    const videos = a.items.filter((i) => i.v);
    const h = highlights[a.id];
    // 還沒挑過精華的新相簿，先顯示前 30 張
    const picks = (h ? h.picks : photos.slice(0, 30).map((p) => p.id)).map((id) => ({ id }));
    const coverPick = (h && picks.find((p) => p.id === h.cover)) || picks[0];
    return {
      id: a.id,
      name: a.name,
      title: parsed.title,
      date: parsed.date,
      endDate: parsed.endDate,
      month: parsed.month,
      theme: mon.theme,
      team: teamFromAlbum(a.name),
      count: a.items.length,
      photos: photos.length,
      videos: videos.length,
      unique: h?.unique ?? photos.length,
      picked: picks.length,
      cover: coverPick ? thumb(coverPick.id, 640) : null,
      url: `https://drive.google.com/drive/folders/${a.id}`,
      items: [...picks, ...videos.map((v) => ({ id: v.id, video: true }))],
    };
  });
}

let cache;
export function getAlbums() {
  cache ||= build().sort((x, y) => (y.date || y.month || '').localeCompare(x.date || x.month || '') || x.name.localeCompare(y.name, 'zh-Hant'));
  return cache;
}

// 不含照片清單，給列表頁用；指定分團時也包含全團、聯團的相簿
export function albumSummaries(team) {
  return getAlbums()
    .filter((a) => !team || a.team === team || a.team === 'all')
    .map(({ items, ...rest }) => rest);
}

export function getAlbumById(id) {
  const a = getAlbums().find((x) => x.id === id);
  if (!a) return null;
  return {
    ...a,
    items: a.items.map((i) => ({
      id: i.id,
      video: !!i.video,
      src: thumb(i.id, 600), // 至少 600px：較小的縮圖 Drive 不會轉正直拍照片
      full: thumb(i.id, 2000),
      view: `https://drive.google.com/file/d/${i.id}/view`,
    })),
  };
}

export function groupByMonth(albums) {
  const map = new Map();
  for (const a of albums) {
    const k = a.month || '未分類';
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(a);
  }
  return [...map].map(([month, list]) => ({ month, theme: list.find((a) => a.theme)?.theme || '', albums: list }));
}
