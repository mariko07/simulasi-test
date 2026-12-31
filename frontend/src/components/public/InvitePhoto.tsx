import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

/**
 * Sign-up banner art: a cut-out photo of a man pointing up and to the right at a badge.
 * Everything shares one SVG coordinate space, so the badge stays above his fingers at any width.
 * The photo is /public/brand/cta-orang.webp (752 × 1000, transparent background).
 */
export const InvitePhoto: React.FC<{ signedIn: boolean; className?: string }> = ({ signedIn, className }) => {
  const reduceMotion = useReducedMotion();
  const loop = (duration: number) => ({ duration, repeat: Infinity, ease: 'easeInOut' as const });

  return (
    <svg
      viewBox="0 0 440 440"
      preserveAspectRatio="xMidYMax meet"
      role="img"
      aria-label={signedIn ? 'Seorang pria menunjuk ajakan untuk lanjut berlatih' : 'Seorang pria menunjuk bonus 35 poin saat daftar'}
      className={className}
    >
      <circle cx="200" cy="282" r="158" fill="#CBECE8" />
      <circle cx="200" cy="282" r="112" fill="#B7E4DF" />
      <circle cx="26" cy="330" r="10" fill="#F7B538" opacity="0.8" />
      <circle cx="406" cy="372" r="14" fill="#0F9E9A" opacity="0.25" />
      <circle cx="56" cy="50" r="7" fill="#0F9E9A" opacity="0.35" />

      <image href="/brand/cta-orang.webp" x="40" y="70" width="278" height="370" />

      {/* Small accent strokes between his finger and the badge */}
      <path d="M329 160 l13 -11 M337 177 l16 -2 M307 156 l1 -16" stroke="#F7B538" strokeWidth="5" strokeLinecap="round" />

      {/* Badge he is pointing at */}
      <motion.g animate={reduceMotion ? undefined : { y: [0, -6, 0] }} transition={loop(2.6)}>
        <rect x="204" y="60" width="230" height="72" rx="22" fill="#fff" />
        <text x="319" y={signedIn ? 104 : 94} textAnchor="middle" fontSize={signedIn ? 22 : 25} fontWeight="800" fill="#0C807D">
          {signedIn ? 'Yuk, latihan lagi!' : 'Gratis 35 Poin'}
        </text>
        {!signedIn && (
          <text x="319" y="116" textAnchor="middle" fontSize="14" fontWeight="600" fill="#687D78">
            saat daftar akun baru
          </text>
        )}
      </motion.g>

      {/* Score card */}
      <motion.g animate={reduceMotion ? undefined : { y: [0, -8, 0] }} transition={loop(3.4)}>
        <rect x="4" y="116" width="72" height="64" rx="14" fill="#fff" />
        <rect x="17" y="152" width="12" height="14" rx="3" fill="#A8DDD5" />
        <rect x="35" y="142" width="12" height="24" rx="3" fill="#5CC4BF" />
        <rect x="53" y="128" width="12" height="38" rx="3" fill="#0F9E9A" />
      </motion.g>

      {/* Done card */}
      <motion.g animate={reduceMotion ? undefined : { y: [0, 7, 0] }} transition={loop(3)}>
        <rect x="348" y="258" width="64" height="64" rx="18" fill="#fff" />
        <circle cx="380" cy="290" r="18" fill="#0F9E9A" />
        <path d="M371 290 l6 6 l12 -13" fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      </motion.g>
    </svg>
  );
};
