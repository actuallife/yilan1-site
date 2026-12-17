import { MISSION } from '@/lib/about';
import { NextResponse } from 'next/server';
import { getPosts } from '@/lib/notion';
import { getCalendar } from '@/lib/google';
import { TEAMS } from '@/lib/teams';
import { JOIN_CONDITIONS, FEE_NOTE, COUNCIL_115 } from '@/lib/content';
import { fmtRange } from '@/lib/date';
import { albumSummaries } from '@/lib/photos';

export const revalidate = 300;

// 全文搜尋索引：文章、行事曆、相簿、分團、固定頁面。前端下載後即時篩選
export async function GET() {
  const [posts, { events }] = await Promise.all([getPosts({ limit: 100 }), getCalendar()]);
  const index = [
    ...posts.map((p) => ({
      kind: p.type,
      team: p.team,
      title: p.title,
      text: [p.excerpt, ...(p.tags || [])].join(' '),
      url: `/posts/${p.id}`,
      date: p.date,
    })),
    ...events.map((e) => ({
      kind: '行事曆',
      team: 'all',
      title: `${fmtRange(e.date, e.endDate)} ${e.title}`,
      text: [e.place, ...Object.values(e.places || {}), e.eagle?.place, e.seasonTheme, e.chief && `總召 ${e.chief}`, '月召', ...Object.values(e.leads || {}), e.eagle?.lead].filter(Boolean).join(' '),
      url: '/calendar',
      date: e.date,
    })),
    ...albumSummaries().map((a) => ({
      kind: '相簿',
      team: a.team,
      title: a.date ? `${fmtRange(a.date, a.endDate)} ${a.title}` : a.title,
      text: [a.name, a.theme, '照片 相簿'].filter(Boolean).join(' '),
      url: `/albums/${a.id}`,
      date: a.date,
    })),
    ...TEAMS.map((t) => ({
      kind: '分團',
      team: t.slug,
      title: `${t.emoji} ${t.name}（${t.ages}）`,
      text: [t.focus, t.features, t.intro, t.squads.join(' '), `團長 ${t.leader}`].join(' '),
      url: `/teams/${t.slug}`,
    })),
    { kind: '頁面', team: 'all', title: '關於荒野親子團', text: '年度主題 共感 共生 共好 宗旨 三生教育 教育理念 教育內涵 生活規律 四大規律 儀典 入團儀典 承諾式 施行細則 章程 協作平台 ' + MISSION + TEAMS.map((t) => t.name + (t.rules || []).join('')).join(' '), url: '/about' },
    { kind: '頁面', team: 'all', title: '入團須知', text: JOIN_CONDITIONS.map((c) => c.title + c.body).join(' ') + FEE_NOTE + ' 費用 年費', url: '/guide' },
    { kind: '頁面', team: 'all', title: '如何加入（招生）', text: '招生說明會 報名 新家庭 共識營', url: '/join' },
    { kind: '頁面', team: 'all', title: '組織架構', text: '複式團長 育成會長 資訊組 財務組 攝影組 團長 副團', url: '/organization' },
    { kind: '頁面', team: 'all', title: '團集會資源庫', text: '教案 活動流程 北區他團', url: '/resources' },
    { kind: '頁面', team: 'all', title: '團集會辦理流程', text: '初勘 總勘 會前會 公告報名 點名 繳交教案', url: '/resources/process' },
    { kind: '頁面', team: 'all', title: '財務請款流程', text: '請款 請款單 報帳 財務 代墊 收據 發票 轉帳 帳號 20號', url: '/resources/process#finance' },
    { kind: '頁面', team: 'all', title: '團務會議', text: '季會 決議 摘要 會議記錄 團務代表 ' + COUNCIL_115.groups.flatMap((g) => g.names).join(' '), url: '/meetings' },
  ];
  return NextResponse.json(index);
}
