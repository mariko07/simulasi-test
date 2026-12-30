import React from 'react';

/** Bar at the top of the screen, filled by useScrollEffects as the page is scrolled. */
export const ScrollProgress: React.FC = () => (
  <div
    data-progress
    aria-hidden="true"
    className="fixed top-0 inset-x-0 h-1 z-40 origin-left bg-[#FFF1C9] pointer-events-none"
    style={{ transform: 'scaleX(0)' }}
  />
);
