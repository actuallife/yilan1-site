import { Suspense } from 'react';
import Link from 'next/link';
import ResourceList from './ResourceList';
import { getResources } from '@/lib/google';
import { getNorthResources } from '@/lib/north';

// 頁面每 5 分鐘重建（讀取失敗時能很快重試）；Drive 資料本身快取 1 小時
export const revalidate = 300;
export const metadata = { title: '團集會資源庫', description: '北區親子團教案、流程、行事曆大寶庫：宜一團與荒野北區各團歷年團集會教案、活動流程與年度行事曆。' };

const drive = (id) => `https://drive.google.com/drive/folders/${id}`;

export default async function ResourcesPage() {
  const [own, north] = await Promise.all([getResources(), getNorthResources()]);
  // 宜一團自己的資源庫（命名格式：115_蜂_02_主題_地點_教案.docx）轉成同一種格式
  const ownItems = own.items.map((i) => ({
    id: i.id,
    url: i.url,
    title: `${i.topic}（${i.place}）`,
    kind: i.kind,
    team: i.team,
    group: i.external ? i.group : '宜一團',
    year: i.year,
    theme: '',
    ym: null,
    updated: i.date,
    source: 'own',
  }));
  const seen = new Set(ownItems.map((i) => i.id));
  // 只傳畫面需要的欄位給瀏覽器，減少下載量
  // 北區檔案的網址由 id 組成，不另外傳
  const slim = ({ id, title, kind, team, group, year, ym }) => ({ id, title, kind, team, group, year, ym, source: 'north' });
  const items = [...ownItems, ...north.items.filter((i) => !seen.has(i.id) && i.kind !== '範本').map(slim)];
  // 學年度主題（各學年只傳一次）
  const themes = { ...north.themes };
  for (const i of north.items) if (i.year && i.theme && !themes[i.year]) themes[i.year] = i.theme;
  const templates = north.items.filter((i) => i.kind === '範本');
  const latestYear = Math.max(...north.items.filter((i) => i.kind === '行事曆').map((i) => i.year || 0));
  const calendars = north.items
    .filter((i) => i.kind === '行事曆' && i.year === latestYear)
    // 同一團在新舊位置都有時只列一份
    .filter((i, n, all) => all.findIndex((x) => x.group === i.group) === n)
    .sort((a, b) => (a.group === '宜一團' ? -1 : b.group === '宜一團' ? 1 : a.group.localeCompare(b.group, 'zh-Hant')));
  const count = (k) => north.items.filter((i) => i.kind === k).length;

  return (
    <div className="container section" style={{ display: 'grid', gap: 24 }}>
      <header>
        <h1>團集會資源庫</h1>
        <p className="prose" style={{ margin: 0 }}>
          北區親子團～教案、流程、行事曆～大寶庫：收藏北區夥伴們每一次活動的經驗與創意，歡迎一起來挖寶、找靈感。
          目前共有教案 {count('教案').toLocaleString()} 份、團集會流程 {count('活動流程').toLocaleString()} 份、各團行事曆 {count('行事曆')} 份，每天自動與北區 Google Drive 同步，點檔名會開啟原始檔。
        </p>
        <p className="small" style={{ margin: '8px 0 0', display: 'flex', gap: 16, flexWrap: 'wrap' }}>
          <Link href="/resources/process">團集會辦理流程 →</Link>
          <Link href="/resources/process#finance">財務請款流程 →</Link>
          <a href={drive('1gI2pnpxjb4Kvguw7HEzJw_uvnZi_vo8P')} target="_blank" rel="noreferrer">115 學年度起上傳區（北區教材研發組）</a>
          <a href={drive('1nUiLYOhdQs10kkSRCIOMx0JLGkc49buE')} target="_blank" rel="noreferrer">115 學年度以前（北區親子團檔案區）</a>
        </p>
      </header>

      {calendars.length > 0 && (
        <section>
          <h2 style={{ fontSize: '1.15rem', margin: '0 0 8px' }}>{latestYear} 學年度北區各團行事曆</h2>
          <div className="chip-links">
            {calendars.map((c) => (
              <a key={c.id} href={c.url} target="_blank" rel="noreferrer" className={c.group === '宜一團' ? 'on' : undefined}>{c.group}</a>
            ))}
          </div>
        </section>
      )}
      {own.error && <p className="notice">宜一團資源庫資料夾暫時無法讀取，請稍後再試。</p>}
      {items.length > 0 && (
        <Suspense>
          <ResourceList items={items} themes={themes} />
        </Suspense>
      )}
      <details className="box">
        <summary>上傳檔案要放在哪裡、怎麼命名？</summary>
        <div className="small" style={{ marginTop: 8 }}>
          <p>
            <strong>115 學年度起</strong>請上傳到<a href={drive('1gI2pnpxjb4Kvguw7HEzJw_uvnZi_vo8P')} target="_blank" rel="noreferrer">北區教材研發組（年度上傳區）</a>：
            教案放「親子團教案區」、流程放「親子團團集會流程」、行事曆放「親子團行事曆」（檔名：115學年度團名行事曆），
            資料夾依「學年度／分團（A蟻、B蜂、C育、D鹿、E鷹）／團名（宜一…）」放置。
          </p>
          <p>
            檔名以團代碼開頭，例如 <code>ILA01B11504教案_星光守護者.docx</code>
            （ILA01＝宜蘭一團、B＝炫蜂、115＝民國年、04＝月份）。
          </p>
          {templates.length > 0 && (
            <>
              <p style={{ marginBottom: 4 }}><strong>北區共用範本</strong></p>
              <ul style={{ margin: '0 0 12px', paddingLeft: '1.2em' }}>
                {templates.map((t) => (
                  <li key={t.id}><a href={t.url} target="_blank" rel="noreferrer">{t.title}</a></li>
                ))}
              </ul>
            </>
          )}
          <p style={{ margin: 0 }}>
            <strong>宜一團資源庫</strong>：<code>115_蜂_02_淨灘_壯圍_活動流程.docx</code>（學年_團別_次數_主題_地點_類型）。
          </p>
        </div>
      </details>
    </div>
  );
}
