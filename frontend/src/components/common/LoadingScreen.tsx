import React, { useState } from 'react';
import { SimulasiTestLogo } from './SimulasiTestLogo';

const Spinner: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => {
  // Same wall-clock phase as the static loader in index.html, so the rotation does not restart on hand-over.
  // Computed once: changing it on a later render would restart the animation.
  const [delay] = useState(() => `-${Date.now() % 1000}ms`);
  return (
    <span
      className={`inline-block rounded-full border-2 border-[#0F9E9A]/25 border-t-[#0F9E9A] animate-spin ${className}`}
      style={{ animationDelay: delay }}
      role="status"
      aria-label="Memuat"
    />
  );
};

/** Full-page loading state: ZonaTest.id logo with a spinner. */
export const LoadingScreen: React.FC = () => (
  <div className="min-h-screen bg-white text-[#304B47] flex flex-col items-center justify-center gap-5">
    <SimulasiTestLogo variant="dark" size="lg" />
    {/* Fixed width: the row does not change size when the web font replaces the fallback font, so the spinner never shifts.
        Keep in sync with the static loader in index.html. */}
    <div className="w-[190px] flex items-center gap-2.5 text-sm leading-5 font-semibold text-[#687D78]">
      <Spinner className="w-5 h-5 shrink-0" />
      <span className="whitespace-nowrap">Memuat ZonaTest.id...</span>
    </div>
  </div>
);

/** Loading state inside a page layout (member/admin content area). */
export const LoadingInline: React.FC = () => (
  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#687D78] py-6">
    <Spinner className="w-4 h-4" />
    <span>Memuat...</span>
  </div>
);
