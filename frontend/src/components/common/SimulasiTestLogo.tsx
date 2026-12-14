import React from 'react';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'auto'; // 'light' for dark/teal backgrounds, 'dark' (and 'auto') for white backgrounds
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean; // false shows the "Z" mark only
  tagline?: boolean; // use the full logo with the "Uji Potensi. Raih Prestasi." tagline
}

// Heights in px. The compact lockup is ~5.4:1, the full lockup with tagline ~5.1:1.
const heights = { sm: 30, md: 36, lg: 48, xl: 64 };
const taglineHeights = { sm: 40, md: 52, lg: 68, xl: 88 };

/**
 * ZonaTest.id logo. It always uses the files in /public/brand (generated from the project's logo.png), so the site
 * looks the same on every machine and no database setting can replace it.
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
}) => {
  const file = !showText ? 'logo-mark' : tagline ? 'logo-full' : 'logo-compact';
  const height = tagline && showText ? taglineHeights[size] : heights[size];

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      <img
        src={`/brand/${file}${variant === 'light' ? '-light' : ''}.png`}
        alt="ZonaTest.id"
        style={{ height }}
        className="w-auto object-contain shrink-0"
        draggable={false}
      />
    </div>
  );
};
