import { notFound } from 'next/navigation';
import Gallery from '@/components/Gallery';
import TeamChip from '@/components/TeamChip';
import { getAlbums, getAlbumById } from '@/lib/photos';
import { fmtRange } from '@/lib/date';

export function generateStaticParams() {
  return getAlbums().map((a) => ({ id: a.id }));
}
export const dynamicParams = false;

export function generateMetadata({ params }) {
  const a = getAlbumById(params.id);
  return a ? { title: `${a.title}｜相簿`, description: `${a.theme ? `${a.theme}・` : ''}${a.title}，精選 ${a.picked} 張照片。` } : {};
}

export default function AlbumPage({ params }) {
  const album = getAlbumById(params.id);
  if (!album) notFound();
  const photos = album.items.filter((i) => !i.video);
  const videos = album.items.filter((i) => i.video);
  const groups = [{ key: 'photos', label: '', items: photos }];
  if (videos.length) groups.push({ key: 'videos', label: `影片（${videos.length}）`, items: videos });
  return (
    <div className="container section">
      <p className="small"><a href="/albums">← 全部相簿</a>{album.team !== 'all' && <> ・ <a href={`/albums?team=${album.team}`}>只看這個分團</a></>}</p>
      <h1 style={{ marginBottom: 6 }}>{album.title}</h1>
      <div className="meta" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
        <TeamChip slug={album.team} />
        {album.date && <span>{fmtRange(album.date, album.endDate)}</span>}
        {album.theme && <span className="chip joint">{album.theme}</span>}
      </div>
      <p className="notice info small" style={{ marginBottom: 20 }}>
        這裡是精選的 {album.picked} 張照片（全部 {album.photos} 張，已略過重複、相似和模糊的照片）。
        想看全部照片或下載原檔：<a href={album.url} target="_blank" rel="noreferrer">到 Google Drive 看全部 ↗</a>
      </p>
      <Gallery groups={groups} title={album.title} />
    </div>
  );
}
