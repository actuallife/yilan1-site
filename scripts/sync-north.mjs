// 讀取北區親子團教案區（公開的 Google Drive 資料夾頁面），把檔案清單存成 data/north-index.json
// 用法：node scripts/sync-north.mjs [資料夾ID,資料夾ID…]
// 由 GitHub Actions 每天執行；內容有變動才會寫檔
import fs from 'node:fs';

const OUT = new URL('../data/north-index.json', import.meta.url);
const DEFAULT_ROOT = '1b0kvdeLICqbfIsyW96dDGhh40nCKTV3x';
const roots = (process.argv[2] || process.env.DRIVE_FOLDER_NORTH || DEFAULT_ROOT).split(',').map((s) => s.trim()).filter(Boolean);

const ENTRY = /<div class="flip-entry" id="entry-([\w-]+)".*?<a href="([^"]+)".*?flip-entry-title">([^<]*)</gs;
const unescape = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

async function listFolder(id) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { signal: AbortSignal.timeout(30000) });
      if (res.ok) return [...(await res.text()).matchAll(ENTRY)].map(([, eid, href, name]) => ({ id: eid, href: unescape(href), name: unescape(name).trim() }));
      if (res.status === 404) return null;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
  }
  throw new Error(`無法讀取資料夾 ${id}`);
}

const files = [];
let folders = 0;
let queue = roots.map((id) => ({ id, path: [] }));
while (queue.length) {
  const next = [];
  // 一次讀 4 個資料夾，避免對 Google 造成負擔
  for (let i = 0; i < queue.length; i += 4) {
    const batch = queue.slice(i, i + 4);
    const lists = await Promise.all(batch.map((f) => listFolder(f.id)));
    batch.forEach((f, j) => {
      folders++;
      for (const e of lists[j] || []) {
        if (e.href.includes('/folders/')) next.push({ id: e.id, path: [...f.path, e.name] });
        else files.push({ id: e.id, name: e.name, url: e.href.replace(/[?&]usp=drive_web$/, ''), path: f.path });
      }
    });
  }
  queue = next;
}

files.sort((a, b) => a.path.join('/').localeCompare(b.path.join('/')) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;

// 防呆：讀到的檔案數驟減（例如 Google 改版），就不覆蓋原本的資料
if (previous && files.length < previous.files.length * 0.5) {
  console.error(`檔案數從 ${previous.files.length} 降到 ${files.length}，可能讀取失敗，不更新。`);
  process.exit(1);
}

const data = { roots, folders, files };
const text = JSON.stringify(data, null, 0).replace(/\},\{/g, '},\n{') + '\n';
if (previous && JSON.stringify(previous) === JSON.stringify(data)) {
  console.log(`沒有變動（${folders} 個資料夾、${files.length} 個檔案）`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`已更新：${folders} 個資料夾、${files.length} 個檔案（原本 ${previous?.files.length ?? 0}）`);
}
