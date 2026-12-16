import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container section" style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 64 }} aria-hidden="true">🍂</div>
      <h1>迷路了嗎？</h1>
      <p className="muted">找不到這個頁面，可能已經移動或刪除。</p>
      <Link href="/" className="btn">回到首頁</Link>
    </div>
  );
}
