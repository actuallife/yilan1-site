import TeamChip from '@/components/TeamChip';
import { fmtDate, fmtRange } from '@/lib/date';

// 一本相簿的封面卡片（相簿頁、分團頁、首頁共用）
export default function AlbumCard({ album, showTeam = true }) {
  const when = album.date ? fmtRange(album.date, album.endDate) : album.month ? `${Number(album.month.slice(5))}月` : '';
  return (
    <a href={`/albums/${album.id}`} className="album-card">
      <div className="cover">
        {album.cover && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={album.cover} alt="" loading="lazy" referrerPolicy="no-referrer" />
        )}
        <span className="count">精選 {album.picked} 張{album.videos ? ` · 🎬 ${album.videos}` : ''}</span>
      </div>
      <div className="body">
        <div className="meta">
          {showTeam && <TeamChip slug={album.team} />}
          <span className="small muted">{when}</span>
        </div>
        <h3>{album.title}</h3>
      </div>
    </a>
  );
}
