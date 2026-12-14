import React, { useState, useEffect } from 'react';
import { appStore, isSignedIn } from './services/store';
import { authClient } from './services/authClient';
import { masterClient, questionClient } from './services/masterClient';
import { packageClient } from './services/examClient';
import { businessClient } from './services/businessClient';
import { assetUrl } from './services/apiClient';
import { toast } from './services/toast';

// Common Components
import { Navbar } from './components/public/Navbar';
import { Footer } from './components/public/Footer';
import { AuthModal } from './components/public/AuthModal';
import { LoadingScreen, LoadingInline } from './components/common/LoadingScreen';

// Public Views
const HomePage = React.lazy(() => import('./views/public/HomePage').then(module => ({ default: module.HomePage })));
const KeunggulanPage = React.lazy(() => import('./views/public/KeunggulanPage').then(module => ({ default: module.KeunggulanPage })));
const ResetPasswordPage = React.lazy(() => import('./views/public/ResetPasswordPage').then(module => ({ default: module.ResetPasswordPage })));
const { CategoriesPage, CategoryDetailPage, PackageDetailPage, FreeTryoutPage, PointsPricingPage, ArticlesPage, ArticleDetailPage, PartnershipPage, AboutPage, FaqPage, TermsPage, PrivacyPage } = {
  CategoriesPage: React.lazy(() => import('./views/public/CategoriesPage').then(module => ({ default: module.CategoriesPage }))),
  CategoryDetailPage: React.lazy(() => import('./views/public/CategoriesPage').then(module => ({ default: module.CategoryDetailPage }))),
  PackageDetailPage: React.lazy(() => import('./views/public/PackageDetailPage').then(module => ({ default: module.PackageDetailPage }))),
  FreeTryoutPage: React.lazy(() => import('./views/public/FreeTryoutPage').then(module => ({ default: module.FreeTryoutPage }))),
  PointsPricingPage: React.lazy(() => import('./views/public/FreeTryoutPage').then(module => ({ default: module.PointsPricingPage }))),
  ArticlesPage: React.lazy(() => import('./views/public/ArticlesPage').then(module => ({ default: module.ArticlesPage }))),
  ArticleDetailPage: React.lazy(() => import('./views/public/ArticlesPage').then(module => ({ default: module.ArticleDetailPage }))),
  PartnershipPage: React.lazy(() => import('./views/public/PartnershipPage').then(module => ({ default: module.PartnershipPage }))),
  AboutPage: React.lazy(() => import('./views/public/StaticPages').then(module => ({ default: module.AboutPage }))),
  FaqPage: React.lazy(() => import('./views/public/StaticPages').then(module => ({ default: module.FaqPage }))),
  TermsPage: React.lazy(() => import('./views/public/StaticPages').then(module => ({ default: module.TermsPage }))),
  PrivacyPage: React.lazy(() => import('./views/public/StaticPages').then(module => ({ default: module.PrivacyPage }))),
};

// Member Layout & Views
import { MemberLayout } from './components/member/MemberLayout';
const MemberDashboard = React.lazy(() => import('./views/member/MemberDashboard').then(module => ({ default: module.MemberDashboard })));
const MemberCatalog = React.lazy(() => import('./views/member/MemberCatalog').then(module => ({ default: module.MemberCatalog })));
const MemberMyPackages = React.lazy(() => import('./views/member/MemberMyPackages').then(module => ({ default: module.MemberMyPackages })));
const MemberTopUp = React.lazy(() => import('./views/member/MemberTopUp').then(module => ({ default: module.MemberTopUp })));
const memberHistory = () => import('./views/member/MemberHistoryAndProgress');
const MemberTransactions = React.lazy(() => memberHistory().then(module => ({ default: module.MemberTransactions })));
const MemberSimulations = React.lazy(() => memberHistory().then(module => ({ default: module.MemberSimulations })));
const MemberProgress = React.lazy(() => memberHistory().then(module => ({ default: module.MemberProgress })));
const MemberLeaderboard = React.lazy(() => memberHistory().then(module => ({ default: module.MemberLeaderboard })));
const MemberProfile = React.lazy(() => memberHistory().then(module => ({ default: module.MemberProfile })));
const MemberHelp = React.lazy(() => memberHistory().then(module => ({ default: module.MemberHelp })));

// Admin Layout & Views
import { AdminLayout } from './components/admin/AdminLayout';
const AdminDashboard = React.lazy(() => import('./views/admin/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const AdminMembers = React.lazy(() => import('./views/admin/AdminMembers').then(module => ({ default: module.AdminMembers })));
const AdminQuestionBank = React.lazy(() => import('./views/admin/AdminQuestionsAndImport').then(module => ({ default: module.AdminQuestionBank })));
const AdminImportQuestions = React.lazy(() => import('./views/admin/AdminImportQuestions').then(module => ({ default: module.AdminImportQuestions })));
const adminPackages = () => import('./views/admin/AdminPackagesAndOrders');
const AdminPackages = React.lazy(() => adminPackages().then(module => ({ default: module.AdminPackages })));
const AdminOrders = React.lazy(() => adminPackages().then(module => ({ default: module.AdminOrders })));
const AdminPointLedger = React.lazy(() => adminPackages().then(module => ({ default: module.AdminPointLedger })));
const adminMarketing = () => import('./views/admin/AdminMarketingAndSettings');
const AdminCMSArticles = React.lazy(() => adminMarketing().then(module => ({ default: module.AdminCMSArticles })));
const AdminLeads = React.lazy(() => adminMarketing().then(module => ({ default: module.AdminLeads })));
const AdminTickets = React.lazy(() => adminMarketing().then(module => ({ default: module.AdminTickets })));
const AdminRolesMatrix = React.lazy(() => adminMarketing().then(module => ({ default: module.AdminRolesMatrix })));
const AdminSettings = React.lazy(() => adminMarketing().then(module => ({ default: module.AdminSettings })));

// Exam Room
const ExamRoom = React.lazy(() => import('./views/exam/ExamRoom').then(module => ({ default: module.ExamRoom })));
import { CategoryId } from './types';

// Member pages need a signed-in account (not a free-tryout guest); admin pages need a staff role.
function needsSignIn(view: string) {
  const user = appStore.getState().currentUser;
  return (view.startsWith('member-') || view.startsWith('admin-')) && (!isSignedIn(user) || (view.startsWith('admin-') && user.role === 'member'));
}

export default function App() {
  const [, setTick] = useState(0);
  const [dataReady, setDataReady] = useState(false);
  const [loadError, setLoadError] = useState('');

  // Re-render when store updates
  useEffect(() => {
    return appStore.subscribe(() => {
      setTick(t => t + 1);
    });
  }, []);

  // An icon-style logo is also used as the browser tab icon.
  const { logoUrl, showText } = appStore.getState().branding;
  useEffect(() => {
    const icons = [...document.querySelectorAll<HTMLLinkElement>('link[rel="icon"], link[rel="shortcut icon"]')];
    if (!icons.length || !logoUrl || !showText) return;
    const saved = icons.map(icon => ({ icon, href: icon.href, type: icon.type, sizes: icon.getAttribute('sizes') }));
    for (const icon of icons) { icon.removeAttribute('type'); icon.removeAttribute('sizes'); icon.href = assetUrl(logoUrl); }
    return () => saved.forEach(({ icon, href, type, sizes }) => {
      icon.href = href;
      if (type) icon.type = type;
      if (sizes) icon.setAttribute('sizes', sizes);
    });
  }, [logoUrl, showText]);

  useEffect(() => {
    appStore.setBusinessData({ users: [], orders: [], ledgers: [], userPackages: [], attempts: [], articles: [], leads: [], tickets: [], pointCorrections: [] });
    appStore.setAnonymousUser(); appStore.setCategories([]); appStore.setPackages([]); appStore.setQuestions([]);
    const publicData = Promise.all([masterClient.publicCategories(), packageClient.list(), businessClient.publicArticles(), businessClient.publicPlans()]).then(([categories, packages, articles, topUpPlans]) => {
      appStore.setCategories(categories); appStore.setPackages(packages); appStore.setBusinessData({ articles, topUpPlans });
    }).catch(error => setLoadError(error instanceof Error ? error.message : 'Gagal memuat data aplikasi'));
    // The built-in logo stays in place when the branding request fails.
    const brandingData = businessClient.branding().then(branding => appStore.setBusinessData({ branding }));
    const sessionData = authClient.session().then(async ({ data }) => {
      if (data.user) appStore.setAuthenticatedUser(data.user);
      const view = window.location.hash.slice(1).split('/')[0];
      if (needsSignIn(view)) {
        setAuthRedirectView(view);
        setCurrentView('public-home'); window.location.hash = 'public-home'; setAuthModalOpen(true);
      }
      if (!data.user) return;
      appStore.setBusinessData(await businessClient.memberData());
      if (data.user.role !== 'member') {
        const [adminData, questionRows] = await Promise.all([businessClient.adminData(), questionClient.list()]);
        appStore.setBusinessData(adminData); appStore.setQuestions(questionRows);
      }
    }).catch(error => setLoadError(error instanceof Error ? error.message : 'Gagal memuat sesi'));
    Promise.allSettled([publicData, brandingData, sessionData]).then(() => setDataReady(true));
  }, []);

  const initialRoute = window.location.hash.slice(1).split('/').map(decodeURIComponent);
  const [currentView, setCurrentView] = useState<string>(initialRoute[0] || 'public-home');
  const [viewParam, setViewParam] = useState<string>(initialRoute[1] || '');

  // Auth modal state
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authTab, setAuthTab] = useState<'login' | 'register'>('login');
  const [authRedirectView, setAuthRedirectView] = useState<string>('member-dashboard');

  useEffect(() => {
    const syncRoute = () => {
      const [view = 'public-home', param = ''] = window.location.hash.slice(1).split('/').map(decodeURIComponent);
      if (needsSignIn(view)) {
        setAuthRedirectView(view); setAuthTab('login'); setAuthModalOpen(true);
        setCurrentView('public-home'); setViewParam(''); window.location.hash = 'public-home';
        return;
      }
      setCurrentView(view); setViewParam(param);
    };
    window.addEventListener('hashchange', syncRoute);
    return () => window.removeEventListener('hashchange', syncRoute);
  }, []);

  const handleNavigate = (view: string, param?: string) => {
    if (needsSignIn(view)) {
      setAuthRedirectView(view); setAuthTab('login'); setAuthModalOpen(true); view = 'public-home'; param = undefined;
    }
    setCurrentView(view);
    setViewParam(param || '');
    window.location.hash = [view, param].filter((part): part is string => !!part).map(encodeURIComponent).join('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAuth = (tab: 'login' | 'register' = 'login', redirectView?: string) => {
    setAuthTab(tab);
    if (redirectView) setAuthRedirectView(redirectView);
    setAuthModalOpen(true);
  };
  // Ends the server session and clears everything that belonged to the signed-in account.
  const handleLogout = async () => {
    await authClient.logout().catch(() => undefined);
    appStore.setAnonymousUser();
    appStore.setBusinessData({ users: [], orders: [], ledgers: [], userPackages: [], attempts: [], leads: [], tickets: [], pointCorrections: [] });
    appStore.setQuestions([]);
    toast.success('Anda sudah keluar.');
    handleNavigate('public-home');
  };
  const handleRequestAuth = (view: string) => {
    setAuthRedirectView(view); setAuthTab('login'); setAuthModalOpen(true); handleNavigate('public-home');
  };

  if (!dataReady) return <LoadingScreen />;
  if (loadError) return <div className="min-h-screen bg-white text-[#304B47] flex flex-col items-center justify-center gap-3 text-sm"><p role="alert">{loadError}</p><button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-[#0F9E9A] text-white">Coba Lagi</button></div>;

  // --- 1. EXAM ROOM VIEW (No Navbar, No Footer) ---
  if (currentView.startsWith('ujian-')) {
    const pkgId = currentView.replace('ujian-', '');
    return (
      <React.Suspense fallback={<LoadingScreen />}><ExamRoom
        packageId={pkgId}
        attemptId={viewParam || undefined}
        onExit={() => handleNavigate('member-dashboard')}
        onNavigateToCatalog={() => handleNavigate('member-catalog')}
      /></React.Suspense>
    );
  }

  // --- 2. ADMIN AREA VIEWS ---
  if (currentView.startsWith('admin-')) {
    return (
      <AdminLayout currentView={currentView} onNavigate={handleNavigate} onRequestAuth={handleRequestAuth} onLogout={handleLogout}>
        <React.Suspense fallback={<LoadingInline />}>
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
        </React.Suspense>
      </AdminLayout>
    );
  }

  // --- 3. MEMBER AREA VIEWS ---
  if (currentView.startsWith('member-')) {
    return (
      <MemberLayout currentView={currentView} onNavigate={handleNavigate} onLogout={handleLogout}>
        <React.Suspense fallback={<LoadingInline />}>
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
        </React.Suspense>
      </MemberLayout>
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
        <React.Suspense fallback={<LoadingScreen />}>
        {currentView === 'public-home' && (
          <HomePage onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />
        )}

        {currentView === 'reset-password' && (
          <ResetPasswordPage token={viewParam} onDone={() => { handleNavigate('public-home'); handleOpenAuth('login'); }} />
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
        </React.Suspense>
      </main>

      <Footer onNavigate={handleNavigate} onOpenAuth={handleOpenAuth} />

      {/* Auth Modal (Login / Register / Forgot Password) */}
      <AuthModal
        key={authTab}
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        initialTab={authTab}
        redirectView={authRedirectView}
        onSuccess={(target) => {
          authClient.me().then(async ({ data }) => {
            appStore.setAuthenticatedUser(data.user);
            appStore.setBusinessData(await businessClient.memberData());
            if (data.user.role !== 'member') {
              const [adminData, questionRows] = await Promise.all([businessClient.adminData(), questionClient.list()]);
              appStore.setBusinessData(adminData); appStore.setQuestions(questionRows);
            }
            handleNavigate(target);
          }).catch(() => handleNavigate('public-home'));
        }}
      />
    </div>
  );
}
