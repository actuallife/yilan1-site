import data from '@/data/roster.json';

// 各分團小隊名單：GitHub Actions 每天從宜一團報名系統同步（scripts/sync-roster.mjs）
// 只有自然名與團級，不含本名等個人資料。每位孩子 { n: 自然名, lv: 團級, role?: 職務 }
export const ROSTER_YEAR = 115;
export const ROSTER_UPDATED = data.updated;
export const ROSTER = data.teams;
