import Link from 'next/link';
import { KID_TEAMS, getTeam } from '@/lib/teams';
import { JOIN_CONDITIONS, JOIN_STEPS, FEE_NOTE } from '@/lib/content';

export const metadata = { title: '入團須知', description: '荒野親子團宜一團各分團年齡、入團條件、費用與報名流程。' };

export default function GuidePage() {
  const parents = getTeam('parents');
  return (
    <div className="container section" style={{ display: 'grid', gap: 40 }}>
      <header>
        <h1>入團須知</h1>
        <p className="prose">
          荒野親子團是「易子而教、親子共學」的自然教育共學團體，隸屬於荒野保護協會，以生態、生活、生命三生教育為主要內涵，以自然環境為主要學習場域（<Link href="/about">認識親子團宗旨與生活規律</Link>）。
          各分團皆採<strong>混齡小隊</strong>制度——你的孩子不會在你的小隊，家長與孩子在不同小隊相互學習。
        </p>
      </header>

      <section>
        <h2>各分團年齡與定位</h2>
        <div className="table-wrap">
          <table className="stack-table">
            <thead>
              <tr><th>分團</th><th>年齡對象</th><th>教育重點</th><th>活動特色</th></tr>
            </thead>
            <tbody>
              {[...KID_TEAMS, parents].map((t) => (
                <tr key={t.slug}>
                  <td><Link href={`/teams/${t.slug}`}>{t.emoji} {t.name}</Link></td>
                  <td data-label="年齡對象">{t.ages}</td>
                  <td data-label="教育重點">{t.focus}</td>
                  <td data-label="活動特色" style={{ whiteSpace: 'normal' }}>{t.features}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section>
        <h2>入團基本條件（適用各分團）</h2>
        <div className="grid grid-2">
          {JOIN_CONDITIONS.map((c, i) => (
            <div key={c.title} className="card">
              <h3>{i + 1}. {c.title}</h3>
              <p style={{ margin: 0 }}>{c.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>各分團專屬說明</h2>
        <div className="grid grid-2">
          {KID_TEAMS.map((t) => (
            <div key={t.slug} className="card" style={{ borderTop: `5px solid ${t.color}` }}>
              <h3>{t.emoji} {t.name}（{t.ages}）</h3>
              <p style={{ margin: 0 }}>{t.intro}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>費用（115 學年度）</h2>
        <p className="card" style={{ margin: 0 }}>{FEE_NOTE}</p>
      </section>

      <section>
        <h2>報名流程</h2>
        <ol className="steps">
          {JOIN_STEPS.map((s) => (
            <li key={s.title}><b>{s.title}</b><span>{s.note}</span></li>
          ))}
        </ol>
        <p style={{ marginTop: 16 }}><Link href="/join" className="btn">查看招生資訊 →</Link></p>
      </section>
    </div>
  );
}
