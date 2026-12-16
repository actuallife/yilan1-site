// 讀取團集會照片資料夾（data/photo-folders.txt 列出的公開資料夾），把相簿清單存成 data/photos-index.json
// 用法：node scripts/sync-photos.mjs
// 由 GitHub Actions 每天執行；內容有變動才會寫檔
import fs from 'node:fs';
import { walk } from './drive-embed.mjs';

const LIST = new URL('../data/photo-folders.txt', import.meta.url);
const OUT = new URL('../data/photos-index.json', import.meta.url);

const roots = [
  ...new Set(
    fs.readFileSync(LIST, 'utf8')
      .split('\n')
      .map((l) => l.replace(/#.*/, '').trim())
      .filter(Boolean)
      .map((l) => l.match(/folders\/([\w-]{10,})/)?.[1] || l.match(/[?&]id=([\w-]{10,})/)?.[1] || l.match(/^([\w-]{10,})/)?.[1])
      .filter(Boolean),
  ),
];

const months = [];
const albums = new Map();
const failed = [];
const folders = await walk(roots, (f, list) => {
  if (!list) {
    failed.push(f.path.length ? `${f.path.join('/')}（${f.id}）` : f.id);
    return;
  }
  if (!f.path.length) {
    months.push({ id: f.id, title: list.title });
    return;
  }
  // 月份資料夾底下的第一層子資料夾就是一本相簿；更深的子資料夾（例如小隊）記在照片上
  const key = `${f.root}/${f.path[0]}`;
  if (f.path.length === 1) albums.set(key, { id: f.id, month: f.root, name: f.path[0], items: [] });
  const album = albums.get(key);
  const sub = f.path.slice(1).join(' / ');
  for (const e of list.entries) {
    if (e.folder) continue;
    const video = e.type.startsWith('video/');
    if (!video && !e.type.startsWith('image/')) continue;
    album.items.push({ id: e.id, n: e.name, ...(video ? { v: 1 } : {}), ...(sub ? { s: sub } : {}) });
  }
});

if (failed.length) console.warn(`以下資料夾讀不到（可能尚未設成「知道連結的任何人都能檢視」）：\n  ${failed.join('\n  ')}`);

const byName = (a, b) => a.localeCompare(b, 'zh-Hant', { numeric: true });
const data = {
  months: months.sort((a, b) => roots.indexOf(a.id) - roots.indexOf(b.id)),
  albums: [...albums.values()]
    .map((a) => ({ ...a, items: a.items.sort((x, y) => byName(x.s || '', y.s || '') || byName(x.n, y.n) || x.id.localeCompare(y.id)) }))
    .sort((a, b) => roots.indexOf(a.month) - roots.indexOf(b.month) || byName(a.name, b.name)),
};
const total = data.albums.reduce((n, a) => n + a.items.length, 0);
const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
const prevTotal = previous ? previous.albums.reduce((n, a) => n + a.items.length, 0) : 0;

// 防呆：讀到的照片數驟減（例如 Google 改版），就不覆蓋原本的資料
if (previous && total < prevTotal * 0.5) {
  console.error(`照片數從 ${prevTotal} 降到 ${total}，可能讀取失敗，不更新。`);
  process.exit(1);
}

const text = JSON.stringify(data).replace(/\},\{"id"/g, '},\n{"id"') + '\n';
if (previous && JSON.stringify(previous) === JSON.stringify(data)) {
  console.log(`沒有變動（${data.months.length} 個月份、${data.albums.length} 本相簿、${total} 個照片與影片）`);
} else {
  fs.writeFileSync(OUT, text);
  console.log(`已更新：${data.months.length} 個月份、${data.albums.length} 本相簿、${total} 個照片與影片（原本 ${prevTotal}）`);
}
