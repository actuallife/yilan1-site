'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import Logo from './Logo';
import { SIGNUP_URL } from '@/lib/content';

// 選單順序：認識我們 → 參加活動 → 想加入 → 幹部與志工
const NAV = [
  { href: '/about', label: '關於我們' },
  { href: '/organization', label: '組織架構' },
  { href: '/teams', label: '分團' },
  { href: '/calendar', label: '行事曆' },
  // 宜一團既有的報名網頁，開新視窗
  { href: SIGNUP_URL, label: '團集會報名', external: true },
  { href: '/albums', label: '相簿' },
  { href: '/guide', label: '入團須知' },
  { href: '/join', label: '如何加入' },
  { href: '/resources', label: '團集會資源庫' },
  { href: '/process', label: '團集會辦理與請款' },
  { href: '/meetings', label: '團務會議' },
];

export default function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);
  return (
    <header className="site-header">
      <a href="#main" className="skip">跳到主要內容</a>
      <div className="container bar">
        <Link href="/" className="brand">
          <Logo className="brand-mark" />
          <span>
            荒野親子團 宜一團
            <small>宜蘭第一團・山與海～從源頭到盡頭</small>
          </span>
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>
          {open ? '關閉' : '選單'}
        </button>
        <nav id="nav" className={`nav ${open ? 'open' : ''}`} aria-label="主選單">
          {NAV.map((n) =>
            n.external ? (
              <a key={n.href} href={n.href} target="_blank" rel="noreferrer" className="nav-signup">
                {n.label}<span className="sr-only">（開新視窗）</span>
              </a>
            ) : (
              <Link key={n.href} href={n.href} aria-current={pathname.startsWith(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ),
          )}
          <Link href="/search" className="search-link" aria-current={pathname === '/search' ? 'page' : undefined}>
            🔍 搜尋
          </Link>
        </nav>
      </div>
    </header>
  );
}
