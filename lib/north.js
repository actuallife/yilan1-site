// 北區親子團教案區（荒野北區共用 Google Drive）
// 結構：學年度資料夾 / 分團資料夾（A小蟻、B炫蜂…）/ 團資料夾（宜一團、花一團…）/ 檔案
// 檔名多為：ILA01B11504團集會教案-星光守護者.docx（團代碼 + 分團字母 + 民國年 + 月份 + 標題）

const FOLDER = 'application/vnd.google-apps.folder';
export const DEFAULT_NORTH_FOLDER = '1b0kvdeLICqbfIsyW96dDGhh40nCKTV3x';

const TEAM_WORDS = [
  ['ant', /蟻/],
  ['bee', /蜂/],
  ['deer', /鹿/],
  ['eagle', /鷹/],
  ['parents', /育成|育/],
];
// 檔名代碼裡的分團字母（A 小蟻、B 炫蜂、C 育成 已由資料夾確認；D、E 僅作備援）
const TEAM_LETTERS = { A: 'ant', B: 'bee', C: 'parents', D: 'deer', E: 'eagle' };
const DOC_EXT = /\.(docx?|pdf|odt|pptx?|xlsx?)$/i;
const DOC_MIME = /pdf|word|document|presentation|spreadsheet|opendocument/;

export function teamFromFolder(name) {
  const clean = name.replace(/^[A-Ea-eＡ-Ｅ]\s*/, '');
  for (const [slug, re] of TEAM_WORDS) if (re.test(clean)) return slug;
  return null;
}

export function yearFromFolder(name) {
  const m = name.match(/(\d{3})\s*學年/);
  return m ? Number(m[1]) : null;
}

export function themeFromFolder(name) {
  return name.replace(/^\(.*?\)\s*|^（.*?）\s*/, '').replace(/^\d{3}\s*學年度?[_\s-]*/, '').trim();
}

// 從檔名找團名，例如「北一團」「宜一團」「花一團」
const groupFromName = (name) => name.match(/([\u4e00-\u9fff][一二三四五六七八九十]{1,2}團)/)?.[1] || null;

const isGroupFolder = (name) => /團$/.test(name.trim());

/** 從檔名解析代碼與標題 */
export function parseNorthFile(filename) {
  const base = filename.replace(DOC_EXT, '').trim();
  const code = base.match(/^([A-Za-z]{3}\d{2})\s*([A-Ea-e])\s*(\d{3})(\d{2})/);
  let rest = code ? base.slice(code[0].length) : base;
  let kind = '其他';
  if (/教案/.test(rest)) kind = '教案';
  else if (/活動流程|流程/.test(rest)) kind = '活動流程';
  else if (/回饋|檢討|紀錄|記錄|成果/.test(rest)) kind = '紀錄';
  let title = rest
    .replace(/^[\s_\-－—:：、.]*/, '')
    .replace(/^(團集會)?(教案|活動流程|流程)[\s_\-－—:：、]*/, '')
    .replace(/[\s_\-－—]*\d{6,8}.*?(送出|定稿|修正|版)\S*$/, '')
    .replace(/[\s_\-－—]*(送出版|定稿|修正版|final)$/i, '')
    .trim();
  if (!title) title = base;
  const month = code ? Number(code[4]) : null;
  return {
    code: code ? code[1].toUpperCase() : null,
    codeTeam: code ? TEAM_LETTERS[code[2].toUpperCase()] || null : null,
    // 檔名年份是民國年（不是學年），配合月份換算成日期
    ym: code && month >= 1 && month <= 12 ? `${Number(code[3]) + 1911}-${String(month).padStart(2, '0')}` : null,
    kind,
    title,
  };
}

/** 依資料夾路徑與檔名，整理成一筆資源 */
export function toNorthItem(file, path) {
  let year = null;
  let theme = '';
  let team = null;
  let group = null;
  for (const seg of path) {
    if (year === null && yearFromFolder(seg) !== null) {
      year = yearFromFolder(seg);
      theme = themeFromFolder(seg);
    } else if (!team && teamFromFolder(seg)) team = teamFromFolder(seg);
    else if (isGroupFolder(seg)) group = seg.trim();
  }
  const meta = parseNorthFile(file.name);
  return {
    id: file.id,
    name: file.name,
    url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    updated: (file.modifiedTime || file.createdTime || '').slice(0, 10),
    year,
    theme,
    team: team || meta.codeTeam,
    group: group || groupFromName(file.name) || (meta.code === 'ILA01' ? '宜一團' : '未標團別'),
    kind: meta.kind,
    title: meta.title,
    ym: meta.ym,
    path: path.join(' / '),
  };
}

/* ── 讀取：一層一層往下，多個資料夾合併成一次查詢，減少 API 呼叫 ── */
async function listMany(parentIds, key) {
  const out = [];
  const BATCH = 30;
  for (let i = 0; i < parentIds.length; i += BATCH) {
    const ids = parentIds.slice(i, i + BATCH);
    const q = encodeURIComponent(`(${ids.map((id) => `'${id}' in parents`).join(' or ')}) and trashed = false`);
    const fields = encodeURIComponent('nextPageToken,files(id,name,mimeType,parents,createdTime,modifiedTime,webViewLink)');
    let pageToken = '';
    do {
      const url = `https://www.googleapis.com/drive/v3/files?q=${q}&fields=${fields}&pageSize=1000&supportsAllDrives=true&includeItemsFromAllDrives=true&key=${key}${pageToken ? `&pageToken=${pageToken}` : ''}`;
      const res = await fetch(url, { next: { revalidate: 3600, tags: ['drive', 'north'] } });
      if (!res.ok) throw new Error(`Drive API ${res.status}`);
      const data = await res.json();
      out.push(...data.files);
      pageToken = data.nextPageToken;
    } while (pageToken);
  }
  return out;
}

export async function getNorthResources() {
  const key = process.env.GOOGLE_API_KEY || process.env.GOOGLE_DRIVE_API_KEY;
  const roots = (process.env.DRIVE_FOLDER_NORTH || DEFAULT_NORTH_FOLDER).split(',').map((s) => s.trim()).filter(Boolean);
  if (!key) return { configured: false, items: [] };
  try {
    const paths = new Map(roots.map((id) => [id, []]));
    let level = roots;
    const items = [];
    for (let depth = 0; depth < 6 && level.length; depth++) {
      const children = await listMany(level, key);
      const next = [];
      for (const f of children) {
        const parent = f.parents?.find((p) => paths.has(p));
        const path = parent ? [...paths.get(parent), f.name] : [f.name];
        if (f.mimeType === FOLDER) {
          paths.set(f.id, path);
          next.push(f.id);
        } else if (DOC_EXT.test(f.name) || DOC_MIME.test(f.mimeType)) {
          items.push(toNorthItem(f, path.slice(0, -1)));
        }
      }
      level = next;
    }
    items.sort((a, b) => (b.year || 0) - (a.year || 0) || (b.ym || '').localeCompare(a.ym || '') || a.title.localeCompare(b.title, 'zh-Hant'));
    return { configured: true, items };
  } catch (e) {
    console.error(e);
    return { configured: true, error: true, items: [] };
  }
}
