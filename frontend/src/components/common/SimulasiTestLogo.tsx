import React, { useState } from 'react';
import { assetUrl } from '../../services/apiClient';
import { appStore } from '../../services/store';
import type { Branding } from '../../types';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto'; // 'light' for dark/teal backgrounds, 'dark' for white backgrounds
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  branding?: Branding; // Overrides the saved branding, for previews in the admin settings
}

/**
 * Official SimulasiTest Logo Component
 * Shows the logo uploaded in the admin settings, or the built-in mark below when there is none:
 * - Teal rounded icon with test paper, 3 bullet checklist items, and an emerald circular check badge at bottom right
 * - Clean bold wordmark "Simulasi" (in deep slate/white) and "Test" (in primary turquoise)
 */
export const SimulasiTestLogo: React.FC<LogoProps> = ({
  className = '',
  variant = 'auto',
  size = 'md',
  showText = true,
  branding = appStore.getState().branding,
}) => {
  const [failedUrl, setFailedUrl] = useState('');
  const customLogo = branding.logoUrl && branding.logoUrl !== failedUrl ? branding.logoUrl : null;
  const wordmark = showText && (!customLogo || branding.showText);

  // Dimensions based on size
  const iconSizes = {
    sm: { width: 28, height: 28, textClass: 'text-base' },
    md: { width: 34, height: 34, textClass: 'text-lg sm:text-xl' },
    lg: { width: 42, height: 42, textClass: 'text-2xl sm:text-3xl' },
    xl: { width: 56, height: 56, textClass: 'text-3xl sm:text-4xl' },
  };

  const currentSize = iconSizes[size] || iconSizes.md;

  // Text colors based on variant
  // On teal/dark hero/nav: variant="light" -> "Simulasi" is white, "Test" is cyan/light mint
  // On white background: variant="dark" -> "Simulasi" is #123032, "Test" is #0F9E9A
  const simulasiColor =
    variant === 'light'
      ? 'text-white'
      : variant === 'dark'
      ? 'text-[#123032]'
      : 'text-current';

  const testColor =
    variant === 'light'
      ? 'text-[#5BE8DE]'
      : 'text-[#0F9E9A]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Logo Icon Mark */}
      {customLogo ? <img
        src={assetUrl(customLogo)}
        alt={wordmark ? '' : 'SimulasiTest'}
        style={{ height: currentSize.height }}
        className="w-auto max-w-[180px] object-contain shrink-0"
        onError={() => setFailedUrl(customLogo)}
      /> : <svg
        width={currentSize.width}
        height={currentSize.height}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 drop-shadow-xs"
      >
        <defs>
          {/* Main squircle background gradient */}
          <linearGradient id="stLogoBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#14B8A6" />
            <stop offset="50%" stopColor="#0F9E9A" />
            <stop offset="100%" stopColor="#0D766E" />
          </linearGradient>

          {/* Liquid organic wave at the bottom-left */}
          <linearGradient id="stWaveGrad" x1="0%" y1="100%" x2="50%" y2="50%">
            <stop offset="0%" stopColor="#09534E" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0F9E9A" stopOpacity="0" />
          </linearGradient>

          {/* Floating test paper gradient */}
          <linearGradient id="stPaperGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E6F7F6" />
          </linearGradient>

          {/* Checkmark circle gradient */}
          <linearGradient id="stBadgeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2DD4BF" />
            <stop offset="100%" stopColor="#0D9488" />
          </linearGradient>

          {/* Soft shadow for the checkmark badge */}
          <filter id="badgeShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="1" dy="2" stdDeviation="2.5" floodColor="#042F2C" floodOpacity="0.35" />
          </filter>
        </defs>

        {/* 1. Squircle App-Icon Container */}
        <rect
          x="4"
          y="4"
          width="92"
          height="92"
          rx="26"
          fill="url(#stLogoBg)"
        />

        {/* 2. Organic fluid shade at bottom-left corner */}
        <path
          d="M 4 58 C 16 66 28 84 38 96 L 4 96 Z"
          fill="url(#stWaveGrad)"
        />

        {/* 3. Rounded Document / Test Paper */}
        <rect
          x="20"
          y="20"
          width="48"
          height="58"
          rx="10"
          fill="url(#stPaperGrad)"
        />

        {/* 4. Three Question / Checklist items (Bullet + Line) */}
        {/* Item 1 */}
        <circle cx="32" cy="35" r="4" fill="#0D9488" />
        <rect x="41" y="32.5" width="20" height="5" rx="2.5" fill="#0D9488" />

        {/* Item 2 */}
        <circle cx="32" cy="49" r="4" fill="#0D9488" />
        <rect x="41" y="46.5" width="20" height="5" rx="2.5" fill="#0D9488" />

        {/* Item 3 */}
        <circle cx="32" cy="63" r="4" fill="#0D9488" />
        <rect x="41" y="60.5" width="13" height="5" rx="2.5" fill="#0D9488" />

        {/* 5. Circular Verified / Passed Badge with Checkmark at bottom right */}
        <g filter="url(#badgeShadow)">
          <circle
            cx="72"
            cy="70"
            r="19"
            fill="url(#stBadgeGrad)"
            stroke="#FFFFFF"
            strokeWidth="3.5"
          />
          {/* Crisp Checkmark */}
          <path
            d="M 64 70.5 L 69.5 76 L 80.5 64.5"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>}

      {/* Brand Typography Wordmark "SimulasiTest" */}
      {wordmark && (
        <span className={`font-black tracking-tight leading-none ${currentSize.textClass}`}>
          <span className={`${simulasiColor} transition-colors`}>Simulasi</span>
          <span className={`${testColor} transition-colors`}>Test</span>
        </span>
      )}
    </div>
  );
};
