// 首頁英雄區的山與海插畫
export default function MountainSea({ className = 'hero-art' }) {
  return (
    <svg className={className} viewBox="0 0 1440 160" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0 110 L140 40 L240 90 L380 20 L520 95 L640 55 L760 100 L900 30 L1040 90 L1180 50 L1300 95 L1440 60 V160 H0Z" fill="#1b4332" opacity="0.55" />
      <path d="M0 130 L180 75 L330 120 L470 70 L640 125 L820 80 L980 122 L1150 85 L1300 120 L1440 95 V160 H0Z" fill="#2d6a4f" opacity="0.7" />
      <path d="M0 138 C120 128 240 148 360 138 S600 128 720 138 960 148 1080 138 1320 128 1440 138 V160 H0Z" fill="#a8dadc" opacity="0.65" />
      <path d="M0 148 C120 140 240 156 360 148 S600 140 720 148 960 156 1080 148 1320 140 1440 148 V160 H0Z" fill="#f6f1e7" />
    </svg>
  );
}
