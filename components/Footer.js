import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container cols">
        <div>
          <strong>荒野保護協會 宜蘭親子團第一團</strong>
          <p className="small" style={{ margin: '6px 0 0' }}>
            易子而教・親子共學｜尊重生命・愛護環境・棲地守護・回饋社會
          </p>
        </div>
        <div className="small">
          <Link href="/about">關於親子團</Link>　·　<Link href="/join">如何加入</Link>　·　<Link href="/guide">入團須知</Link>　·　
          <Link href="/process">團集會辦理流程</Link>　·　
          <Link href="/process#finance">財務請款</Link>　·　
          <Link href="/resources">團集會資源庫</Link>　·　
          <a href="https://sites.google.com/sowfamily.org/portal/Home" target="_blank" rel="noreferrer">親子團協作平台</a>　·　
          <a href="https://www.sow.org.tw/" target="_blank" rel="noreferrer">荒野保護協會</a>
        </div>
      </div>
    </footer>
  );
}
