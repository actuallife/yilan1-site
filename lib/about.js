// 「關於親子團」頁內容：摘錄自荒野保護協會親子教育委員會（親子團總團）公開資料
// 來源：親子團協作平台 https://sites.google.com/sowfamily.org/portal
//      《親子教育委員會組織規章施行細則（115 年增修，115/10/24 總團會議通過五修）》
// 總團修訂規章後，請對照新版 PDF 更新本檔與 lib/teams.js 的 stage / rules 欄位。

export const PORTAL = 'https://sites.google.com/sowfamily.org/portal';
const drive = (id) => `https://drive.google.com/file/d/${id}/view`;

export const SOURCE = {
  title: '親子教育委員會組織規章施行細則（115 年增修）',
  note: '115/10/24 總團會議通過五修，依 115 年 11 月 12 日親子字第 115002 號通報公告',
  url: drive('1c_ghjcI8aFqRDOfQxiJL8Lk9z6r4qRnv'),
};

export const MISSION =
  '荒野的親子教育以生態、生活、生命等三生教育為主要內涵；以自然環境為主要學習場域，啟發感官與心靈的覺知能力，理解人類與環境之倫理關係，並以行動實踐有關環境與人文關懷技能，用愛轉動世界，並深化生命的意義與價值。';

export const IDEALS = ['傳遞正向的良善力量', '強化良好的親子關係', '擴展社會教育的功能', '培育環境守護的人才'];

export const CONTENTS = [
  '養成欣賞自然的能力',
  '培養感官與心靈的覺知能力',
  '促進人格特質的自我實現',
  '創造能力的釋放',
  '從自主探索中擴展知識的觸角',
  '建立人與環境的永續倫理',
  '累積環境關懷的行動能力與經驗',
];

export const RULES_INTRO = [
  '生活規律是親子團成員在生活中落實自我成長、與人互動、生活實踐與守護行動等四個面向的行為準則。生活規律不是教條，也不是外在的約束，而是一種自我期許的生活態度與行動。',
  '規律都以第一人稱「我能夠…」或「我願意…」開頭，代表發自內在的自發性驅力。它不是「完成式」而是「進行式」：每個人都願意從當下開始自我改變，即使是小小的改變都值得鼓勵。',
];

export const MEMBERSHIP = [
  { title: '會籍', body: '團員本人或其直系親屬之一，須為荒野保護協會有效會籍的個人會員或永久會員；會籍失效即同時喪失團員資格。' },
  { title: '成員', body: '親子團的團員是孩子；全體家長與志工都是育成會的當然成員。' },
  { title: '出席', body: '依各分團年度行事曆出席團集會，每次至少一名家長陪伴至活動結束；提早離席或遲到請主動通知。' },
  { title: '缺席', body: '同一年度累計缺席達四次，且無法向團務會議提出可被接受的理由，即視同自動退團。' },
];

export const CEREMONIES = [
  { title: '始會式與閉會式', body: '每次團集會的開始與結束。始會式說明重點、頒發「第一家庭」、向大地之母祈禱；閉會式分享心得、呼團呼、感謝大地之母。' },
  { title: '入團儀典（承諾式）', body: '新團員參加三次團集會後舉行，一對一、簡單而隆重。孩子必須出於自願，對大地、上蒼和自己許下實踐生活規律的承諾。' },
  { title: '升團儀典', body: '資深團員晉升下一個分團，參加至少三次團集會後，由孩子自行決定參加。' },
  { title: '交接儀典', body: '每年度導引團隊與育成會幹部的傳承，宜一團在 7 月的感恩交接團集會舉行。' },
];

export const COUNCIL_RULE =
  '複式團團務會議是團內最高決策單位，至少每季召開一次，由複式團長召集；代表由導引團隊、育成會及九九團伙伴組成，總人數為奇數。四個分團的建議比例為導引團隊 8、育成會 8、九九團 3，共 19 人。';

export const OFFICIAL_LINKS = [
  { title: '親子團協作平台（最新消息）', url: `${PORTAL}/Home`, note: '總團通報、年度主題與全國活動' },
  { title: '章程與辦法', url: `${PORTAL}/About/%E7%AB%A0%E7%A8%8B%E8%88%87%E8%BE%A6%E6%B3%95`, note: '組織規章、施行細則與各項辦法' },
  { title: '蟻蜂鹿鷹育四大規律', url: `${PORTAL}/About/%E8%9F%BB%E8%9C%82%E9%B9%BF%E9%B7%B9%E8%82%B2%E5%9B%9B%E5%A4%A7%E8%A6%8F%E5%BE%8B`, note: '各分團規律與內涵' },
  { title: SOURCE.title, url: SOURCE.url, note: 'PDF・' + SOURCE.note },
  { title: '荒野保護協會', url: 'https://www.sow.org.tw/', note: '協會官網、入會' },
];

export const REFERENCE_DOCS = [
  { title: '入團儀典佈置參考範例', url: drive('1drwOQGynIUIi4WEayRwy9xrKm6uDvBKQ') },
  { title: '入團儀典對話參考範例', url: drive('1lvLoTGkmm9sRJtySj8l4Xvt25bjcmGNx') },
  { title: '交接儀典流程參考範例', url: drive('1-hd1nkbH10PXG2621SIK8oNzCklNjhQQ') },
  { title: '團集會籌備會流程', url: drive('1mDtT3eHsPOKH-_2W_gdM8ADpa15ecVh3') },
  { title: '招生標準作業流程（SOP）參考範例', url: drive('1Kg9FH5EXHua7qqiZoikvWNyUjTWT_WWH') },
  { title: '成團儀典流程（範例）', url: drive('1Wjx7jHBXMiTI9p-H4uGoOyovht6-X2ak') },
  { title: '志工服勤時數認定標準', url: drive('1tZnbarIxckEuUqhXlzjhhzkZpXQO1HzP') },
  { title: '志工相關辦法修訂（108016）', url: drive('1O7lXe8rfu9_FTj8L1cwA2umaept12rD5') },
  { title: '性騷擾申訴委員產生辦法（113006）', url: drive('1lyPeVLryW1iYHHBfMADmJf71ha7GD6jw') },
];
