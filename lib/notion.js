import { NOTION_TEAM_MAP, getTeam } from './teams';
import { SAMPLE_POSTS } from './content';

const NOTION_VERSION = '2022-06-28';
const REVALIDATE = 300;

export const notionEnabled = () => Boolean(process.env.NOTION_TOKEN && process.env.NOTION_DATABASE_ID);

async function notion(path, { method = 'GET', body, tags = ['notion'] } = {}) {
  const res = await fetch(`https://api.notion.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      'Notion-Version': NOTION_VERSION,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
    next: { revalidate: REVALIDATE, tags },
  });
  if (!res.ok) throw new Error(`Notion ${path} → ${res.status}`);
  return res.json();
}

const plain = (rich = []) => rich.map((r) => r.plain_text).join('');

function prop(page, name) {
  const p = page.properties?.[name];
  if (!p) return null;
  switch (p.type) {
    case 'title':
      return plain(p.title);
    case 'rich_text':
      return plain(p.rich_text);
    case 'select':
      return p.select?.name ?? null;
    case 'status':
      return p.status?.name ?? null;
    case 'multi_select':
      return p.multi_select.map((s) => s.name);
    case 'date':
      return p.date?.start ?? null;
    case 'checkbox':
      return p.checkbox;
    case 'url':
      return p.url;
    default:
      return null;
  }
}

function toPost(page) {
  const teamName = prop(page, 'Team');
  return {
    id: page.id.replace(/-/g, ''),
    title: prop(page, 'Name') || '（未命名）',
    team: NOTION_TEAM_MAP[teamName] || 'all',
    type: prop(page, 'Type') || '公告',
    date: (prop(page, 'Date') || page.created_time).slice(0, 10),
    tags: prop(page, 'Tags') || [],
    excerpt: prop(page, 'Summary') || prop(page, '摘要') || '',
    // 招生控制欄位（放在 Type=招生資訊 的文章上）
    recruitOpen: prop(page, '開放報名'),
    signupUrl: prop(page, '報名連結'),
    briefingDate: prop(page, '說明會日期'),
    cover: page.cover?.external?.url || page.cover?.file?.url || null,
  };
}

/** 取得已發布文章，team 可為分團 slug，type 可篩選類型 */
export async function getPosts({ team, type, limit = 50 } = {}) {
  if (!notionEnabled()) {
    let posts = SAMPLE_POSTS;
    if (team) posts = posts.filter((p) => p.team === team || p.team === 'all');
    if (type) posts = posts.filter((p) => p.type === type);
    return posts.slice(0, limit);
  }
  const and = [{ property: 'Status', select: { equals: '發布' } }];
  if (team) {
    const name = Object.keys(NOTION_TEAM_MAP).find((k) => NOTION_TEAM_MAP[k] === team);
    and.push({ or: [{ property: 'Team', select: { equals: name } }, { property: 'Team', select: { equals: '全團' } }] });
  }
  if (type) and.push({ property: 'Type', select: { equals: type } });
  try {
    const data = await notion(`databases/${process.env.NOTION_DATABASE_ID}/query`, {
      method: 'POST',
      body: { filter: { and }, sorts: [{ property: 'Date', direction: 'descending' }], page_size: Math.min(limit, 100) },
    });
    return data.results.map(toPost);
  } catch (e) {
    console.error(e);
    return [];
  }
}

export async function getPost(id) {
  if (!notionEnabled()) {
    const p = SAMPLE_POSTS.find((x) => x.id === id);
    return p ? { ...p, blocks: [{ type: 'paragraph', text: p.excerpt }] } : null;
  }
  try {
    const page = await notion(`pages/${id}`);
    if (prop(page, 'Status') !== '發布') return null;
    return { ...toPost(page), blocks: await getBlocks(id) };
  } catch {
    return null;
  }
}

/** 讀取頁面內容並轉成簡化的區塊結構 */
export async function getBlocks(pageId) {
  const out = [];
  let cursor;
  do {
    const data = await notion(`blocks/${pageId}/children?page_size=100${cursor ? `&start_cursor=${cursor}` : ''}`);
    for (const b of data.results) {
      const v = b[b.type] || {};
      if (b.type === 'image') {
        out.push({ type: 'image', url: v.external?.url || v.file?.url, caption: plain(v.caption) });
      } else if (v.rich_text) {
        out.push({ type: b.type, text: plain(v.rich_text), rich: v.rich_text });
      } else if (b.type === 'divider') {
        out.push({ type: 'divider' });
      }
    }
    cursor = data.has_more ? data.next_cursor : null;
  } while (cursor);
  return out;
}

/**
 * 分團 Notion 頁面：以標題（heading）「團長的話」「分團介紹」「導引員名單」分段
 */
export async function getTeamPage(slug) {
  const team = getTeam(slug);
  const pageId = team && process.env[team.notionEnv];
  if (!process.env.NOTION_TOKEN || !pageId) return null;
  try {
    const blocks = await getBlocks(pageId);
    const sections = {};
    let current = null;
    for (const b of blocks) {
      if (b.type.startsWith('heading')) {
        current = b.text.trim();
        sections[current] = [];
      } else if (current) {
        sections[current].push(b);
      }
    }
    const guides = (sections['導引員名單'] || [])
      .flatMap((b) => (b.text || '').split(/[、,，\s]+/))
      .map((s) => s.trim())
      .filter(Boolean);
    return { message: sections['團長的話'] || [], intro: sections['分團介紹'] || [], guides };
  } catch (e) {
    console.error(e);
    return null;
  }
}

/** 招生狀態：取最新一篇 Type=招生資訊 的文章上的「開放報名」「報名連結」「說明會日期」欄位 */
export async function getRecruitStatus() {
  const fallback = { open: false, signupUrl: null, briefingDate: '2027-05-22', source: 'default' };
  if (!notionEnabled()) return fallback;
  const posts = await getPosts({ type: '招生資訊', limit: 1 });
  const p = posts[0];
  if (!p) return fallback;
  return {
    open: Boolean(p.recruitOpen) && Boolean(p.signupUrl),
    signupUrl: p.signupUrl,
    briefingDate: p.briefingDate || fallback.briefingDate,
    source: 'notion',
  };
}

/** 團務會議摘要（公開） */
export async function getMeetings() {
  const db = process.env.NOTION_MEETINGS_DATABASE_ID;
  if (!process.env.NOTION_TOKEN || !db) return null;
  try {
    const data = await notion(`databases/${db}/query`, {
      method: 'POST',
      body: { sorts: [{ property: 'Date', direction: 'descending' }] },
    });
    return data.results.map((page) => ({
      id: page.id.replace(/-/g, ''),
      title: prop(page, 'Name'),
      date: prop(page, 'Date'),
      status: prop(page, 'Status') || '預定',
      summary: prop(page, 'Summary') || '',
    }));
  } catch (e) {
    console.error(e);
    return null;
  }
}
