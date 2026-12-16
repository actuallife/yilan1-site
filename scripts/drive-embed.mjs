// 讀取公開（知道連結即可檢視）的 Google Drive 資料夾頁面，不需要 API 金鑰
const SPLIT = '<div class="flip-entry" id="entry-';
const ENTRY = /^([\w-]+)".*?<a href="([^"]+)".*?flip-entry-title">([^<]*)</s;
const TYPE = /flip-entry-list-icon"><img src="[^"]*\/type\/([^"]+)"/;
const TITLE = /<title>([^<]*)<\/title>/;

export const unescape = (s) =>
  s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(n));

// 回傳 { title, entries: [{ id, href, name, type, folder }] }；資料夾不存在或未公開回傳 null
export async function listFolder(id) {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(`https://drive.google.com/embeddedfolderview?id=${id}`, { signal: AbortSignal.timeout(30000) });
      if (res.ok) {
        const html = await res.text();
        return {
          title: unescape(html.match(TITLE)?.[1] || '').trim(),
          entries: html.split(SPLIT).slice(1).flatMap((chunk) => {
            const m = chunk.match(ENTRY);
            if (!m) return [];
            const [, eid, href, name] = m;
            return [{ id: eid, href: unescape(href), name: unescape(name).trim(), type: chunk.match(TYPE)?.[1] || '', folder: href.includes('/folders/') }];
          }),
        };
      }
      if (res.status === 404 || res.status === 401 || res.status === 403) return null;
    } catch {}
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
  }
  throw new Error(`無法讀取資料夾 ${id}`);
}

// 廣度優先走訪，一次讀 4 個資料夾，避免對 Google 造成負擔
export async function walk(roots, onFolder) {
  let queue = roots.map((id) => ({ id, path: [] }));
  let count = 0;
  while (queue.length) {
    const next = [];
    for (let i = 0; i < queue.length; i += 4) {
      const batch = queue.slice(i, i + 4);
      const lists = await Promise.all(batch.map((f) => listFolder(f.id)));
      batch.forEach((f, j) => {
        count++;
        const list = lists[j];
        onFolder(f, list);
        for (const e of list?.entries || []) if (e.folder) next.push({ id: e.id, path: [...f.path, e.name], root: f.root ?? f.id });
      });
    }
    queue = next;
  }
  return count;
}
