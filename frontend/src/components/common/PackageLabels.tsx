import React from 'react';
import { Star } from 'lucide-react';
import type { ExamPackage, QuestionTier } from '../../types';

export const tierLabels: Record<QuestionTier, string> = { free: 'Gratis', paid: 'Berbayar', premium: 'Premium' };
export const tierOrder: QuestionTier[] = ['free', 'paid', 'premium'];

/** "Premium" and subcategory labels of a package card; renders nothing for an ordinary package. */
export const PackageLabels: React.FC<{ pkg: ExamPackage }> = ({ pkg }) => {
  if (!pkg.isPremium && !pkg.subcategoryName) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {pkg.isPremium && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-extrabold">
          <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
          Premium · Soal Terbaru
        </span>
      )}
      {pkg.subcategoryName && (
        <span className="px-2 py-0.5 rounded-md bg-[#F8FAF9] text-[#687D78] border border-[#E3ECE7] text-[10px] font-bold">
          {pkg.subcategoryName}
        </span>
      )}
    </div>
  );
};
