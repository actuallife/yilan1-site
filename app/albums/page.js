import { Suspense } from 'react';
import AlbumBrowser from './AlbumBrowser';
import { albumSummaries, groupByMonth } from '@/lib/photos';

export const metadata = { title: '團集會相簿', description: '宜一團各分團、各月份團集會照片。' };

export default function AlbumsPage() {
  const albums = albumSummaries();
  const total = albums.reduce((n, a) => n + a.photos, 0);
  const picked = albums.reduce((n, a) => n + a.picked, 0);
  return (
    <div className="container section">
      <h1>團集會相簿</h1>
      <p className="muted">
        115 學年度各分團、各月份的團集會精華照片：{albums.length} 本相簿，從 {total.toLocaleString()} 張照片中去除重複、相似和模糊的照片，精選出 {picked.toLocaleString()} 張。每本相簿都可以連到 Google Drive 看全部照片。
      </p>
      <Suspense fallback={null}>
        <AlbumBrowser groups={groupByMonth(albums)} />
      </Suspense>
    </div>
  );
}
