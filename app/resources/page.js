import { Suspense } from 'react';
import Link from 'next/link';
import ResourceList from './ResourceList';
import { getResources } from '@/lib/google';
import { getNorthResources } from '@/lib/north';

// 頁面每 5 分鐘重建（讀取失敗時能很快重試）；Drive 資料本身快取 1 小時
export const revalidate = 300;
export const metadata = { title: '團集會資源庫', description: '宜一團與荒野北區各團歷年團集會教案、活動流程。' };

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
  const items = [...ownItems, ...north.items.filter((i) => !seen.has(i.id)).map((i) => ({ ...i, source: 'north' }))];
  const configured = own.configured || north.configured;

  return (
    <div className="container section" style={{ display: 'grid', gap: 24 }}>
      <header>
        <h1>團集會資源庫</h1>
        <p className="muted" style={{ margin: 0 }}>
          荒野北區各團歷年的團集會教案與活動流程，每小時自動與 Google Drive 同步。點檔名會開啟 Drive 原始檔。
          　<Link href="/resources/process">團集會辦理流程 →</Link>
        </p>
      </header>
      {!configured && (
        <p className="notice info">尚未設定 Google API 金鑰（GOOGLE_API_KEY）。設定後，北區教案區與宜一團資源庫的檔案會自動出現在這裡。</p>
      )}
      {(own.error || north.error) && (
        <div className="notice">
          部分資料夾暫時無法讀取，請稍後再試。
          {north.errorDetail && <div className="small" style={{ marginTop: 4 }}>錯誤訊息：{north.errorDetail}</div>}
        </div>
      )}
      {items.length > 0 && (
        <Suspense>
          <ResourceList items={items} />
        </Suspense>
      )}
      <details className="box">
        <summary>檔案要放在哪裡、怎麼命名？</summary>
        <div className="small" style={{ marginTop: 8 }}>
          <p>
            <strong>北區教案區</strong>：依「學年度／分團（A小蟻、B炫蜂、C育成…）／團名（宜一團…）」的資料夾放置，
            檔名以團代碼開頭，例如 <code>ILA01B11504團集會教案-星光守護者.docx</code>
            （ILA01＝宜蘭一團、B＝炫蜂、115＝民國年、04＝月份）。
          </p>
          <p style={{ margin: 0 }}>
            <strong>宜一團資源庫</strong>：<code>115_蜂_02_淨灘_壯圍_活動流程.docx</code>（學年_團別_次數_主題_地點_類型）。
          </p>
        </div>
      </details>
    </div>
  );
}
