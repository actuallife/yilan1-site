import index from '@/data/north-index.json';

// 北區親子團～教案、流程、行事曆～大寶庫（荒野北區共用 Google Drive，資料夾清單見 data/north-folders.txt）
// 教案：學年度資料夾 / 分團資料夾（A小蟻、B炫蜂…）/ 團資料夾（宜一團、花一團…）/ 檔案
// 流程：西元年資料夾（2019年）/ 月份（九月）/ 團資料夾，或 115學年度 流程 / A蟻 流程 / 宜一 / 檔案
// 行事曆：各團資料夾（宜一_ILA01）或 115學年度 資料夾
// 檔名多為：ILA01B11504團集會教案-星光守護者.docx（團代碼 + 分團字母 + 民國年 + 月份 + 標題）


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
// 行事曆檔名常省略「團」：115學年度北一行事曆
const REGION_GROUP = /(北|桃|宜|花|新|基|竹|苗|中|南)([一二三四五六七八九十]{1,2})團?/;

// 團資料夾：北七團、北五、宜一團(因疫停)、宜一_ILA01
function groupFromFolder(seg) {
  const clean = seg.trim().replace(/\s*[（(].*$/, '');
  const m = clean.match(/^([\u4e00-\u9fff][一二三四五六七八九十]{1,2})團?(_[A-Za-z]+\d+)?$/);
  return m ? `${m[1]}團` : null;
}

const NOW_YM = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 7);
const CN_MONTH = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];
function monthFromFolder(seg) {
  const m = seg.trim().match(/^(\d{1,2})月$/);
  if (m) return Number(m[1]);
  const i = CN_MONTH.indexOf(seg.trim().replace(/月$/, ''));
  return /月$/.test(seg.trim()) && i >= 0 ? i + 1 : null;
}

// 團代碼寫法不一（TP07／TPE07、TY01／TYN01、HU01／HUN01），取前兩個字母＋數字比對
export const codeKey = (code) => (code ? code.slice(0, 2).toUpperCase() + code.replace(/^[A-Za-z]+/, '') : null);

const SEP = '[\\s_\\-－—:：、.＿ˍ]';

// 檔名沒有代碼時，從字面判斷分團（「202111月活動流程-育成」）
const TEAM_NAME_WORDS = [['parents', /育成/], ['ant', /小蟻|蟻團/], ['bee', /炫蜂|蜂團/], ['deer', /奔鹿|鹿團/], ['eagle', /翔鷹|鷹團/]];
function teamFromWords(name) {
  const hits = TEAM_NAME_WORDS.filter(([, re]) => re.test(name));
  return hits.length === 1 ? hits[0][0] : null;
}

/** 從檔名解析代碼與標題 */
export function parseNorthFile(filename) {
  // 團代碼裡把數字 0 打成字母 O（TPEO4）的也接受
  const base = filename.normalize('NFKC').replace(DOC_EXT, '').trim().replace(/^([A-Za-z]{2,3})[Oo](\d)/, '$10$2');
  // 團代碼（2～3 字母＋2 位數）＋分團字母＋民國年（3 位）＋月份（2 位，舊檔可能沒有）
  // 也接受 TPE1A11604（團號一位數）、TY02B蜂11010（字母後多寫分團名）
  const code = base.match(/^([A-Za-z]{2,3}\d{1,2})[\s_]*([A-Ea-e])[\s_]*[蟻蜂鹿鷹育]?[\s_]*(\d{3})(\d{2})?/);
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
  // 民國年不合理（例如 0524、03113 這類漏寫年份的檔名）就不採用
  const y = code && Number(code[3]) >= 100 ? Number(code[3]) : null;
  const month = code && code[4] ? Number(code[4]) : null;
  const validMonth = y !== null && month >= 1 && month <= 12;
  return {
    code: code ? code[1].toUpperCase().replace(/^([A-Z]+)(\d)$/, '$10$2') : null,
    codeTeam: (code && TEAM_LETTERS[code[2].toUpperCase()]) || teamFromWords(base),
    // 檔名年份是民國年；8 月以後屬於當年學年度
    schoolYear: y ? (validMonth && month < 8 ? y - 1 : y) : null,
    ym: validMonth ? `${y + 1911}-${String(month).padStart(2, '0')}` : null,
    kind,
    title: title || (code ? `團集會${kind}` : base),
  };
}

/** 依資料夾路徑與檔名，整理成一筆資源。source 是 north-folders.txt 的類型（教案、流程、行事曆、範本） */
export function toNorthItem(file, path, source = '教案') {
  let year = null;
  let theme = '';
  let team = null;
  let group = null;
  let calYear = null;
  let month = null;
  for (const seg of path) {
    if (year === null && yearFromFolder(seg) !== null) {
      year = yearFromFolder(seg);
      theme = themeFromFolder(seg).replace(/^(流程|教案)$|^\(.*$/, '');
    } else if (/^\d{4}年$/.test(seg.trim())) calYear = Number(seg.trim().slice(0, 4));
    else if (monthFromFolder(seg)) month = monthFromFolder(seg);
    else if (!team && teamFromFolder(seg)) team = teamFromFolder(seg);
    else if (groupFromFolder(seg)) group = groupFromFolder(seg);
  }
  const meta = parseNorthFile(file.name);
  let kind = meta.kind;
  if (source === '流程') kind = /教案/.test(file.name) && !/流程/.test(file.name) ? '教案' : '活動流程';
  if (source === '行事曆') kind = '行事曆';
  if (source === '範本') kind = '範本';

  let title = meta.title;
  let ym = meta.ym;
  // 流程資料夾以西元年／月份分類：月份 8 月以後屬於當年學年度
  // 檔名代碼和資料夾差一年以上、或寫成未來的月份，以資料夾為準
  if (calYear && month) {
    const folderYm = `${calYear}-${String(month).padStart(2, '0')}`;
    const gap = ym ? Math.abs((+ym.slice(0, 4) - calYear) * 12 + (+ym.slice(5) - month)) : 99;
    if (!ym || gap >= 12 || ym > NOW_YM) {
      ym = folderYm;
      year = year ?? calYear - 1911 - (month < 8 ? 1 : 0);
    } else year ??= meta.schoolYear;
  }
  if (kind === '行事曆') {
    // 檔名：TPE01113_113年度行事曆、115學年度北一行事曆
    const nfkc = file.name.normalize('NFKC');
    const y = nfkc.match(/^[A-Za-z]{2,3}\d{2}(\d{3})/)?.[1] || nfkc.match(/(\d{3})\s*(學)?年/)?.[1];
    year ??= y ? Number(y) : null;
    const g = group || groupFromName(file.name) || (nfkc.match(REGION_GROUP) && `${nfkc.match(REGION_GROUP)[1]}${nfkc.match(REGION_GROUP)[2]}團`);
    group = g;
    title = `${year ? `${year} 學年度` : ''}${g || ''}行事曆`;
    const extra = /鷹團/.test(file.name) ? '（翔鷹團）' : /分工/.test(file.name) ? '及分工表' : '';
    title += extra;
    ym = null;
  }
  if (kind === '範本') {
    group = '北區共用';
    title = file.name.normalize('NFKC').replace(DOC_EXT, '').replace(/_+/g, ' ').trim();
  }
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
    kind,
    title,
    ym,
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

/* ── 讀取：GitHub Actions 每天把公開資料夾的檔案清單存到 data/north-index.json ──
   （北區資料夾是 2019 年建立的舊式連結分享，Drive API 金鑰無法讀取，所以改讀公開頁面的快照） */

const IMAGE = /\.(jpe?g|png|gif|heic|webp|mp4|mov)$/i;

export async function getNorthResources() {
  // 行事曆常是圖片檔，其他類型只收文件
  const docs = index.files.filter((f) => (f.k === '行事曆' ? !/\.(txt|url)$/i.test(f.name) : !IMAGE.test(f.name) && (DOC_EXT.test(f.name) || !/\.\w{2,4}$/.test(f.name))));
  const items = fillGroups(docs.map((f) => toNorthItem({ id: f.id, name: f.name, webViewLink: f.url }, f.path, f.k)));
  items.sort((a, b) => (b.year || 0) - (a.year || 0) || (b.ym || '').localeCompare(a.ym || '') || a.title.localeCompare(b.title, 'zh-Hant'));
  return { configured: true, items, folders: index.folders, themes: index.themes || {} };
}
