// 靜態內容：未設定 Google Sheets / Notion 時的預設資料（取自系統分析與需求文件）

export const SITE = {
  name: '荒野親子團 宜一團',
  fullName: '荒野保護協會 宜蘭親子團第一團',
  theme: '山與海～從源頭到盡頭',
  schoolYear: 115,
};

// 115 學年度行事曆（2026/08 – 2027/07），來源：宜一行事曆115學年度.xlsx「115行事曆」
// place：育成（母團）地點；places：各分團地點（與育成不同時才列）
// leads：各分團月召；eagle：翔鷹團日期、地點與月召（小鷹，指導員）不同時另列
// scout：初勘、總勘日期（月召參考）
export const CALENDAR_115 = [
  {
    date: '2026-08-09', title: '聯團：相見歡', place: '武荖坑', chief: '雪梨狼', joint: true, season: '夏', seasonTheme: '減塑生活',
    leads: { ant: '倒地鈴', bee: '橡樹', deer: '大角羊', parents: '雪梨狼' },
    eagle: { place: '員山公園', lead: '小魚（指導員：大角羊）' },
    scout: ['2026-06-13', '2026-07-11'],
  },
  {
    date: '2026-09-13', title: '聯團：淨灘', place: '大溪（可配合鷹團）', chief: '粉蝶', joint: true, season: '秋',
    places: { ant: '可配合鷹團', bee: '可配合鷹團', deer: '可配合鷹團' },
    leads: { ant: '粉蝶', bee: '珠光蝶', deer: '湖泊鹿', parents: '野百合' },
    eagle: { place: '待確認（鹿團配合一起）', lead: '小浣熊、檸檬草（指導員：長毛象、野百合）' },
    scout: ['2026-07-11', '2026-08-08'],
  },
  { date: '2026-09-19', endDate: '2026-09-20', title: '新家庭共識營', place: '清水小校', chief: '松果', special: 'camp' },
  {
    date: '2026-10-18', title: '自然餐桌', place: '岳明國中小', chief: '雞蛋花',
    places: { deer: '思源啞口（兩天一夜）' },
    leads: { ant: '大理石', bee: '雞蛋花', deer: '草原鹿', parents: '柴犬' },
    eagle: { lead: '日出、大風浪（指導員：穿山甲、鮪魚）' },
    scout: ['2026-08-08', '2026-09-12'],
  },
  {
    date: '2026-11-15', title: '聯團：入團', place: '縣府', chief: '暗光鳥', joint: true, seasonTheme: '食農教育',
    places: { ant: '宜蘭縣政府、縣議會（綠建築）' },
    leads: { ant: '北極熊', bee: '太陽姐姐', deer: '大角羊', parents: '暗光鳥' },
    eagle: { place: '縣府（若有新小鷹）', lead: '小白鷺、火焰（指導員：雁子、彩霞）' },
    scout: ['2026-09-12', '2026-10-17'],
  },
  {
    date: '2026-12-13', title: '大湖國小', place: '大湖國小', chief: '兔螺', season: '冬',
    places: { ant: '燈篙步道', deer: '草嶺古道' },
    leads: { ant: '神仙魚', bee: '酢醬草', deer: '森林鹿', parents: '海鞘' },
    eagle: { date: null, lead: '龍捲風、無尾熊（指導員：雁子、松果）' },
    scout: ['2026-10-17', '2026-11-14'],
  },
  {
    date: '2027-01-10', title: '聯團：二手市集', place: '中山國小', chief: '袋鼠', joint: true,
    leads: { ant: '袋鼠', bee: '無花果', deer: '草原鹿', parents: '松果' },
    eagle: { lead: '虎斑貓、小兔子（指導員：浮萍）' },
    scout: ['2026-11-14', '2026-12-12'],
  },
  {
    date: '2027-02-14', title: '52甲', place: '52甲', chief: '雁子', seasonTheme: '走入山河海',
    leads: { ant: '光', bee: '艾草', deer: '湖泊鹿', parents: '迷迭香' },
    eagle: { date: '2027-02-20', endDate: '2027-02-21', place: '待公告', lead: '茉莉（指導員：紫芳草）' },
    scout: ['2026-12-12', '2027-01-09'],
  },
  {
    date: '2027-03-13', endDate: '2027-03-14', title: '聯團：共識營', place: '聽濤營', chief: '風信子', joint: true, season: '春',
    leads: { ant: '倒地鈴', bee: '太陽姐姐', deer: '大角羊', parents: '軟木塞' },
    eagle: { lead: '小魚（指導員：大角羊）' },
    scout: ['2027-01-09', '2027-02-13'],
  },
  {
    date: '2027-04-18', title: '牡丹／三貂嶺', place: '牡丹／三貂嶺', chief: '鮪魚',
    places: { ant: '牡丹車站', bee: '牡丹', deer: '花蓮' },
    leads: { ant: '三角龍', bee: '風鈴木', deer: '湖泊鹿', parents: '鮪魚' },
    eagle: { date: null, lead: '無尾熊、虎斑貓（指導員：松果、浮萍）' },
    scout: ['2027-02-13', '2027-03-06'],
  },
  {
    date: '2027-05-16', title: '福山植物園', place: '福山植物園', chief: '小龜', seasonTheme: '永續山林',
    places: { deer: '冬山河' },
    leads: { ant: '小龜', bee: '薰衣草', deer: '草原鹿', parents: '大麥' },
    eagle: { date: null, lead: '火焰、大風浪（指導員：彩霞、鮪魚）' },
    scout: ['2027-03-06', '2027-04-17'],
  },
  { date: '2027-05-22', title: '招生說明會', place: '待定', chief: '風信子', special: 'recruit' },
  {
    date: '2027-06-13', title: '仁山苗圃', place: '仁山苗圃', chief: '木麻黃', season: '夏',
    places: { deer: '溯溪' },
    leads: { ant: '月亮', bee: '木麻黃', deer: '森林鹿', parents: '咪兔' },
    eagle: { date: null, lead: '檸檬草、小鷿鷈（指導員：野百合、大角羊）' },
    scout: ['2027-04-17', '2027-05-15'],
  },
  { date: '2027-06-27', title: '蟻團畢業旅行', place: '淡蘭古道', chief: '蟻團長', special: 'trip', only: 'ant' },
  {
    date: '2027-07-11', title: '聯團：感恩交接', place: '清水小校', chief: '紫芳草', joint: true,
    leads: { ant: '北極熊', bee: '橡樹', deer: '森林鹿', parents: '秋' },
    // 翔鷹與母團同日 7/11（試算表翔鷹欄誤植 7/12，已確認為 7/11）
    eagle: { lead: 'Moose、小鷿鷈（指導員：松果、大角羊）', note: '年度回顧／感恩惜福' },
    scout: ['2027-05-15', '2027-06-12'],
  },
];

// 季度團務會議（115 學年度）
export const MEETINGS_115 = [
  { date: '2026-10-04', title: '第一季團務會議' },
  { date: '2027-01-09', time: '17:00', title: '第二季團務會議' },
  { date: '2027-04-25', time: '09:00', title: '第三季團務會議' },
  { date: '2027-07-17', time: '09:00', title: '第四季團務會議' },
];

// 115 學年度團務代表（不含複式團長共 19 人，半數以上出席才能開會）
export const COUNCIL_115 = {
  chief: '貓頭鷹',
  total: 19,
  quorum: 10,
  groups: [
    { team: 'ant', label: '蟻團', names: ['倒地鈴', '北極熊'] },
    { team: 'bee', label: '蜂團', names: ['橡樹', '太陽姐姐'] },
    { team: 'deer', label: '鹿團', names: ['大角羊', '長毛象'] },
    { team: 'eagle', label: '鷹團', names: ['浮萍', '鮪魚'] },
    { team: 'parents', label: '育成會', names: ['兔螺', '野百合（鷹副會）', '松果（鹿副會）', '雪梨狼（蜂副會）', '軟木塞（蟻副會）', '風信子', '彩霞', '夜鷹'] },
    { team: null, label: '九九', names: ['雞蛋花', '老椰子', '雁子'] },
  ],
};

// 歷任團會長（來源：行事曆試算表「荒野親子團宜一團歷任團會長」）
// 2016.8 起設複式團長；之前由育成會長帶領全團。（籌）＝籌備
export const LEADER_HISTORY = [
  { term: '2007.1', parents: '芙蓉', bee: '企鵝' },
  { term: '2008.1', parents: '台灣欒樹', bee: '企鵝' },
  { term: '2009.1', parents: '企鵝', bee: '台灣欒樹' },
  { term: '2010.1', parents: '楓葉', bee: '藍鯨' },
  { term: '2011.1', parents: '楓葉', bee: '灰色小白兔' },
  { term: '2012.1', parents: '企鵝', bee: '千里馬' },
  { term: '2013.1', parents: '河馬', bee: '大熊' },
  { term: '2014.1', parents: '大熊', bee: '灰熊' },
  { term: '2015.1', parents: '河馬', bee: '漂流木' },
  { term: '2016.1', parents: '河馬', ant: '母老虎（籌）', bee: '海鷗' },
  { term: '2016.8', chief: '大熊', parents: '海浪', ant: '母老虎', bee: '鯨魚' },
  { term: '2017.8', chief: '大熊', parents: '蜂鳥', ant: '灰狼', bee: '老鷹', deer: '棕熊（籌）' },
  { term: '2018.8', chief: '大熊', parents: '蒲公英', ant: '萍蓬草', bee: '壁虎', deer: '母老虎（籌）' },
  { term: '2019.8', chief: '母老虎', parents: '野百合', ant: '軟木塞', bee: '浮萍', deer: '基隆嶼' },
  { term: '2020.8', chief: '母老虎', parents: '冷杉', ant: '喜鵲', bee: '銀狐犬', deer: '冰河' },
  { term: '2021.8', chief: '母老虎', parents: '貓頭鷹', ant: '紫芳草', bee: '石頭', deer: '蜂鳥', eagle: '柯基（籌）' },
  { term: '2022.8', chief: '銀狐犬', parents: '雞蛋花', ant: '彩霞', bee: '咸豐草', deer: '野百合', eagle: '柯基' },
  { term: '2023.8', chief: '銀狐犬', parents: '扁柏', ant: '老熊', bee: '雪梨狼', deer: '彩虹鍬', eagle: '母老虎' },
  { term: '2024.8', chief: '貓頭鷹', parents: '水鹿', ant: '暗光鳥', bee: '老椰子', deer: '蛙', eagle: '野百合' },
  { term: '2025.8', chief: '貓頭鷹', parents: '風信子', ant: '袋鼠', bee: '木麻黃', deer: '松果', eagle: '雁子' },
  { term: '2026.8', chief: '貓頭鷹', parents: '兔螺', ant: '倒地鈴', bee: '橡樹', deer: '大角羊', eagle: '浮萍', current: true },
];

// 115 學年度組織（來源：行事曆試算表「115人力」）
export const ORG_TOP = [
  { role: '複式團長', name: '貓頭鷹' },
  { role: '育成會長', name: '兔螺' },
];
export const ORG_VICE = [
  { role: '蟻副會', name: '軟木塞', team: 'ant' },
  { role: '蜂副會', name: '雪梨狼', team: 'bee' },
  { role: '鹿副會', name: '松果', team: 'deer' },
  { role: '鷹副會', name: '野百合', team: 'eagle' },
];
export const ORG_GROUPS = [
  { role: '資訊組長', name: '紫芳草' },
  { role: '財務組長', name: '風信子' },
  { role: '文書組長', name: '象鼻仔（tshiūnn phīnn-á）' },
  { role: '手工組長', name: '上弦月' },
  { role: '攝影組長', name: '海平面' },
];
export const PHOTOGRAPHERS = {
  ant: ['樹懶', '彩霞'],
  bee: ['藍鯨', '白鯨'],
  deer: ['鰻魚', '穿山甲'],
  parents: ['夜鷹'],
  backup: ['蔚藍天'],
};

// 團集會報名（宜一團既有的 Google Apps Script 報名網頁）
export const SIGNUP_URL = 'https://bit.ly/sow-ila01-115';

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
    body: '每月一次團集會（每年約 11 次），請假需提前告知月召。依總團施行細則，同一年度累計缺席達四次且無法提出可被接受的理由，即視同自動退團。',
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
  { title: '財務請款', when: '每月 20 號前', body: '月召向團長／會長請款，團長整合當月請款後向財務請款（見下方請款流程）。' },
];

// 115 年度財務請款流程（財務組長見 ORG_GROUPS）
export const FINANCE_115 = {
  year: 115,
  deadline: '請儘量於每個月 20 號前送請款單，確認無誤後，財務轉帳付款。',
  steps: [
    { who: '月召或代墊人', body: '向所屬團會的團長／會長提出請款。' },
    { who: '團長／會長', body: '確認後，直接付款給月召或代墊人。' },
    { who: '團長／會長', body: '團集會結束後，整合當月請款，向財務請款。' },
    { who: '財務', body: '確認無誤後轉帳付款。' },
  ],
  fields: [
    { title: '所屬團會', body: '蟻團、蜂團、鹿團、鷹團或育成會。' },
    { title: '使用明細／金額', body: '逐項列出用途與金額。' },
    { title: '收據及發票拍照回傳', body: '財務不做紙本保留；如無憑證，對話框截圖留存亦可。' },
    { title: '團會長個人帳號', body: '財務轉帳到團長／會長的帳號。' },
    { title: '廠商轉帳帳號（必要時）', body: '金額較大或需直接轉帳給廠商時，可另外提供轉帳帳號。' },
  ],
  note: '帳號請直接傳給財務，不要貼在公開群組或公告。',
};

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
    excerpt: '本月團集會：育成在大湖國小，蟻團走燈篙步道，鹿團走草嶺古道。',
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
