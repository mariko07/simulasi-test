import React, { useState } from 'react';
import { assetUrl } from '../../services/apiClient';
import { appStore } from '../../services/store';
import type { Branding } from '../../types';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto'; // 'light' for dark/teal backgrounds, 'dark' (and 'auto') for white backgrounds
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean; // false shows the "Z" mark only
  tagline?: boolean; // use the full logo with the "Uji Potensi. Raih Prestasi." tagline
  branding?: Branding; // Overrides the saved branding, for previews in the admin settings
}

// Heights in px. The compact lockup is ~5.3:1, the full lockup with tagline ~5.1:1.
const heights = { sm: 30, md: 36, lg: 48, xl: 64 };
const taglineHeights = { sm: 40, md: 52, lg: 68, xl: 88 };

/**
 * ZonaTest.id logo (assets in /public/brand, generated from the supplied logo.png).
 * Shows the logo uploaded in the admin settings when there is one, otherwise the built-in brand logo:
 * - compact lockup: "Z" mark + ZonaTest.id wordmark (default)
 * - full lockup with tagline (tagline prop)
 * - mark only (showText={false})
 * The "light" variant has the dark navy parts recoloured white so it stays readable on dark/teal backgrounds.
 */
export const SimulasiTestLogo: React.FC<LogoProps> = ({
  className = '',
  variant = 'auto',
  size = 'md',
  showText = true,
  tagline = false,
  branding = appStore.getState().branding,
}) => {
  const [failedUrl, setFailedUrl] = useState('');
  const customLogo = branding.logoUrl && branding.logoUrl !== failedUrl ? branding.logoUrl : null;
  const wordmark = showText && (!customLogo || branding.showText);
  const light = variant === 'light';

  if (customLogo) {
    return (
      <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
        <img
          src={assetUrl(customLogo)}
          alt={wordmark ? '' : 'ZonaTest.id'}
          style={{ height: heights[size] }}
          className="w-auto max-w-[180px] object-contain shrink-0"
          onError={() => setFailedUrl(customLogo)}
        />
        {wordmark && (
          <span className="font-black tracking-tight leading-none text-lg sm:text-xl">
            <span className={light ? 'text-white' : 'text-[#012556]'}>ZonaTest</span>
            <span className="text-[#00D9AD]">.id</span>
          </span>
        )}
      </div>
    );
  }

  const file = !showText ? 'logo-mark' : tagline ? 'logo-full' : 'logo-compact';
  const height = tagline && showText ? taglineHeights[size] : heights[size];

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src={`/brand/${file}${light ? '-light' : ''}.png`}
        alt="ZonaTest.id"
        style={{ height }}
        className="w-auto object-contain shrink-0"
        draggable={false}
      />
    </div>
  );
};
