// 挑選每本相簿的精華照片，存成 data/photo-highlights.json（網站只顯示精華）
// - 照片特徵存在 data/photo-features.json，只有新照片需要下載縮圖分析
// - 想手動調整：編輯 data/photo-picks.txt（+ 一定要放、- 一定不要放）
// 用法：cd scripts/curate && npm ci && node curate.mjs
import fs from 'node:fs';
import { features, FEATURE_VERSION } from './features.mjs';
import { selectHighlights } from './select.mjs';

const DATA = new URL('../../data/', import.meta.url);
const read = (name, fallback) => (fs.existsSync(new URL(name, DATA)) ? fs.readFileSync(new URL(name, DATA), 'utf8') : fallback);
const index = JSON.parse(read('photos-index.json'));
const cacheFile = new URL('photo-features.json', DATA);
let cache = JSON.parse(read('photo-features.json', 'null')) || { version: FEATURE_VERSION, photos: {} };
if (cache.version !== FEATURE_VERSION) cache = { version: FEATURE_VERSION, photos: {} };

// 手動調整清單：每行「+ 連結或ID」或「- 連結或ID」
const pin = new Set();
const drop = new Set();
for (const line of read('photo-picks.txt', '').split('\n')) {
  const m = line.replace(/#.*/, '').trim().match(/^([+-])\s*(?:.*?\/d\/|.*?[?&]id=)?([\w-]{20,})/);
  if (m) (m[1] === '+' ? pin : drop).add(m[2]);
}

const photos = index.albums.flatMap((a) => a.items.filter((i) => !i.v));
const live = new Set(photos.map((p) => p.id));
for (const id of Object.keys(cache.photos)) if (!live.has(id)) delete cache.photos[id];
const todo = photos.filter((p) => !(p.id in cache.photos));
console.log(`照片 ${photos.length} 張，需要分析 ${todo.length} 張`);

const save = () => {
  const ids = Object.keys(cache.photos).sort();
  const lines = ids.map((id) => `${JSON.stringify(id)}:${JSON.stringify(cache.photos[id])}`);
  fs.writeFileSync(cacheFile, `{"version":${cache.version},"photos":{\n${lines.join(',\n')}\n}}\n`);
};

let k = 0, done = 0, failed = 0;
const started = Date.now();
await Promise.all(
  Array.from({ length: 8 }, async () => {
    while (k < todo.length) {
      const p = todo[k++];
      const f = await features(p.id);
      if (f) cache.photos[p.id] = f;
      else failed++;
      if (++done % 200 === 0) {
        save();
        console.log(`  已分析 ${done}/${todo.length}（${Math.round((Date.now() - started) / 1000)} 秒）`);
      }
    }
  }),
);
save();
if (failed) console.warn(`有 ${failed} 張照片的縮圖讀不到，下次再試`);

const out = {};
for (const a of index.albums) {
  const items = a.items.filter((i) => !i.v).map((i) => ({ id: i.id, n: i.n, f: cache.photos[i.id] }));
  const { ids, unique, scored } = selectHighlights(items, { pin, drop });
  const best = scored.filter((x) => ids.includes(x.id)).sort((x, y) => y.score - x.score);
  // 封面：分數最高、有人臉的照片
  const cover = best.find((x) => x.f.faces) || best[0];
  out[a.id] = {
    unique,
    cover: cover?.id || null,
    picks: ids,
  };
}
const text = `{\n${Object.entries(out).map(([id, v]) => `${JSON.stringify(id)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`;
fs.writeFileSync(new URL('photo-highlights.json', DATA), text);
const picked = Object.values(out).reduce((n, v) => n + v.picks.length, 0);
console.log(`精華：${index.albums.length} 本相簿共挑出 ${picked} 張（原有 ${photos.length} 張）`);
