import React, { useState, useEffect } from 'react';
import { appStore } from './services/store';

// Common Components
import { Navbar } from './components/public/Navbar';
import { Footer } from './components/public/Footer';
import { AuthModal } from './components/public/AuthModal';
import { RoleSwitcherBar } from './components/common/RoleSwitcherBar';

// Public Views
import { HomePage } from './views/public/HomePage';
import { KeunggulanPage } from './views/public/KeunggulanPage';
import { CategoriesPage, CategoryDetailPage } from './views/public/CategoriesPage';
import { PackageDetailPage } from './views/public/PackageDetailPage';
import { FreeTryoutPage, PointsPricingPage } from './views/public/FreeTryoutPage';
import { ArticlesPage, ArticleDetailPage } from './views/public/ArticlesPage';
import { PartnershipPage } from './views/public/PartnershipPage';
import { AboutPage, FaqPage, TermsPage, PrivacyPage } from './views/public/StaticPages';

// Member Layout & Views
import { MemberLayout } from './components/member/MemberLayout';
import { MemberDashboard } from './views/member/MemberDashboard';
import { MemberCatalog } from './views/member/MemberCatalog';
import { MemberMyPackages } from './views/member/MemberMyPackages';
import { MemberTopUp } from './views/member/MemberTopUp';
import { 
  MemberTransactions, 
  MemberPointLedger, 
  MemberSimulations, 
  MemberProgress, 
  MemberLeaderboard, 
  MemberProfile, 
  MemberHelp 
} from './views/member/MemberHistoryAndProgress';

// Admin Layout & Views
import { AdminLayout } from './components/admin/AdminLayout';
import { AdminDashboard } from './views/admin/AdminDashboard';
import { AdminMembers } from './views/admin/AdminMembers';
import { AdminQuestionBank, AdminImportQuestions } from './views/admin/AdminQuestionsAndImport';
import { AdminPackages, AdminOrders, AdminPointLedger } from './views/admin/AdminPackagesAndOrders';
import { 
  AdminCMSArticles, 
  AdminLeads, 
  AdminTickets, 
  AdminRolesMatrix, 
  AdminSettings 
} from './views/admin/AdminMarketingAndSettings';

// Exam Room
import { ExamRoom } from './views/exam/ExamRoom';
import { CategoryId } from './types';

export default function App() {
  const [, setTick] = useState(0);

  // Re-render when store updates
  useEffect(() => {
    return appStore.subscribe(() => {
      setTick(t => t + 1);
    });
  }, []);

  const [currentView, setCurrentView] = useState<string>('public-home');
  const [viewParam, setViewParam] = useState<string>('');

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authRedirectView, setAuthRedirectView] = useState<string>('member-dashboard');

  const handleNavigate = (view: string, param?: string) => {
    setCurrentView(view);
    if (param) setViewParam(param);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (tab: 'login' | 'register' = 'login', redirectView?: string) => {
    setAuthTab(tab);
    if (redirectView) setAuthRedirectView(redirectView);
    setAuthModalOpen(true);
  };

  // --- 1. EXAM ROOM VIEW (No Navbar, No Footer, No Role Switcher) ---
  if (currentView.startsWith('ujian-')) {
    const pkgId = currentView.replace('ujian-', '');
    return (
      <ExamRoom
        packageId={pkgId}
        onExit={() => handleNavigate('member-dashboard')}
        onNavigateToCatalog={() => handleNavigate('member-catalog')}
      />
    );
  }

  // --- 2. ADMIN AREA VIEWS ---
  if (currentView.startsWith('admin-')) {
    return (
      <>
        <AdminLayout currentView={currentView} onNavigate={handleNavigate}>
          {currentView === 'admin-dashboard' && <AdminDashboard onNavigate={handleNavigate} />}
          {currentView === 'admin-members' && <AdminMembers onNavigate={handleNavigate} />}
          {currentView === 'admin-questions' && <AdminQuestionBank onNavigate={handleNavigate} />}
          {currentView === 'admin-import-questions' && <AdminImportQuestions onNavigate={handleNavigate} />}
          {currentView === 'admin-packages' && <AdminPackages onNavigate={handleNavigate} />}
          {currentView === 'admin-orders' && <AdminOrders onNavigate={handleNavigate} />}
          {currentView === 'admin-ledger' && <AdminPointLedger onNavigate={handleNavigate} />}
          {currentView === 'admin-articles' && <AdminCMSArticles onNavigate={handleNavigate} />}
          {currentView === 'admin-leads' && <AdminLeads onNavigate={handleNavigate} />}
          {currentView === 'admin-tickets' && <AdminTickets onNavigate={handleNavigate} />}
          {currentView === 'admin-roles' && <AdminRolesMatrix onNavigate={handleNavigate} />}
          {currentView === 'admin-settings' && <AdminSettings onNavigate={handleNavigate} />}
        </AdminLayout>
        <RoleSwitcherBar currentView={currentView} onNavigate={handleNavigate} />
      </>
    );
  }

  // --- 3. MEMBER AREA VIEWS ---
  if (currentView.startsWith('member-')) {
    return (
      <>
        <MemberLayout currentView={currentView} onNavigate={handleNavigate}>
          {currentView === 'member-dashboard' && <MemberDashboard onNavigate={handleNavigate} />}
          {currentView === 'member-catalog' && <MemberCatalog onNavigate={handleNavigate} />}
          {currentView === 'member-my-packages' && <MemberMyPackages onNavigate={handleNavigate} />}
          {currentView === 'member-topup' && <MemberTopUp onNavigate={handleNavigate} />}
          {currentView === 'member-transactions' && <MemberTransactions onNavigate={handleNavigate} />}
          {currentView === 'member-simulations' && <MemberSimulations onNavigate={handleNavigate} />}
          {currentView === 'member-progress' && <MemberProgress onNavigate={handleNavigate} />}
          {currentView === 'member-leaderboard' && <MemberLeaderboard onNavigate={handleNavigate} />}
          {currentView === 'member-profile' && <MemberProfile onNavigate={handleNavigate} />}
          {currentView === 'member-help' && <MemberHelp onNavigate={handleNavigate} />}
        </MemberLayout>
        <RoleSwitcherBar currentView={currentView} onNavigate={handleNavigate} />
      </>
    );
  }

  // --- 4. PUBLIC AREA VIEWS ---
  return (
    <div className="min-h-screen flex flex-col bg-white text-[#304B47]">
      <Navbar
        currentView={currentView}
        onNavigate={handleNavigate}
        onOpenAuth={handleOpenAuth}
      />

      <main className="flex-1">
        {currentView === 'public-home' && (
          <HomePage onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />
        )}

        {currentView === 'public-keunggulan' && (
          <KeunggulanPage onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />
        )}

        {currentView === 'public-categories' && (
          <CategoriesPage onNavigate={handleNavigate} />
        )}

        {currentView.startsWith('public-category-') && (
          <CategoryDetailPage
            categoryId={currentView.replace('public-category-', '') as CategoryId}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'public-package-detail' && (
          <PackageDetailPage
            packageId={viewParam || 'pkg-cpns-free'}
            onNavigate={handleNavigate}
            onOpenAuth={handleOpenAuth}
          />
        )}

        {currentView === 'public-free-tryout' && (
          <FreeTryoutPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-points' && (
          <PointsPricingPage onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />
        )}

        {currentView === 'public-articles' && (
          <ArticlesPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-article-detail' && (
          <ArticleDetailPage
            articleId={viewParam || 'art-1'}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'public-partnership' && (
          <PartnershipPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-about' && (
          <AboutPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-faq' && (
          <FaqPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-terms' && (
          <TermsPage onNavigate={handleNavigate} />
        )}

        {currentView === 'public-privacy' && (
          <PrivacyPage onNavigate={handleNavigate} />
        )}
      </main>

      <Footer onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />

      {/* Floating Demo Role Switcher */}
      <RoleSwitcherBar currentView={currentView} onNavigate={handleNavigate} />

      {/* Auth Modal (Login / Register / Forgot Password) */}
      <AuthModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
        redirectView={authRedirectView}
        onSuccess={(target) => handleNavigate(target)}
      />
    </div>
  );
}
