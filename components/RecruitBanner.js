import { fmtDate, todayTW } from '@/lib/date';

export default function RecruitBanner({ status }) {
  if (status.open) {
    return (
      <div className="recruit-banner open">
        <div>
          <strong>🌱 招生中！</strong>
          <div className="small">招生說明會：{fmtDate(status.briefingDate, { year: true })}，歡迎線上填寫入團報名表。</div>
        </div>
        <a className="btn" href={status.signupUrl} target="_blank" rel="noreferrer">填寫入團報名表</a>
      </div>
    );
  }
  const upcoming = status.briefingDate && status.briefingDate >= todayTW();
  return (
    <div className="recruit-banner closed">
      <div>
        <strong>{upcoming ? '📣 下次招生說明會' : '本年度招生已截止'}</strong>
        <div className="small">
          {upcoming
            ? `${fmtDate(status.briefingDate, { year: true })}下午，說明會期間將開放線上報名。`
            : '每年約 5 月舉辦招生說明會，歡迎持續關注最新公告。'}
        </div>
      </div>
    </div>
  );
}
