import React, { useEffect, useState } from 'react';
import { appStore } from './services/store';
import { authClient } from './services/authClient';
import { masterClient, questionClient } from './services/masterClient';
import { packageClient } from './services/examClient';
import { businessClient } from './services/businessClient';
import { memberSiteUrl } from './services/surface';
import { toast } from './services/toast';
import { LoadingScreen, LoadingInline } from './components/common/LoadingScreen';
import { AdminLayout } from './components/admin/AdminLayout';
import { BackofficeLogin } from './components/admin/BackofficeLogin';
import type { UserProfile } from './types';

const ResetPasswordPage = React.lazy(() => import('./views/public/ResetPasswordPage').then(module => ({ default: module.ResetPasswordPage })));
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

const isStaff = (user: UserProfile) => user.id !== 'anonymous' && user.role !== 'member';
const parseHash = () => window.location.hash.slice(1).split('/').map(decodeURIComponent);

// Only admin screens (and the password-reset page) exist on the backoffice; anything else opens the dashboard.
const resolveView = (view?: string) => (view && (view.startsWith('admin-') || view === 'reset-password') ? view : 'admin-dashboard');

// The admin backoffice (backoffice.<domain>). It is a separate app from the member site: the server only lets staff
// sign in here, and only answers /api/v1/admin/* on this domain. The checks below are for what the page shows.
export default function BackofficeApp() {
  const [, setTick] = useState(0);
  const [dataReady, setDataReady] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [route, setRoute] = useState(() => { const [view, param = ''] = parseHash(); return { view: resolveView(view), param }; });

  useEffect(() => appStore.subscribe(() => setTick(t => t + 1)), []);

  useEffect(() => {
    document.title = 'Backoffice — ZonaTest.id';
    const robots = document.createElement('meta');
    robots.name = 'robots'; robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  // Admin screens read the catalogue too, so the public data is loaded as on the member site.
  const loadStaffData = async () => {
    appStore.setBusinessData(await businessClient.memberData());
    const [adminData, questionRows] = await Promise.all([businessClient.adminData(), questionClient.list()]);
    appStore.setBusinessData(adminData); appStore.setQuestions(questionRows);
  };

  useEffect(() => {
    appStore.setBusinessData({ users: [], orders: [], ledgers: [], userPackages: [], attempts: [], articles: [], leads: [], tickets: [], pointCorrections: [] });
    appStore.setAnonymousUser(); appStore.setCategories([]); appStore.setPackages([]); appStore.setQuestions([]);
    const publicData = Promise.all([masterClient.publicCategories(), packageClient.list(), businessClient.publicArticles(), businessClient.publicPlans()]).then(([categories, packages, articles, topUpPlans]) => {
      appStore.setCategories(categories); appStore.setPackages(packages); appStore.setBusinessData({ articles, topUpPlans });
    }).catch(error => setLoadError(error instanceof Error ? error.message : 'Gagal memuat data aplikasi'));
    // The server returns no user here unless the session belongs to staff.
    const sessionData = authClient.session().then(async ({ data }) => {
      if (!data.user || !isStaff(data.user)) return;
      appStore.setAuthenticatedUser(data.user);
      await loadStaffData();
    }).catch(error => setLoadError(error instanceof Error ? error.message : 'Gagal memuat sesi'));
    Promise.allSettled([publicData, sessionData]).then(() => setDataReady(true));
  }, []);

  useEffect(() => {
    const sync = () => { const [view, param = ''] = parseHash(); setRoute({ view: resolveView(view), param }); };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  const handleNavigate = (view: string, param?: string) => {
    // "Ke Halaman Publik" leaves the backoffice for the member site.
    if (!view.startsWith('admin-')) { window.location.href = memberSiteUrl; return; }
    setRoute({ view, param: param || '' });
    window.location.hash = [view, param].filter((part): part is string => !!part).map(encodeURIComponent).join('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoggedIn = async (user: UserProfile) => {
    // The backend has already checked the role; this is a second look so a non-staff answer never opens the dashboard.
    if (!isStaff(user)) { await authClient.logout().catch(() => undefined); return; }
    appStore.setAuthenticatedUser(user);
    try { await loadStaffData(); } catch (error) { toast.error(error instanceof Error ? error.message : 'Gagal memuat data admin'); }
    toast.success(`Berhasil masuk, selamat datang ${user.name}!`);
    handleNavigate(route.view.startsWith('admin-') ? route.view : 'admin-dashboard', route.view.startsWith('admin-') ? route.param : undefined);
  };

  const handleLogout = async () => {
    await authClient.logout().catch(() => undefined);
    appStore.setAnonymousUser();
    appStore.setBusinessData({ users: [], orders: [], ledgers: [], userPackages: [], attempts: [], leads: [], tickets: [], pointCorrections: [] });
    appStore.setQuestions([]);
    toast.success('Anda sudah keluar.');
    handleNavigate('admin-dashboard');
  };

  if (!dataReady) return <LoadingScreen />;
  if (loadError) return <div className="min-h-screen bg-white text-[#304B47] flex flex-col items-center justify-center gap-3 text-sm"><p role="alert">{loadError}</p><button onClick={() => window.location.reload()} className="px-4 py-2 rounded-xl bg-[#0F9E9A] text-white">Coba Lagi</button></div>;

  if (route.view === 'reset-password') {
    return (
      <div className="min-h-screen bg-[#F8FAF9]">
        <React.Suspense fallback={<LoadingScreen />}>
          <ResetPasswordPage token={route.param} onDone={() => { handleNavigate('admin-dashboard'); }} />
        </React.Suspense>
      </div>
    );
  }

  if (!isStaff(appStore.getState().currentUser)) return <BackofficeLogin onSuccess={handleLoggedIn} />;

  const { view } = route;
  return (
    <AdminLayout currentView={view} onNavigate={handleNavigate} onLogout={handleLogout}>
      <React.Suspense fallback={<LoadingInline />}>
        {view === 'admin-dashboard' && <AdminDashboard onNavigate={handleNavigate} />}
        {view === 'admin-members' && <AdminMembers onNavigate={handleNavigate} />}
        {view === 'admin-questions' && <AdminQuestionBank onNavigate={handleNavigate} />}
        {view === 'admin-import-questions' && <AdminImportQuestions onNavigate={handleNavigate} />}
        {view === 'admin-packages' && <AdminPackages onNavigate={handleNavigate} />}
        {view === 'admin-orders' && <AdminOrders onNavigate={handleNavigate} />}
        {view === 'admin-ledger' && <AdminPointLedger onNavigate={handleNavigate} />}
        {view === 'admin-articles' && <AdminCMSArticles onNavigate={handleNavigate} />}
        {view === 'admin-leads' && <AdminLeads onNavigate={handleNavigate} />}
        {view === 'admin-tickets' && <AdminTickets onNavigate={handleNavigate} />}
        {view === 'admin-roles' && <AdminRolesMatrix onNavigate={handleNavigate} />}
        {view === 'admin-settings' && <AdminSettings onNavigate={handleNavigate} />}
      </React.Suspense>
    </AdminLayout>
  );
}
