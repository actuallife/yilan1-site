import Link from 'next/link';
import MountainSea from '@/components/MountainSea';
import RecruitBanner from '@/components/RecruitBanner';
import { KID_TEAMS } from '@/lib/teams';
import { JOIN_STEPS } from '@/lib/content';
import { getRecruitStatus } from '@/lib/notion';

export const revalidate = 300;
export const metadata = { title: '如何加入', description: '歡迎新家庭加入荒野親子團宜一團：招生說明會、分團年齡、加入流程與注意事項。' };

const NOTES = [
  { icon: '🔄', title: '易子而教', body: '孩子和家長分屬不同小隊，由其他家長擔任導引員帶領，彼此學習。' },
  { icon: '👨‍👩‍👧', title: '家長陪同', body: '每次團集會至少一位家長參加育成活動，不是「送孩子就走」的課程。' },
  { icon: '📅', title: '全年參與', body: '每月一次團集會，全年約 11 次。請假需提前告知月召。' },
  { icon: '🤝', title: '承擔工作', body: '親子團由志工家長共同運作，鼓勵逐步參與導引員訓練與分團工作。' },
];

export default async function JoinPage() {
  const status = await getRecruitStatus();
  return (
    <>
      <section className="hero compact">
        <div className="container">
          <h1>歡迎加入宜一團</h1>
          <p className="theme">和孩子一起，從山的源頭走到海的盡頭。</p>
        </div>
        <MountainSea />
      </section>

      <div className="container section" style={{ display: 'grid', gap: 40 }}>
        <RecruitBanner status={status} />

        <section>
          <h2>孩子適合哪個分團？</h2>
          <div className="grid grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {KID_TEAMS.map((t) => (
              <Link key={t.slug} href={`/teams/${t.slug}`} className="team-card" style={{ '--c': t.color, '--tc': t.textColor || t.color }}>
                <div className="emoji">{t.emoji}</div>
                <h3>{t.name}</h3>
                <div className="ages">{t.ages}</div>
                <p>{t.focus}</p>
              </Link>
            ))}
          </div>
          <p className="small muted" style={{ marginTop: 8 }}>以 9 月新學年的年級計算。家長一律加入育成會。</p>
        </section>

        <section>
          <h2>加入五步驟</h2>
          <ol className="steps">
            {JOIN_STEPS.map((s) => (
              <li key={s.title}><b>{s.title}</b><span>{s.note}</span></li>
            ))}
          </ol>
        </section>

        <section>
          <h2>加入前請先了解</h2>
          <div className="grid grid-2" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
            {NOTES.map((n) => (
              <div key={n.title} className="card">
                <h3>{n.icon} {n.title}</h3>
                <p style={{ margin: 0 }}>{n.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="card" style={{ textAlign: 'center' }}>
          <h2>還有問題嗎？</h2>
          <p>歡迎來信詢問，或先閱讀完整的入團須知。</p>
          <div className="btn-row" style={{ justifyContent: 'center' }}>
            <a className="btn" href={`mailto:${process.env.NEXT_PUBLIC_CONTACT_EMAIL || ''}?subject=${encodeURIComponent('詢問加入宜一團')}`}>✉️ 寄信詢問</a>
            {process.env.NEXT_PUBLIC_BROCHURE_URL ? (
              <a className="btn ghost" style={{ color: 'var(--forest)' }} href={process.env.NEXT_PUBLIC_BROCHURE_URL} target="_blank" rel="noreferrer">📄 下載招生簡章</a>
            ) : (
              <Link className="btn ghost" style={{ color: 'var(--forest)' }} href="/guide">📄 入團須知</Link>
            )}
          </div>
        </section>
      </div>
    </>
  );
}
