import Link from 'next/link';

export default function TeamCard({ team }) {
  return (
    <Link href={`/teams/${team.slug}`} className="team-card" style={{ '--c': team.color, '--tc': team.textColor || team.color }}>
      <div className="emoji" aria-hidden="true">{team.emoji}</div>
      <h3>{team.name}</h3>
      <div className="ages">{team.ages}</div>
      <p>{team.focus}</p>
    </Link>
  );
}
