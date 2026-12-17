// 從宜一團報名系統（Google Apps Script）讀取各分團孩子名單，存成 data/roster.json
// 只寫入自然名、團級、小隊與小隊導引員；本名、性別、家庭代碼等個人資料一律不寫入
// 用法：node scripts/sync-roster.mjs　由 GitHub Actions 每天執行，內容有變動才寫檔
import fs from 'node:fs';

const OUT = new URL('../data/roster.json', import.meta.url);
const GAS_URL =
  'https://script.google.com/macros/s/AKfycbyAjz68JnG9MF0dtHZQ092h1Z8edfkAceTfAtc7sbNJcguozC7xiehdr8XT8W9PQCyzDw/exec';

// 報名系統的「所屬團會」→ 網站分團代號與小隊順序
const TEAMS = {
  小蟻團: { slug: 'ant', squads: ['小黑蟻', '小黃蟻', '小綠蟻', '小紅蟻'] },
  炫蜂團: { slug: 'bee', squads: ['泥壺蜂', '虎頭蜂', '長腳蜂', '細腰蜂'] },
  奔鹿團: { slug: 'deer', squads: ['草原鹿', '森林鹿', '湖泊鹿', '高地鹿'] },
  翔鷹團: { slug: 'eagle', squads: [] },
};

async function load() {
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const res = await fetch(`${GAS_URL}?action=getInitialData`, { redirect: 'follow', signal: AbortSignal.timeout(60000) });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.members)) return data.members;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 2000 * 2 ** attempt));
  }
  throw new Error('無法讀取報名系統名單');
}

const members = await load();
const roster = {};
for (const [teamName, { slug, squads }] of Object.entries(TEAMS)) {
  const kids = members.filter((m) => m['身份'] === '小孩' && m['所屬團會'] === teamName && m['狀態'] !== '離團');
  // 擔任職務：蟻2、鹿1，或「鷹副團丨鷹3」這種兼任寫法
  const toKid = (m) => {
    const job = String(m['擔任職務'] || '');
    const lv = job.match(/[蟻蜂鹿鷹][1-3]/)?.[0] || '';
    const role = job.split(/[丨|｜]/).map((s) => s.trim()).find((s) => s && !/^[蟻蜂鹿鷹][1-3]$/.test(s) && s !== '新家庭') || '';
    return { n: String(m['自然名']).trim(), lv, ...(role ? { role: role.replace(/^[蟻蜂鹿鷹]/, '') } : {}), ...(job === '新家庭' ? { new: true } : {}) };
  };
  const byLevel = (a, b) => (b.lv || '').localeCompare(a.lv || '') || a.n.localeCompare(b.n, 'zh-Hant');
  const guidesOf = (squad) =>
    members
      .filter((m) => m['身份'] === '大人' && m['工作團隊'] === teamName && m['小隊別'] === squad && /導引員|指導員/.test(m['擔任職務']))
      .map((m) => String(m['自然名']).trim());
  if (!squads.length) {
    roster[slug] = [{ name: '', guides: [], kids: kids.map(toKid).sort(byLevel) }];
    continue;
  }
  roster[slug] = squads
    .map((s) => ({ name: s, guides: guidesOf(s), kids: kids.filter((m) => m['小隊別'] === s).map(toKid).sort(byLevel) }))
    .filter((s) => s.kids.length);
  const other = kids.filter((m) => !squads.includes(m['小隊別']));
  if (other.length) roster[slug].push({ name: '小隊待分配', guides: [], kids: other.map(toKid).sort(byLevel) });
}

const count = (r) => Object.values(r).flat().reduce((n, s) => n + s.kids.length, 0);
const previous = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : null;
// 防呆：人數驟減（例如報名系統改版或暫時讀不到）就不覆蓋
if (previous && count(roster) < count(previous.teams) * 0.5) {
  console.error(`孩子人數從 ${count(previous.teams)} 降到 ${count(roster)}，可能讀取失敗，不更新。`);
  process.exit(1);
}
const summary = Object.entries(roster).map(([k, v]) => `${k} ${v.reduce((n, s) => n + s.kids.length, 0)}`).join('、');
if (previous && JSON.stringify(previous.teams) === JSON.stringify(roster)) {
  console.log(`名單沒有變動（${summary}）`);
} else {
  const now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
  fs.writeFileSync(OUT, JSON.stringify({ updated: now, teams: roster }, null, 1) + '\n');
  console.log(`名單已更新：${summary}`);
}
