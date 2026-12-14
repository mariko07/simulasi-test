import type { UserProfile, Category, ExamPackage, Question, UserPackage, ExamAttempt, Order, PointLedger, Article, LeadPartner, SupportTicket, PointCorrectionRequest, TopUpPlan, Branding } from '../types';

export interface AppState {
  currentUser: UserProfile;
  users: UserProfile[];
  categories: Category[];
  packages: ExamPackage[];
  questions: Question[];
  userPackages: UserPackage[];
  attempts: ExamAttempt[];
  orders: Order[];
  ledgers: PointLedger[];
  articles: Article[];
  leads: LeadPartner[];
  tickets: SupportTicket[];
  pointCorrections: PointCorrectionRequest[];
  topUpPlans: TopUpPlan[];
  verifiedQuestionCount?: number;
  signupBonusPoints?: number;
  branding: Branding;
  lastSavedAt: string;
}

// A free-tryout visitor gets a guest session (email ending in @local.invalid). Guests are not signed in:
// they see the public login/register buttons and cannot open the member or admin area.
export const isGuestEmail = (email: string) => email.endsWith('@local.invalid');
export const isSignedIn = (user: UserProfile) => user.id !== 'anonymous' && !isGuestEmail(user.email);

const anonymous: UserProfile = { id: 'anonymous', name: 'Pengunjung', email: '', role: 'member', points: 0, status: 'active', registeredAt: '' };

class Store {
  private state: AppState = {
    currentUser: anonymous, users: [], categories: [], packages: [], questions: [], userPackages: [], attempts: [],
    orders: [], ledgers: [], articles: [], leads: [], tickets: [], pointCorrections: [], topUpPlans: [], verifiedQuestionCount: 0,
    branding: { logoUrl: null, showText: true },
    lastSavedAt: new Date().toISOString(),
  };
  private listeners = new Set<() => void>();

  private notify() {
    this.state.lastSavedAt = new Date().toISOString();
    this.listeners.forEach(listener => listener());
  }
  public subscribe(listener: () => void) { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; }
  public getState(): AppState { return this.state; }
  public setAnonymousUser() { this.state.currentUser = anonymous; this.notify(); }
  public setAuthenticatedUser(user: UserProfile) {
    this.state.currentUser = user;
    this.state.users = [...this.state.users.filter(item => item.id !== user.id), user];
    this.notify();
  }
  public setCategories(categories: Category[]) { this.state.categories = categories; this.notify(); }
  public setPackages(packages: ExamPackage[]) { this.state.packages = packages; this.notify(); }
  public setQuestions(questions: Question[]) { this.state.questions = questions; this.notify(); }
  public setExamData(userPackages: UserPackage[], attempts: ExamAttempt[]) { this.state.userPackages = userPackages; this.state.attempts = attempts; this.notify(); }
  public setBusinessData(data: Partial<AppState>) { this.state = { ...this.state, ...data }; this.notify(); }
  public upsertAttempt(attempt: ExamAttempt) { this.state.attempts = [attempt, ...this.state.attempts.filter(item => item.id !== attempt.id)]; this.notify(); }
}

export const appStore = new Store();
