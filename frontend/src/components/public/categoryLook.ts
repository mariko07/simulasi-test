import { Award, BookOpen, Briefcase, Building2, GraduationCap, Languages, Stethoscope } from 'lucide-react';

/** Icon and gradient per exam category, shared by the public pages. */
const LOOKS: Record<string, { icon: typeof BookOpen; band: string }> = {
  asn: { icon: Building2, band: 'from-[#0F9E9A] to-[#0A7370]' },
  kampus: { icon: GraduationCap, band: 'from-sky-500 to-blue-600' },
  beasiswa: { icon: Award, band: 'from-purple-500 to-indigo-600' },
  kerja: { icon: Briefcase, band: 'from-amber-500 to-orange-600' },
  bahasa: { icon: Languages, band: 'from-teal-500 to-cyan-600' },
  profesi: { icon: Stethoscope, band: 'from-rose-500 to-pink-600' },
};

export const categoryLook = (id: string) => LOOKS[id] ?? { icon: BookOpen, band: 'from-slate-500 to-slate-600' };
