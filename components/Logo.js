export default function Logo({ className }) {
  return (
    <svg className={className} viewBox="0 0 40 40" aria-hidden="true">
      <circle cx="20" cy="20" r="20" fill="#2D6A4F" />
      <circle cx="28" cy="12" r="4" fill="#E9C46A" />
      <path d="M4 28 L14 14 L20 22 L25 16 L36 28 Z" fill="#B7D3C2" />
      <path d="M3 30 q4.5-3 9 0 t9 0 t9 0 t9 0 V34 a20 20 0 0 1 -36 0z" fill="#457B9D" />
    </svg>
  );
}
