// 靜態內容：未設定 Google Sheets / Notion 時的預設資料（取自系統分析與需求文件）

export const SITE = {
  name: '荒野親子團 宜一團',
  fullName: '荒野保護協會 宜蘭親子團第一團',
  theme: '山與海～從源頭到盡頭',
  schoolYear: 115,
};

// 115 學年度行事曆（2026/08 – 2027/07）
// leads：各分團當次月召自然名，未知者留空，網站顯示「待公告」
export const CALENDAR_115 = [
  { date: '2026-08-09', title: '聯團：相見歡', place: '武荖坑', chief: '雪梨狼', joint: true },
  { date: '2026-09-13', title: '聯團：淨灘', place: '配合分會', chief: '粉蝶', joint: true },
  { date: '2026-09-19', endDate: '2026-09-20', title: '新家庭共識營', place: '清水小校', chief: '松果' },
  {
    date: '2026-10-18',
    title: '自然餐桌',
    place: '育：岳明國中小',
    chief: '雞蛋花',
    leads: { ant: '大理石', bee: '雞蛋花', deer: '草原鹿', eagle: '日出', parents: '柴犬' },
  },
  { date: '2026-11-15', title: '聯團：入團（食農教育）', place: '縣府', chief: '暗光鳥', joint: true },
  { date: '2026-12-13', title: '大湖國小', place: '大湖國小', chief: '兔螺' },
  { date: '2027-01-10', title: '聯團：二手市集', place: '中山國小', chief: '袋鼠', joint: true },
  { date: '2027-02-14', title: '走入山河海', place: '52甲', chief: '雁子' },
  { date: '2027-03-13', endDate: '2027-03-14', title: '聯團：共識營', place: '聽濤營', chief: '風信子', joint: true },
  { date: '2027-04-18', title: '牡丹／三貂嶺', place: '育：牡丹', chief: '鮪魚' },
  { date: '2027-05-16', title: '永續山林', place: '福山植物園', chief: '小龜' },
  { date: '2027-05-22', title: '招生說明會', place: '待定', chief: '風信子', special: 'recruit' },
  { date: '2027-06-13', title: '仁山苗圃', place: '仁山苗圃', chief: '木麻黃' },
  { date: '2027-07-11', title: '聯團：感恩交接', place: '清水小校', chief: '紫芳草', joint: true },
];

// 歷任複式團長
export const CHIEF_HISTORY = [
  { year: 2007, name: '芙蓉' },
  { year: 2010, name: '楓葉' },
  { year: 2012, name: '企鵝' },
  { year: 2013, name: '河馬' },
  { year: 2014, name: '大熊' },
  { year: 2016, name: '海浪' },
  { year: 2017, name: '蜂鳥' },
  { year: 2018, name: '蒲公英' },
  { year: 2019, name: '野百合' },
  { year: 2020, name: '冷杉' },
  { year: 2021, name: '貓頭鷹' },
  { year: 2022, name: '雞蛋花' },
  { year: 2023, name: '扁柏' },
  { year: 2024, name: '水鹿' },
  { year: 2025, name: '貓頭鷹', current: true },
];

// 115 學年度組織
export const ORG_TOP = [
  { role: '複式團長', name: '貓頭鷹' },
  { role: '育成會長', name: '兔螺' },
];
export const ORG_GROUPS = [
  { role: '資訊組長', name: '紫芳草' },
  { role: '財務組長', name: '風信子' },
  { role: '攝影組長', name: '海平面' },
];

export const JOIN_CONDITIONS = [
  {
    title: '成為荒野會員',
    body: '加入宜一團前，須先成為荒野保護協會會員，認同「尊重生命、愛護環境、棲地守護、回饋社會」的理念。',
  },
  {
    title: '家長參與承諾',
    body: '親子團強調親子共學，每次團集會至少一位家長參與育成活動，不可「送孩子就走」。',
  },
  {
    title: '全年參與',
    body: '每月一次團集會（每年約 11 次），請假需提前告知月召。',
  },
  {
    title: '承擔工作',
    body: '鼓勵家長參與導引員訓練，逐步從育成會承擔各分團工作。',
  },
];

export const JOIN_STEPS = [
  { title: '參加招生說明會', note: '每年約 5 月' },
  { title: '填寫入團報名表', note: '說明會期間開放' },
  { title: '成為荒野會員', note: '荒野保護協會' },
  { title: '參加新家庭共識營', note: '9 月' },
  { title: '正式入團', note: '歡迎回家！' },
];

export const FEE_NOTE =
  '每位孩子年費約 2,800 元（各地團不同，依宜一團公告為準），涵蓋當年度單日活動的餐費、講師費、場地租金、器材費。費用由育成會財務統籌管理。';

export const PROCESS_STEPS = [
  { title: '初勘', when: '前 8 週', body: '月召與導引員實地走訪場地，確認路線、安全、廁所與集合點。' },
  { title: '總勘', when: '前 4 週', body: '各分團月召一起總勘，確認分區、時間配置與雨天備案。' },
  { title: '會前會', when: '前 1 週', body: '確認流程、分工、器材與教案，完成活動流程文件。' },
  { title: '家長公告報名', when: '前 1–2 週', body: '在 Notion 發布公告，並分享網站報名連結給家長。' },
  { title: '當天小隊點名', when: '集會當天', body: '月召用手機開啟點名頁，逐一點選 到／假／缺。' },
  { title: '繳交教案', when: '集會後 2 週內', body: '依命名格式將活動流程與教案上傳到 Drive 資源庫，網站自動同步。' },
];

// 未設定 Notion 時顯示的範例公告（由行事曆推得，標示為範例）
export const SAMPLE_POSTS = [
  {
    id: 'sample-1',
    title: '1 月聯團：二手市集，歡迎各家庭準備物品',
    team: 'all',
    type: '公告',
    date: '2027-01-02',
    tags: ['聯團', '二手市集'],
    excerpt: '1 月 10 日（日）於中山國小舉辦聯團二手市集，總召袋鼠。請各家庭整理家中可分享的物品。',
    sample: true,
  },
  {
    id: 'sample-2',
    title: '12 月團集會：大湖國小活動紀錄',
    team: 'bee',
    type: '活動紀錄',
    date: '2026-12-13',
    tags: ['活動紀錄'],
    excerpt: '本月團集會在大湖國小，四個小隊分組探索校園周邊的自然環境。',
    sample: true,
  },
  {
    id: 'sample-3',
    title: '11 月聯團：入團儀式（食農教育）',
    team: 'all',
    type: '公告',
    date: '2026-11-08',
    tags: ['聯團', '入團'],
    excerpt: '11 月 15 日（日）於縣府舉行入團儀式，以食農教育為主題，歡迎新家庭正式加入。',
    sample: true,
  },
  {
    id: 'sample-4',
    title: '團長的話：山與海，從源頭到盡頭',
    team: 'all',
    type: '團長文章',
    date: '2026-08-01',
    tags: ['年主題'],
    excerpt: '115 學年度，我們從山上的源頭一路走到海邊的盡頭，認識蘭陽平原的每一段水路。',
    sample: true,
  },
  {
    id: 'sample-5',
    title: '115 學年度招生說明會預告',
    team: 'all',
    type: '招生資訊',
    date: '2026-12-01',
    tags: ['招生'],
    excerpt: '招生說明會預計於 2027 年 5 月 22 日（六）下午舉行，負責總召：風信子。',
    sample: true,
  },
];
