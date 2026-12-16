import { Suspense } from 'react';
import AlbumBrowser from './AlbumBrowser';
import { albumSummaries, groupByMonth } from '@/lib/photos';

export const metadata = { title: '團集會相簿', description: '宜一團各分團、各月份團集會照片。' };

export default function AlbumsPage() {
  const albums = albumSummaries();
  const total = albums.reduce((n, a) => n + a.count, 0);
  return (
    <div className="container section">
      <h1>團集會相簿</h1>
      <p className="muted">
        115 學年度各分團、各月份的團集會照片，共 {albums.length} 本相簿、{total.toLocaleString()} 張照片與影片。由攝影組上傳到團的 Google Drive，網站每天自動同步。
      </p>
      <Suspense fallback={null}>
        <AlbumBrowser groups={groupByMonth(albums)} />
      </Suspense>
    </div>
  );
}
