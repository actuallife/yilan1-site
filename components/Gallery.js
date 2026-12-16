'use client';
import { useCallback, useEffect, useMemo, useState } from 'react';

const PAGE = 120;

// 相簿照片牆：groups = [{ key, label, items: [{ id, name, src, full, view, video }] }]
export default function Gallery({ groups, title }) {
  const [filter, setFilter] = useState('');
  const [shown, setShown] = useState(PAGE);
  const visible = useMemo(() => (filter ? groups.filter((g) => g.key === filter) : groups), [groups, filter]);
  const flat = useMemo(() => visible.flatMap((g) => g.items), [visible]);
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

  // 觸控左右滑動切換
  const [touchX, setTouchX] = useState(null);
  const onTouchEnd = (e) => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
    setTouchX(null);
  };

  const named = groups.filter((g) => g.label);
  let n = -1;
  const cur = idx !== null ? flat[idx] : null;
  return (
    <>
      {named.length > 1 && groups.length > 2 && (
        <div className="pills" role="group" aria-label="小隊或分組">
          <button aria-pressed={!filter} onClick={() => { setFilter(''); setShown(PAGE); }}>全部</button>
          {groups.map((g) => (
            <button key={g.key} aria-pressed={filter === g.key} onClick={() => { setFilter(g.key); setShown(PAGE); }}>
              {g.label || '其他'}（{g.items.length}）
            </button>
          ))}
        </div>
      )}
      {visible.map((g) => {
        if (n + 1 >= shown) return null;
        return (
          <section key={g.key}>
            {g.label && visible.length > 1 && <div className="month-label">{g.label}</div>}
            <div className="photo-grid">
              {g.items.map((p) => {
                n += 1;
                if (n >= shown) return null;
                const i = n;
                return (
                  <button key={p.id} onClick={() => setIdx(i)} aria-label={`放大第 ${i + 1} 張${p.video ? '（影片）' : ''}`} className={p.video ? 'video' : undefined}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.src} alt="" loading="lazy" referrerPolicy="no-referrer" />
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
      {flat.length > shown && (
        <p style={{ textAlign: 'center', marginTop: 20 }}>
          <button className="btn" onClick={() => setShown((s) => s + PAGE * 2)}>
            再顯示更多（還有 {flat.length - shown} 張）
          </button>
        </p>
      )}
      {cur && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="照片檢視"
          onClick={close}
          onTouchStart={(e) => setTouchX(e.touches[0].clientX)}
          onTouchEnd={onTouchEnd}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img key={cur.id} src={cur.full} alt={title || ''} onClick={(e) => e.stopPropagation()} referrerPolicy="no-referrer" />
          {cur.video && (
            <a className="lb-play" href={cur.view} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
              ▶ 在 Google Drive 播放影片
            </a>
          )}
          <button className="lb-btn prev" aria-label="上一張" onClick={(e) => { e.stopPropagation(); move(-1); }}>‹</button>
          <button className="lb-btn next" aria-label="下一張" onClick={(e) => { e.stopPropagation(); move(1); }}>›</button>
          <button className="lb-btn close" aria-label="關閉" onClick={close}>✕</button>
          <div className="cap">
            {cur.sub ? `${cur.sub} · ` : ''}{idx + 1} / {flat.length} ·{' '}
            <a href={cur.view} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>開啟原檔</a>
          </div>
        </div>
      )}
    </>
  );
}
