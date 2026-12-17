import Link from 'next/link';
import { PROCESS_STEPS, FINANCE_115, ORG_GROUPS } from '@/lib/content';

export const metadata = { title: '團集會辦理流程與財務請款', description: '宜一團團集會辦理的標準作業，以及 115 年度財務請款流程。' };

export default function ProcessPage() {
  const treasurer = ORG_GROUPS.find((g) => g.role === '財務組長')?.name;
  const f = FINANCE_115;
  return (
    <div className="container section" style={{ maxWidth: 860, display: 'grid', gap: 40 }}>
      <div>
        <h1>團集會辦理流程與財務請款</h1>
        <p className="muted">月召與導引員辦理一次團集會的標準作業，以及團集會後的請款方式。</p>
        <nav className="tabs-inline" aria-label="本頁區塊">
          <a href="#steps">團集會辦理流程</a>
          <a href="#finance">財務請款流程</a>
          <Link href="/resources">團集會資源庫 →</Link>
        </nav>
      </div>

      <div id="steps">
        <h2>團集會辦理流程</h2>
        <ol className="steps vertical">
          {PROCESS_STEPS.map((s) => (
            <li key={s.title}>
              <b>{s.title}　<span className="chip">{s.when}</span></b>
              <span>{s.body}</span>
            </li>
          ))}
        </ol>
      </div>

      <section id="finance">
        <h2>{f.year} 年度財務請款流程</h2>
        <p className="notice" style={{ margin: '0 0 16px' }}>★ {f.deadline}</p>
        <ol className="steps vertical">
          {f.steps.map((s, i) => (
            <li key={i}>
              <b>{s.who}</b>
              <span>{s.body}</span>
            </li>
          ))}
        </ol>

        <h3 style={{ marginTop: 28 }}>請款請註明</h3>
        <ol className="finance-list">
          {f.fields.map((x) => (
            <li key={x.title}>
              <strong>{x.title}</strong>
              <span>{x.body}</span>
            </li>
          ))}
        </ol>
        <p className="small muted" style={{ marginBottom: 0 }}>
          {treasurer && <>財務組長：{treasurer}。</>}{f.note}
        </p>
      </section>
    </div>
  );
}
