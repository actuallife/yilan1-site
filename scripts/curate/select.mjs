// 從一本相簿挑出精華照片
// 1. 去重複：外觀幾乎相同的照片（連拍、重複上傳）只留畫質最好的一張
// 2. 評分：清晰度、有沒有拍到人臉、人臉大小、曝光、對比、色彩
// 3. 挑選：依分數挑，但避開彼此相似、或同一時段已經挑過的照片，讓精華涵蓋整個活動
import { hamming, colorDist } from './features.mjs';

export const isDuplicate = (a, b, hd = hamming(a.h, b.h)) => hd <= 72 || (hd <= 88 && colorDist(a.c, b.c) <= 10);
const isAlike = (a, b, hd = hamming(a.h, b.h)) => hd <= 92 && colorDist(a.c, b.c) <= 14;

// 精華張數：約為總張數平方根的 2 倍，最少 8 張、最多 30 張
export const targetCount = (n) => Math.min(n, Math.max(8, Math.min(30, Math.round(2 * Math.sqrt(n)))));

function ranks(list, key) {
  const sorted = [...list].sort((a, b) => a.f[key] - b.f[key]);
  const r = new Map();
  sorted.forEach((x, i) => r.set(x.id, list.length > 1 ? i / (list.length - 1) : 0.5));
  return r;
}

export function score(list) {
  const sharp = ranks(list, 'sharp');
  const color = ranks(list, 'color');
  const contrast = ranks(list, 'contrast');
  for (const x of list) {
    const f = x.f;
    let s = 0.35 * sharp.get(x.id) + 0.1 * color.get(x.id) + 0.1 * contrast.get(x.id);
    if (f.faces >= 1) s += 0.3 + 0.15 * Math.min(f.face / 30, 1);
    if (f.faces >= 5) s += 0.08;
    if (f.mean < 45 || f.mean > 220) s -= 0.3;
    if (f.clip > 0.15) s -= 0.2;
    if (f.sharp < 150) s -= 0.3; // 明顯模糊
    x.score = Math.round(s * 1000) / 1000;
  }
  return list;
}

// items: [{ id, n, f }]（依檔名排序，大致等於拍攝順序）；回傳精華照片 id（依原順序）
export function selectHighlights(items, { pin = new Set(), drop = new Set() } = {}) {
  // 可能是躺著的照片（u）不選，除非手動指定
  const list = score(items.filter((x) => x.f && !drop.has(x.id) && (!x.f.u || pin.has(x.id))).map((x, i) => ({ ...x, pos: i })));
  // 去重複：依分數由高到低，跟已保留的照片太像就捨棄
  const kept = [];
  for (const x of [...list].sort((a, b) => b.score - a.score)) {
    if (!kept.some((k) => isDuplicate(k.f, x.f))) kept.push(x);
  }
  const want = targetCount(kept.length);
  const picked = list.filter((x) => pin.has(x.id));
  const window = Math.max(2, list.length / want / 2);
  const pool = kept.filter((x) => !pin.has(x.id));
  while (picked.length < want && pool.length) {
    let best = -1, bestVal = -Infinity;
    pool.forEach((x, i) => {
      // 與已選照片相似、或拍攝時段太接近就扣分
      let pen = 0;
      for (const p of picked) {
        if (isAlike(p.f, x.f)) pen += 0.35;
        if (p.f.faces >= 8 && x.f.faces >= 8) pen += 0.3; // 大合照留一兩張就好
        if (Math.abs(p.pos - x.pos) <= window) pen += 0.2;
      }
      const v = x.score - pen;
      if (v > bestVal) { bestVal = v; best = i; }
    });
    picked.push(pool.splice(best, 1)[0]);
  }
  return { ids: picked.sort((a, b) => a.pos - b.pos).map((x) => x.id), unique: kept.length, scored: list };
}
