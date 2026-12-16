// 點名與報名資料儲存：Vercel KV（Upstash Redis）；本機開發未設定時改用 .data/kv.json
import 'server-only';
import { Redis } from '@upstash/redis';
import { promises as fs } from 'fs';
import path from 'path';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;

export const storeConfigured = Boolean(url && token);

let redis = null;
if (storeConfigured) redis = new Redis({ url, token });

/* ── 本機檔案備援（僅限開發） ── */
const FILE = path.join(process.cwd(), '.data', 'kv.json');
async function load() {
  try {
    return JSON.parse(await fs.readFile(FILE, 'utf8'));
  } catch {
    return {};
  }
}
async function save(db) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(db, null, 2));
}
function ensureLocalAllowed() {
  if (process.env.VERCEL) throw new Error('尚未設定 Vercel KV（KV_REST_API_URL / KV_REST_API_TOKEN）');
}

async function hset(k, field, value) {
  if (redis) return redis.hset(k, { [field]: JSON.stringify(value) });
  ensureLocalAllowed();
  const db = await load();
  db[k] = { ...(db[k] || {}), [field]: value };
  await save(db);
}
async function hdel(k, field) {
  if (redis) return redis.hdel(k, field);
  ensureLocalAllowed();
  const db = await load();
  if (db[k]) delete db[k][field];
  await save(db);
}
async function hgetall(k) {
  if (redis) {
    const raw = (await redis.hgetall(k)) || {};
    return Object.fromEntries(Object.entries(raw).map(([f, v]) => [f, typeof v === 'string' ? JSON.parse(v) : v]));
  }
  ensureLocalAllowed();
  return (await load())[k] || {};
}
async function sadd(k, member) {
  if (redis) return redis.sadd(k, member);
  ensureLocalAllowed();
  const db = await load();
  db[k] = [...new Set([...(db[k] || []), member])];
  await save(db);
}
async function smembers(k) {
  if (redis) return (await redis.smembers(k)) || [];
  ensureLocalAllowed();
  return (await load())[k] || [];
}

/* ── 領域函式 ── */
export const STATUSES = ['present', 'leave', 'absent'];
export const memberKey = (name, squad) => `${(squad || '').trim()}|${name.trim()}`;

export async function addSignup(team, date, rec) {
  const id = memberKey(rec.childName, rec.squad);
  const record = { ...rec, id, createdAt: new Date().toISOString() };
  await hset(`signup:${team}:${date}`, id, record);
  await hset(`roster:${team}:${date}`, id, { name: rec.childName, squad: rec.squad, source: 'signup', attend: rec.attend });
  // 家長事先請假者，點名預設為「假」（月召可再修改）
  const att = await hgetall(`att:${team}:${date}`);
  if (rec.attend === 'leave' && !att[id]) await hset(`att:${team}:${date}`, id, 'leave');
  await sadd(`dates:${team}`, date);
  return record;
}

export async function getSignups(team, date) {
  return Object.values(await hgetall(`signup:${team}:${date}`));
}

export async function addRosterMember(team, date, name, squad) {
  const id = memberKey(name, squad);
  await hset(`roster:${team}:${date}`, id, { name: name.trim(), squad: (squad || '').trim(), source: 'manual' });
  await sadd(`dates:${team}`, date);
  return id;
}

export async function removeRosterMember(team, date, id) {
  await hdel(`roster:${team}:${date}`, id);
  await hdel(`att:${team}:${date}`, id);
}

export async function getAttendance(team, date) {
  const [roster, att, signups] = await Promise.all([
    hgetall(`roster:${team}:${date}`),
    hgetall(`att:${team}:${date}`),
    hgetall(`signup:${team}:${date}`),
  ]);
  const members = Object.entries(roster)
    .map(([id, m]) => ({
      id,
      ...m,
      status: att[id] || null,
      allergy: signups[id]?.allergy || '',
      transport: signups[id]?.transport || '',
    }))
    .sort((a, b) => a.squad.localeCompare(b.squad, 'zh-Hant') || a.name.localeCompare(b.name, 'zh-Hant'));
  return { members };
}

export async function setStatus(team, date, id, status) {
  if (status === null) await hdel(`att:${team}:${date}`, id);
  else await hset(`att:${team}:${date}`, id, status);
  await sadd(`dates:${team}`, date);
}

/** 月報表：統計 dates 範圍內各成員的出缺席 */
export async function getReport(team, { from, to }) {
  const all = (await smembers(`dates:${team}`)).sort();
  const dates = all.filter((d) => d >= from && d <= to);
  const people = new Map();
  const perDate = [];
  for (const date of dates) {
    const [roster, att] = await Promise.all([hgetall(`roster:${team}:${date}`), hgetall(`att:${team}:${date}`)]);
    let marked = 0;
    for (const [id, m] of Object.entries(roster)) {
      if (!people.has(id)) people.set(id, { id, name: m.name, squad: m.squad, present: 0, leave: 0, absent: 0, unmarked: 0 });
      const p = people.get(id);
      const s = att[id];
      if (s && STATUSES.includes(s)) {
        p[s] += 1;
        marked += 1;
      } else p.unmarked += 1;
    }
    perDate.push({ date, total: Object.keys(roster).length, marked });
  }
  const rows = [...people.values()].map((p) => {
    const counted = p.present + p.leave + p.absent;
    return { ...p, rate: counted ? p.present / counted : null, care: p.absent >= 2 };
  });
  rows.sort((a, b) => a.squad.localeCompare(b.squad, 'zh-Hant') || a.name.localeCompare(b.name, 'zh-Hant'));
  const sumPresent = rows.reduce((s, r) => s + r.present, 0);
  const sumCounted = rows.reduce((s, r) => s + r.present + r.leave + r.absent, 0);
  return {
    dates: perDate,
    rows,
    meetings: dates.length,
    overallRate: sumCounted ? sumPresent / sumCounted : null,
  };
}
