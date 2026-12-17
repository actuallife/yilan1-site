// 同步「北區親子團～教案、流程、行事曆～大寶庫」（公開的 Google Drive 資料夾），存成 data/north-index.json
// 資料夾清單在 data/north-folders.txt；用法：node scripts/sync-north.mjs
// 由 GitHub Actions 每天執行；內容有變動才會寫檔
import fs from 'node:fs';
import { listFolder, walk } from './drive-embed.mjs';

const OUT = new URL('../data/north-index.json', import.meta.url);
const LIST = new URL('../data/north-folders.txt', import.meta.url);
const KINDS = ['教案', '流程', '行事曆', '範本'];

const sources = fs
  .readFileSync(LIST, 'utf8')
  .split('\n')
  .map((l) => l.replace(/#.*/, '').trim())
  .filter(Boolean)
  .map((l) => {
    const [kind, ref] = l.split(/\s+/);
    const id = ref?.match(/folders\/([\w-]+)/)?.[1] || ref?.match(/id=([\w-]+)/)?.[1] || ref;
    if (!KINDS.includes(kind) || !/^[\w-]{20,}$/.test(id || '')) throw new Error(`north-folders.txt 這行看不懂：${l}`);
    return { kind, id };
  });

// 不要的檔案與資料夾：系統檔、標明刪除或重複勿用的
const SKIP_FILE = /^\.DS_Store$|^desktop\.ini$|錯的要刪|^~\$/i;
const SKIP_PATH = /重複勿使用|勿使用/;

const files = [];
const themes = {};
let folders = 0;
// 學年度主題取自資料夾名稱，例如「115學年度_環境守護 從心出發…」
const noteTheme = (path) => {
  for (const seg of path) {
    const m = seg.replace(/^[（(][^）)]*[）)]\s*/, '').match(/^(\d{3})\s*學年度?[_\s-]+(.+)$/);
    if (m && !/^(流程|教案)$/.test(m[2].trim())) themes[m[1]] ||= m[2].trim();
  }
};
for (const src of sources) {
  const add = (path, list) => {
    for (const e of list.entries) {
      if (e.folder || SKIP_FILE.test(e.name) || path.some((p) => SKIP_PATH.test(p))) continue;
      files.push({ id: e.id, name: e.name, url: `https://drive.google.com/file/d/${e.id}/view`, path, k: src.kind });
    }
  };
  if (src.kind === '範本') {
    const list = await listFolder(src.id);
    folders++;
    if (!list) throw new Error(`無法讀取資料夾 ${src.id}`);
    add([], list);
    continue;
  }
  let denied = 0;
  folders += await walk([src.id], (f, list) => {
    noteTheme(f.path);
    if (list) add(f.path, list);
    else denied++;
  });
  if (denied) console.warn(`${src.kind} ${src.id}：${denied} 個資料夾無法讀取`);
}

// 去除重複：同類型、同檔名只留第一份（新位置排在前面）。沒有團代碼的通用檔名，要連所在資料夾一起比
const seen = new Set();
const unique = files.filter((f) => {
  const name = f.name.normalize('NFKC').trim().toLowerCase();
  const key = /^[a-z]{2,3}\d{2}/.test(name) ? `${f.k}|${name}` : `${f.k}|${f.path.at(-1) || ''}|${name}`;
  if (seen.has(key) || seen.has(f.id)) return false;
  seen.add(key);
  seen.add(f.id);
  return true;
});

unique.sort((a, b) => a.k.localeCompare(b.k) || a.path.join('/').localeCompare(b.path.join('/')) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;

// 防呆：讀到的檔案數驟減（例如 Google 改版），就不覆蓋原本的資料
if (previous && unique.length < previous.files.length * 0.5) {
  console.error(`檔案數從 ${previous.files.length} 降到 ${unique.length}，可能讀取失敗，不更新。`);
  process.exit(1);
}

const data = { sources, folders, themes, files: unique };
const count = Object.entries(Object.groupBy(unique, (f) => f.k)).map(([k, v]) => `${k} ${v.length}`).join('、');
if (previous && JSON.stringify(previous) === JSON.stringify(data)) {
  console.log(`沒有變動（${folders} 個資料夾，${count}）`);
} else {
  fs.writeFileSync(OUT, JSON.stringify(data).replace(/\},\{/g, '},\n{') + '\n');
  console.log(`已更新：${folders} 個資料夾，${count}（去重前 ${files.length}，原本 ${previous?.files.length ?? 0}）`);
}
