import Link from 'next/link';
import { PROCESS_STEPS } from '@/lib/content';

export const metadata = { title: '團集會辦理流程' };

export default function ProcessPage() {
  return (
    <div className="container section" style={{ maxWidth: 860 }}>
      <p className="small"><Link href="/resources">← 資源庫</Link></p>
      <h1>團集會辦理流程</h1>
      <p className="muted">月召與導引員辦理一次團集會的六步驟標準作業。</p>
      <ol className="steps vertical">
        {PROCESS_STEPS.map((s) => (
          <li key={s.title}>
            <b>{s.title}　<span className="chip">{s.when}</span></b>
            <span>{s.body}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
