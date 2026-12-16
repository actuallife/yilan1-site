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

// 團代碼寫法不一（TP07／TPE07、TY01／TYN01、HU01／HUN01），取前兩個字母＋數字比對
export const codeKey = (code) => (code ? code.slice(0, 2).toUpperCase() + code.replace(/^[A-Za-z]+/, '') : null);

const SEP = '[\\s_\\-－—:：、.＿ˍ]';

/** 從檔名解析代碼與標題 */
export function parseNorthFile(filename) {
  const base = filename.normalize('NFKC').replace(DOC_EXT, '').trim();
  // 團代碼（2～3 字母＋2 位數）＋分團字母＋民國年（3 位）＋月份（2 位，舊檔可能沒有）
  const code = base.match(/^([A-Za-z]{2,3}\d{2})[\s_]*([A-Ea-e])[\s_]*(\d{3})(\d{2})?/);
  const rest = code ? base.slice(code[0].length) : base;
  let kind = '教案';
  if (/流程/.test(rest) && !/教案/.test(rest)) kind = '活動流程';
  else if (/回饋|檢討|成果|紀錄|記錄/.test(rest) && !/教案/.test(rest)) kind = '紀錄';
  const title = rest
    .replace(new RegExp(`(團集會)?(教案|活動流程表?|流程表?)`, 'g'), ' ')
    .replace(new RegExp(`${SEP}*\\d{6,8}${SEP}*(送出|定稿|修正)?\\S*版?$`), '')
    .replace(new RegExp(`${SEP}+\\d{4,6}$`), '')
    .replace(/(送出版|定稿|修正版|final)$/i, '')
    .replace(new RegExp(`${SEP}*(小?蟻團?|炫?蜂團?|奔?鹿團?|翔?鷹團?|育成會?)$`), '')
    .replace(/^[\s_\-－—:：、.＿ˍ]+|[\s_\-－—:：、.＿ˍ]+$/g, '')
    // 開頭重複的團名、分團名、「第N次」
    .replace(/^([\u4e00-\u9fff][一二三四五六七八九十]團?)?[A-E]?[\s\-]*(小?蟻團?|炫?蜂團?|奔?鹿團?|翔?鷹團?|育成會?)?[\s\-]*(第\d+次)?[\s\-・_＿ˍ]*/, '')
    .replace(/\s*[_＿ˍ]\s*|\s{2,}/g, '・')
    .replace(/・{2,}/g, '・')
    .trim();
  const y = code ? Number(code[3]) : null;
  const month = code && code[4] ? Number(code[4]) : null;
  const validMonth = month >= 1 && month <= 12;
  return {
    code: code ? code[1].toUpperCase() : null,
    codeTeam: code ? TEAM_LETTERS[code[2].toUpperCase()] || null : null,
    // 檔名年份是民國年；8 月以後屬於當年學年度
    schoolYear: y ? (validMonth && month < 8 ? y - 1 : y) : null,
    ym: validMonth ? `${y + 1911}-${String(month).padStart(2, '0')}` : null,
    kind,
    title: title || (code ? `團集會${kind}` : base),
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
    else if (team && /^[\u4e00-\u9fff][一二三四五六七八九十]{1,2}$/.test(seg.trim())) group = `${seg.trim()}團`;
  }
  const meta = parseNorthFile(file.name);
  return {
    id: file.id,
    name: file.name,
    url: file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`,
    updated: (file.modifiedTime || file.createdTime || '').slice(0, 10),
    year: year ?? meta.schoolYear,
    theme,
    team: team || meta.codeTeam,
    group: group || groupFromName(file.name),
    code: meta.code,
    kind: meta.kind,
    title: meta.title,
    ym: meta.ym,
    path: path.join(' / '),
  };
}

/** 沒有團資料夾的檔案，用其他檔案「團資料夾 ↔ 團代碼」的對應補上團名 */
export function fillGroups(items) {
  const votes = {};
  for (const i of items) {
    const k = codeKey(i.code);
    if (k && i.group) (votes[k] ||= {})[i.group] = (votes[k][i.group] || 0) + 1;
  }
  const best = Object.fromEntries(Object.entries(votes).map(([k, v]) => [k, Object.entries(v).sort((a, b) => b[1] - a[1])[0][0]]));
  return items.map((i) => (i.group ? i : { ...i, group: best[codeKey(i.code)] || '未標團別' }));
}

/* ── 讀取：一層一層往下，多個資料夾合併成一次查詢，減少 API 呼叫 ── */
class DriveError extends Error {
  constructor(status, reason) {
    super(`Drive API ${status}${reason ? `：${reason}` : ''}`);
    this.status = status;
  }
}

async function query(q, key) {
  const fields = encodeURIComponent('nextPageToken,files(id,name,mimeType,parents,createdTime,modifiedTime,webViewLink)');
  const out = [];
  let pageToken = '';
  do {
    const url = `https://www.googleapis.com/drive/v3/files?q=${encodeURIComponent(q)}&fields=${fields}&pageSize=1000&key=${key}${pageToken ? `&pageToken=${pageToken}` : ''}`;
    const res = await fetch(url, { next: { revalidate: 3600, tags: ['drive', 'north'] } });
    if (!res.ok) {
      const body = await res.json().catch(() => null);
      const reason = (body?.error?.message || '').replace(/key=[\w-]+/g, 'key=…').slice(0, 200);
      throw new DriveError(res.status, reason);
    }
    const data = await res.json();
    out.push(...data.files);
    pageToken = data.nextPageToken;
  } while (pageToken);
  return out;
}

// 同時進行的請求數上限
async function pool(tasks, limit = 6) {
  const results = [];
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, tasks.length) }, async () => {
      while (next < tasks.length) {
        const i = next++;
        results[i] = await tasks[i]();
      }
    }),
  );
  return results.flat();
}

let batchOk = true; // 合併查詢被拒（400）時，改為一次查一個資料夾

async function listMany(parentIds, key) {
  const one = (id) => () => query(`'${id}' in parents and trashed = false`, key);
  if (batchOk) {
    const BATCH = 20;
    const groups = [];
    for (let i = 0; i < parentIds.length; i += BATCH) groups.push(parentIds.slice(i, i + BATCH));
    try {
      return await pool(groups.map((ids) => () => query(`(${ids.map((id) => `'${id}' in parents`).join(' or ')}) and trashed = false`, key)));
    } catch (e) {
      if (e.status !== 400 || parentIds.length === 1) throw e;
      batchOk = false;
    }
  }
  return pool(parentIds.map(one));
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
    const filled = fillGroups(items);
    filled.sort((a, b) => (b.year || 0) - (a.year || 0) || (b.ym || '').localeCompare(a.ym || '') || a.title.localeCompare(b.title, 'zh-Hant'));
    return { configured: true, items: filled };
  } catch (e) {
    console.error('北區教案區讀取失敗', e);
    return { configured: true, error: true, errorDetail: e.message, items: [] };
  }
}
