import React, { useState } from 'react';
import { BookOpen, GraduationCap, Award, Briefcase, Building2, Languages, Sparkles } from 'lucide-react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackCategory?: 'asn' | 'kampus' | 'beasiswa' | 'kerja' | 'bahasa' | 'profesi' | 'default';
  fallbackText?: string;
  className?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt = 'SimulasiTest',
  fallbackCategory = 'default',
  fallbackText,
  className = '',
  ...props
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const getCategoryStyles = () => {
    switch (fallbackCategory) {
      case 'asn':
        return {
          bg: 'bg-[#E5F5ED]',
          text: 'text-[#0F9E9A]',
          border: 'border-[#A8DDD5]',
          icon: Building2,
          defaultLabel: 'ASN & Pemerintahan'
        };
      case 'kampus':
        return {
          bg: 'bg-[#E1EFFB]',
          text: 'text-[#2B6CB0]',
          border: 'border-[#BEE3F8]',
          icon: GraduationCap,
          defaultLabel: 'Masuk Kampus & SNBT'
        };
      case 'beasiswa':
        return {
          bg: 'bg-[#EEE5FA]',
          text: 'text-[#6B46C1]',
          border: 'border-[#D6BCFA]',
          icon: Award,
          defaultLabel: 'Beasiswa LPDP'
        };
      case 'kerja':
        return {
          bg: 'bg-[#FFE5D6]',
          text: 'text-[#DD6B20]',
          border: 'border-[#FBD38D]',
          icon: Briefcase,
          defaultLabel: 'Kerja & BUMN'
        };
      case 'bahasa':
        return {
          bg: 'bg-[#FFF1C9]',
          text: 'text-[#B7791F]',
          border: 'border-[#FEEBC8]',
          icon: Languages,
          defaultLabel: 'Bahasa & Sertifikasi'
        };
      default:
        return {
          bg: 'bg-[#F8FAF9]',
          text: 'text-[#0F9E9A]',
          border: 'border-[#E3ECE7]',
          icon: BookOpen,
          defaultLabel: 'Simulasi Ujian Online'
        };
    }
  };

  const style = getCategoryStyles();
  const IconComponent = style.icon;

  if (hasError || !src) {
    return (
      <div 
        className={`flex flex-col items-center justify-center p-6 text-center border ${style.bg} ${style.border} ${style.text} ${className}`}
        role="img"
        aria-label={alt}
      >
        <div className="w-12 h-12 rounded-2xl bg-white/80 shadow-xs flex items-center justify-center mb-3">
          <IconComponent className="w-6 h-6" />
        </div>
        <p className="text-sm font-semibold tracking-tight">{fallbackText || style.defaultLabel}</p>
        <span className="text-xs opacity-75 mt-1 flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> SimulasiTest Ilustrasi
        </span>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {!isLoaded && (
        <div className={`absolute inset-0 animate-pulse ${style.bg}`} />
      )}
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
        {...props}
      />
    </div>
  );
};
