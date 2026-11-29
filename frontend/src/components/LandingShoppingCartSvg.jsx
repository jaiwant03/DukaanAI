import { useId } from 'react';

/**
 * Crisp scalable 3D-styled wire shopping cart carrying gradient retail bags.
 */
export default function LandingShoppingCartSvg({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  const violetId = `bagViolet-${uid}`;
  const cyanId = `bagCyan-${uid}`;
  const chromeId = `cartChrome-${uid}`;

  return (
    <svg className={className} viewBox="0 0 180 155" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={violetId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#a855f7" />
          <stop offset="55%" stopColor="#7c3aed" />
          <stop offset="100%" stopColor="#ec4899" />
        </linearGradient>
        <linearGradient id={cyanId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#2dd4bf" />
          <stop offset="55%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id={chromeId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#e2e8f0" />
          <stop offset="50%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <ellipse cx="96" cy="144" rx="54" ry="8" fill="#cbd5e1" opacity="0.48" />
      <path
        d="M66 28 C66 18 82 18 82 28"
        stroke="#7e22ce"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="52" y="28" width="44" height="58" rx="6" fill={`url(#${violetId})`} />
      <path
        d="M108 18 C108 8 128 8 128 18"
        stroke="#0284c7"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <rect x="92" y="18" width="50" height="68" rx="6" fill={`url(#${cyanId})`} />
      <path d="M132 18 L142 22 L142 86 L132 82 Z" fill="#0369a1" opacity="0.35" />
      <path
        d="M12 24 H34 L50 96 H144 L158 50 H42"
        stroke={`url(#${chromeId})`}
        strokeWidth="5.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M46 66 H152 M48 82 H147 M72 50 L75 96 M98 50 L98 96 M124 50 L121 96"
        stroke="#94a3b8"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path d="M10 24 H28" stroke="#64748b" strokeWidth="7" strokeLinecap="round" />
      <path
        d="M50 96 L44 114 H142"
        stroke="#94a3b8"
        strokeWidth="4.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="58" cy="128" r="10" fill="#475569" />
      <circle cx="58" cy="128" r="4.5" fill="#e2e8f0" />
      <circle cx="132" cy="128" r="10" fill="#475569" />
      <circle cx="132" cy="128" r="4.5" fill="#e2e8f0" />
    </svg>
  );
}
