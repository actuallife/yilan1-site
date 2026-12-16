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
  return a ? { title: `${a.title}｜相簿`, description: `${a.theme ? `${a.theme}・` : ''}${a.title}，共 ${a.count} 張照片與影片。` } : {};
}

export default function AlbumPage({ params }) {
  const album = getAlbumById(params.id);
  if (!album) notFound();
  const groups = [];
  for (const it of album.items) {
    const key = it.sub || '_';
    let g = groups.find((x) => x.key === key);
    if (!g) groups.push((g = { key, label: it.sub, items: [] }));
    g.items.push(it);
  }
  groups.sort((a, b) => (a.label ? 1 : 0) - (b.label ? 1 : 0));
  return (
    <div className="container section">
      <p className="small"><a href="/albums">← 全部相簿</a>{album.team !== 'all' && <> ・ <a href={`/albums?team=${album.team}`}>只看這個分團</a></>}</p>
      <h1 style={{ marginBottom: 6 }}>{album.title}</h1>
      <div className="meta" style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginBottom: 20 }}>
        <TeamChip slug={album.team} />
        {album.date && <span>{fmtRange(album.date, album.endDate)}</span>}
        {album.theme && <span className="chip joint">{album.theme}</span>}
        <span className="muted small">照片 {album.photos} 張{album.videos ? `、影片 ${album.videos} 部` : ''}</span>
        <a className="small" href={album.url} target="_blank" rel="noreferrer">在 Google Drive 開啟（可下載）↗</a>
      </div>
      <Gallery groups={groups} title={album.title} />
    </div>
  );
}
