// 各分團識別設定：名稱、代表色、Emoji、小隊、相簿與 Notion 頁面
export const TEAMS = [
  {
    slug: 'ant',
    name: '小蟻團',
    short: '蟻團',
    char: '蟻',
    emoji: '🐜',
    color: '#2D6A4F',
    colorName: '森林綠',
    ages: '大班～小二',
    focus: '感官啟蒙、自然五感探索',
    features: '生態遊戲、故事、唱跳、自然創作',
    squads: [],
    intro:
      '招收升大班的孩子（通常為 9 月後），活動以感官探索為主，透過生態遊戲、故事、唱跳引發好奇心。家長需陪同參加育成活動，共同感受孩子的自然成長。',
    leader: '倒地鈴',
    deputy: '北極熊',
    driveEnv: 'DRIVE_FOLDER_ANT',
    notionEnv: 'NOTION_PAGE_ANT',
  },
  {
    slug: 'bee',
    name: '炫蜂團',
    short: '蜂團',
    char: '蜂',
    emoji: '🐝',
    color: '#E9C46A',
    textColor: '#7a5a00',
    colorName: '蜂蜜金',
    ages: '小三～小五',
    focus: '好奇心激發、跨領域探索',
    features: '蜂分四小隊：泥壺蜂、虎頭蜂、長腳蜂、細腰蜂',
    squads: ['泥壺蜂', '虎頭蜂', '長腳蜂', '細腰蜂'],
    intro:
      '招收升三年級的孩子，蜂團分為四個小隊（泥壺蜂、虎頭蜂、長腳蜂、細腰蜂），以好奇心激發與多元自然探索為主。孩子在小隊中學習合作與欣賞，家長在育成活動中成長。',
    leader: '橡樹',
    deputy: '太陽姐姐',
    headcount: '12 導引員 + 25 小蜂',
    driveEnv: 'DRIVE_FOLDER_BEE',
    notionEnv: 'NOTION_PAGE_BEE',
  },
  {
    slug: 'deer',
    name: '奔鹿團',
    short: '鹿團',
    char: '鹿',
    emoji: '🦌',
    color: '#457B9D',
    colorName: '天空藍',
    ages: '小六～國二',
    focus: '團隊合作、主動探索',
    features: '小隊形式深入生態棲地調查、分享',
    squads: [],
    intro:
      '招收升六年級的孩子，活動重心轉移至團隊合作與主動探索。鹿分四小隊，鼓勵青少年依個人興趣深入不同生態棲地，培養解決問題的能力與自信。',
    leader: '大角羊',
    deputy: '長毛象',
    driveEnv: 'DRIVE_FOLDER_DEER',
    notionEnv: 'NOTION_PAGE_DEER',
  },
  {
    slug: 'eagle',
    name: '翔鷹團',
    short: '鷹團',
    char: '鷹',
    emoji: '🦅',
    color: '#6D4C41',
    colorName: '大地棕',
    ages: '國三～高二',
    focus: '關懷行動、自主計畫',
    features: '自主規劃探險、環境守護、典範傳承',
    squads: [],
    intro:
      '招收升國三的青年，期待這個階段的孩子能自主規劃、深入探索、關懷環境，並將心得回饋給其他分團，成為學習典範。',
    leader: '浮萍',
    deputy: '（多位指導員）',
    driveEnv: 'DRIVE_FOLDER_EAGLE',
    notionEnv: 'NOTION_PAGE_EAGLE',
  },
  {
    slug: 'parents',
    name: '育成會',
    short: '育成會',
    char: '育',
    emoji: '🌿',
    color: '#7B2D8B',
    colorName: '深紫',
    ages: '所有家長',
    focus: '親子共學、支援團隊',
    features: '導引員訓練、後勤支援、育成活動',
    squads: [],
    intro:
      '育成會由所有家長組成。孩子在分團活動時，家長在育成活動中一起學習自然觀察、導引技巧，並承擔後勤支援，是親子團運作的基石。',
    leader: '兔螺',
    deputy: '—',
    driveEnv: 'DRIVE_FOLDER_PARENTS',
    notionEnv: 'NOTION_PAGE_PARENTS',
  },
];

// Notion「Team」欄位名稱 → slug
export const NOTION_TEAM_MAP = {
  蟻團: 'ant',
  蜂團: 'bee',
  鹿團: 'deer',
  鷹團: 'eagle',
  育成會: 'parents',
  全團: 'all',
};

export const KID_TEAMS = TEAMS.filter((t) => t.slug !== 'parents');

export function getTeam(slug) {
  return TEAMS.find((t) => t.slug === slug) || null;
}

export function teamLabel(slug) {
  if (slug === 'all') return '全團';
  return getTeam(slug)?.name ?? slug;
}

export function teamColor(t) {
  return t?.textColor || t?.color || '#2D6A4F';
}
