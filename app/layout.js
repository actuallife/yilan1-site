import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || 'https://wilderness-ila.vercel.app'),
  title: { default: '荒野親子團 宜一團', template: '%s｜荒野親子團 宜一團' },
  description: '荒野保護協會宜蘭親子團第一團官方網站：公告、行事曆、分團介紹、相簿與入團資訊。115 學年度主題「山與海～從源頭到盡頭」。',
  openGraph: { siteName: '荒野親子團 宜一團', locale: 'zh_TW', type: 'website' },
};

export const viewport = { width: 'device-width', initialScale: 1, themeColor: '#2D6A4F' };

export default function RootLayout({ children }) {
  return (
    <html lang="zh-Hant-TW">
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
