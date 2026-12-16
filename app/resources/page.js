import Link from 'next/link';
import ResourceList from './ResourceList';
import { getResources } from '@/lib/google';

export const revalidate = 300;
export const metadata = { title: '團集會資源庫', description: '宜一團與北區他團的團集會活動流程與教案。' };

export default async function ResourcesPage() {
  const { configured, error, items } = await getResources();
  return (
    <div className="container section" style={{ display: 'grid', gap: 24 }}>
      <header>
        <h1>團集會資源庫</h1>
        <p className="muted">
          歷年團集會的活動流程與教案。負責人依命名格式上傳到 Google Drive 資源庫資料夾，網站自動同步。
          　<Link href="/resources/process">團集會辦理流程 →</Link>
        </p>
      </header>
      {!configured && <p className="notice info">尚未設定資源庫資料夾。設定 Google Drive 後，資料夾內的檔案會自動出現在這裡。</p>}
      {error && <p className="notice">資源庫暫時無法讀取，請稍後再試。</p>}
      <ResourceList items={items} />
      <details className="box">
        <summary>檔案命名格式</summary>
        <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.9rem' }}>{`活動流程：{學年}_{團別}_{次數}_{主題}_{地點}_活動流程.docx
教　　案：{學年}_{團別}_{次數}_{主題}_{地點}_教案.docx
範　　例：115_蜂_02_淨灘_壯圍_活動流程.docx
他　　團：北七_115_蜂_02_淨灘_挖仔尾_活動流程.docx

團別請用單字：蟻／蜂／鹿／鷹／育。格式不符的檔案不會顯示。`}</pre>
      </details>
    </div>
  );
}
