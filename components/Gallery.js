'use client';
import { useCallback, useEffect, useState } from 'react';
import { monthLabel } from '@/lib/date';

export default function Gallery({ groups }) {
  const flat = groups.flatMap((g) => g.items);
  const [idx, setIdx] = useState(null);
  const close = useCallback(() => setIdx(null), []);
  const move = useCallback((d) => setIdx((i) => (i === null ? i : (i + d + flat.length) % flat.length)), [flat.length]);

  useEffect(() => {
    if (idx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [idx, close, move]);

  let n = -1;
  const cur = idx !== null ? flat[idx] : null;
  return (
    <>
      {groups.map((g) => (
        <section key={g.month}>
          <div className="month-label">{monthLabel(g.month)}</div>
          <div className="masonry">
            {g.items.map((p) => {
              n += 1;
              const i = n;
              return (
                <button key={p.id} onClick={() => setIdx(i)} aria-label={`放大 ${p.album || p.name}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.src} alt={p.album || p.name} width={p.w} height={p.h} loading="lazy" referrerPolicy="no-referrer" />
                </button>
              );
            })}
          </div>
        </section>
      ))}
      {cur && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="照片檢視" onClick={close}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={cur.full} alt={cur.album || cur.name} onClick={(e) => e.stopPropagation()} referrerPolicy="no-referrer" />
          <button className="lb-btn prev" aria-label="上一張" onClick={(e) => { e.stopPropagation(); move(-1); }}>‹</button>
          <button className="lb-btn next" aria-label="下一張" onClick={(e) => { e.stopPropagation(); move(1); }}>›</button>
          <button className="lb-btn close" aria-label="關閉" onClick={close}>✕</button>
          <div className="cap">{cur.album} · {idx + 1} / {flat.length}</div>
        </div>
      )}
    </>
  );
}
