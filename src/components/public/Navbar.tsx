import React, { useState, useEffect } from 'react';
import { appStore } from '../../services/store';
import { Menu, X, Coins, User } from 'lucide-react';

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (initialTab?: 'login' | 'register') => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, onOpenAuth }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const state = appStore.getState();
  const currentUser = state.currentUser;
  const isMemberLoggedIn = currentUser.role === 'member';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Home', view: 'public-home' },
    { label: 'Keunggulan', view: 'public-keunggulan' },
    { label: 'Tryout Gratis', view: 'public-free-tryout' },
    { label: 'Paket Poin', view: 'public-points' },
    { label: 'Artikel', view: 'public-articles' },
    { label: 'Kerjasama Lembaga', view: 'public-partnership' },
  ];

  const handleNavClick = (view: string) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  const isHome = currentView === 'public-home';
  // Transparent only on the home page when not scrolled down and mobile menu is closed
  const isTransparent = isHome && !isScrolled && !mobileMenuOpen;

  return (
    <header
      className={`sticky top-0 z-30 transition-all duration-300 ${
        isHome ? '-mb-14' : ''
      } ${
        isTransparent
          ? 'bg-transparent border-b border-transparent shadow-none'
          : 'bg-gradient-to-r from-[#0F9E9A] via-[#0E8F8B] to-[#096B68] text-white border-b border-[#096B68]/40 shadow-md backdrop-blur-md'
      }`}
    >
      {/* 3-Zone Top Bar */}
      <div className="w-full px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          onClick={() => onNavigate('public-home')}
          className="text-lg sm:text-xl font-extrabold tracking-tight text-white hover:text-[#E6F7F6] transition-colors whitespace-nowrap shrink-0 flex items-center gap-2"
        >
          <span className="w-7 h-7 rounded-lg bg-white text-[#0F9E9A] flex items-center justify-center font-black text-sm shadow-xs">
            S
          </span>
          <span>SimulasiTest</span>
        </button>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-5 text-xs sm:text-sm font-semibold text-[#E6F7F6]">
          {navLinks.map((link) => {
            const isActive = currentView === link.view;
            return (
              <button
                key={link.view}
                onClick={() => handleNavClick(link.view)}
                className={`whitespace-nowrap shrink-0 transition-colors py-1 relative ${
                  isActive ? 'text-white font-bold' : 'hover:text-white'
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-white rounded-full shadow-xs" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {isMemberLoggedIn ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigate('member-topup')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 text-white text-[11px] font-bold border border-white/25 hover:bg-white/25 transition-colors backdrop-blur-xs"
                title="Beli atau Top Up Poin"
              >
                <Coins className="w-3 h-3 text-[#FFF1C9]" />
                <span className="tabular-nums font-mono">{currentUser.points} Poin</span>
                <span className="text-[10px] underline ml-0.5 text-[#FFF1C9]">+ Top Up</span>
              </button>
              <button
                onClick={() => onNavigate('member-dashboard')}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#0F9E9A] bg-white hover:bg-[#F8FAF9] rounded-lg transition-all shadow-xs whitespace-nowrap shrink-0 min-h-[36px]"
              >
                <User className="w-3.5 h-3.5" />
                <span>Area Member</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15 rounded-lg transition-colors whitespace-nowrap shrink-0 min-h-[36px]"
              >
                Masuk
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="px-3.5 py-1.5 text-xs font-bold text-[#0F9E9A] bg-white hover:bg-[#F8FAF9] rounded-lg transition-all shadow-sm hover:shadow-md whitespace-nowrap shrink-0 min-h-[36px]"
              >
                Coba Gratis
              </button>
            </div>
          )}

          {/* Mobile Hamburger Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-white hover:bg-white/15 rounded-xl border border-white/25 transition-colors"
            aria-label="Buka Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-gradient-to-b from-[#0F9E9A] to-[#0A6E6A] border-b border-white/15 px-4 py-4 space-y-2 shadow-2xl text-white animate-fadeIn">
          {navLinks.map((link) => (
            <button
              key={link.view}
              onClick={() => handleNavClick(link.view)}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                currentView === link.view
                  ? 'bg-white text-[#0F9E9A] font-bold shadow-xs'
                  : 'text-[#E6F7F6] hover:bg-white/15'
              }`}
            >
              {link.label}
            </button>
          ))}

          <div className="pt-3 border-t border-white/15 space-y-2">
            <button
              onClick={() => {
                onNavigate('public-about');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs text-[#C2F0EB] hover:text-white"
            >
              Tentang SimulasiTest
            </button>
            <button
              onClick={() => {
                onNavigate('public-faq');
                setMobileMenuOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-xs text-[#C2F0EB] hover:text-white"
            >
              Pertanyaan Umum (FAQ)
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
