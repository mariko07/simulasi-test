import { 
  UserProfile, 
  Category, 
  ExamPackage, 
  Question, 
  UserPackage, 
  ExamAttempt, 
  Order, 
  PointLedger, 
  Article, 
  LeadPartner, 
  SupportTicket, 
  PointCorrectionRequest,
  PaymentMethod,
  PaymentStatus,
  CategoryId,
  QuestionStatus,
  UserRole
} from '../types';
import { 
  INITIAL_CATEGORIES, 
  INITIAL_PACKAGES, 
  INITIAL_QUESTIONS, 
  INITIAL_USERS, 
  INITIAL_LEDGERS, 
  INITIAL_ORDERS, 
  INITIAL_ARTICLES, 
  INITIAL_LEADS, 
  INITIAL_TICKETS,
  TOP_UP_PLANS 
} from './mockData';

const STORAGE_KEY = 'simulasitest_demo_state_v1';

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
  lastSavedAt: string;
}

function getDefaultState(): AppState {
  const demoMember = INITIAL_USERS.find(u => u.id === 'user-demo-member') || INITIAL_USERS[0];
  
  // Create an initial owned free package for the demo member
  const initialUserPackages: UserPackage[] = [
    {
      id: 'upkg-demo-1',
      userId: demoMember.id,
      packageId: 'pkg-cpns-free',
      purchasedAt: '2026-03-01 09:00:00',
      expiresAt: '2026-03-31 09:00:00',
      attemptsUsed: 1,
      maxAttempts: 3,
      status: 'active'
    }
  ];

  // An initial completed attempt for dashboard stats demonstration
  const initialAttempts: ExamAttempt[] = [
    {
      id: 'att-demo-sample',
      userId: demoMember.id,
      packageId: 'pkg-cpns-free',
      userPackageId: 'upkg-demo-1',
      mode: 'exam',
      status: 'completed',
      startedAt: '2026-03-01 09:05:00',
      completedAt: '2026-03-01 09:18:20',
      deadlineTimestamp: Date.now() - 3600000,
      timeSpentSeconds: 800,
      answers: {
        'q-cpns-1': 'A',
        'q-cpns-2': 'B',
        'q-cpns-3': 'B',
        'q-cpns-4': 'B',
        'q-cpns-5': 'B',
        'q-cpns-6': 'C',
        'q-cpns-7': 'B',
        'q-cpns-8': 'E',
        'q-cpns-9': 'B',
        'q-cpns-10': 'C'
      },
      flaggedQuestionIds: ['q-cpns-4'],
      totalScore: 50,
      maxScore: 50,
      passingGradeReached: true,
      correctCount: 10,
      wrongCount: 0,
      emptyCount: 0,
      sectionBreakdown: [
        { section: 'TWK', score: 15, maxScore: 15, passed: true, passingScore: 10 },
        { section: 'TIU', score: 20, maxScore: 20, passed: true, passingScore: 15 },
        { section: 'TKP', score: 15, maxScore: 15, passed: true, passingScore: 12 }
      ],
      strongTopics: ['Pancasila & Pilar Negara', 'Deret Angka & Pola', 'Pelayanan Publik'],
      weakTopics: []
    }
  ];

  return {
    currentUser: demoMember,
    users: INITIAL_USERS,
    categories: INITIAL_CATEGORIES,
    packages: INITIAL_PACKAGES,
    questions: INITIAL_QUESTIONS,
    userPackages: initialUserPackages,
    attempts: initialAttempts,
    orders: INITIAL_ORDERS,
    ledgers: INITIAL_LEDGERS,
    articles: INITIAL_ARTICLES,
    leads: INITIAL_LEADS,
    tickets: INITIAL_TICKETS,
    pointCorrections: [],
    lastSavedAt: new Date().toISOString()
  };
}

class Store {
  private state: AppState;
  private listeners: Set<() => void> = new Set();

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): AppState {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.packages && parsed.currentUser) {
          if (parsed.categories) {
            parsed.categories = parsed.categories.map((c: Category) => {
              const initial = INITIAL_CATEGORIES.find(ic => ic.id === c.id);
              return initial ? { ...initial, ...c, imageUrl: c.imageUrl || initial.imageUrl } : c;
            });
          }
          if (parsed.packages) {
            // Ensure newly added initial packages are available in state
            const existingIds = new Set(parsed.packages.map((p: any) => p.id));
            const missingPackages = INITIAL_PACKAGES.filter(ip => !existingIds.has(ip.id));
            if (missingPackages.length > 0) {
              parsed.packages = [...parsed.packages, ...missingPackages];
            }
          }
          return parsed;
        }
      }
    } catch {
      // ignore JSON parse error
    }
    return getDefaultState();
  }

  private saveState() {
    try {
      this.state.lastSavedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // LocalStorage full or private browsing
    }
    this.notify();
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => fn());
  }

  public getState(): AppState {
    return this.state;
  }

  public resetToDefault() {
    this.state = getDefaultState();
    this.saveState();
  }

  // --- AUTH & ROLE SWITCHER ---
  public setCurrentRole(role: UserRole) {
    if (role === 'member') {
      const member = this.state.users.find(u => u.id === 'user-demo-member') || this.state.users[0];
      this.state.currentUser = member;
    } else {
      const admin = this.state.users.find(u => u.id === 'user-demo-admin') || this.state.users[1];
      this.state.currentUser = {
        ...admin,
        role: role
      };
    }
    this.saveState();
  }

  public switchUser(userId: string) {
    const user = this.state.users.find(u => u.id === userId);
    if (user) {
      this.state.currentUser = user;
      this.saveState();
    }
  }

  public updateProfile(name: string, phone: string) {
    this.state.currentUser.name = name;
    this.state.currentUser.phone = phone;
    const idx = this.state.users.findIndex(u => u.id === this.state.currentUser.id);
    if (idx !== -1) {
      this.state.users[idx] = { ...this.state.currentUser };
    }
    this.saveState();
  }

  // --- PACKAGE PURCHASES WITH POINTS ---
  public purchasePackage(packageId: string): { success: boolean; message: string } {
    const pkg = this.state.packages.find(p => p.id === packageId);
    if (!pkg) return { success: false, message: 'Paket tryout tidak ditemukan.' };

    const user = this.state.currentUser;

    // Check if user already has an active package with attempts remaining
    const existing = this.state.userPackages.find(
      up => up.userId === user.id && up.packageId === packageId && up.status === 'active' && up.attemptsUsed < up.maxAttempts
    );
    if (existing) {
      return { success: true, message: 'Anda sudah memiliki akses aktif ke paket ini.' };
    }

    if (pkg.pointsCost > 0 && user.points < pkg.pointsCost) {
      const missing = pkg.pointsCost - user.points;
      return { 
        success: false, 
        message: `Saldo poin Anda tidak mencukupi (Kurang ${missing} poin). Silakan lakukan top up poin.` 
      };
    }

    // Deduct points if paid
    if (pkg.pointsCost > 0) {
      const balanceAfter = user.points - pkg.pointsCost;
      user.points = balanceAfter;

      // Update in users array
      const uIndex = this.state.users.findIndex(u => u.id === user.id);
      if (uIndex !== -1) {
        this.state.users[uIndex].points = balanceAfter;
      }

      // Record in ledger
      const newLedger: PointLedger = {
        id: `led-${Date.now()}`,
        userId: user.id,
        userName: user.name,
        type: 'package_purchase',
        pointsDelta: -pkg.pointsCost,
        balanceAfter,
        referenceId: pkg.id,
        description: `Pembelian akses paket: ${pkg.title}`,
        createdAt: new Date().toLocaleString('sv').replace('T', ' '),
        performedBy: 'User Action'
      };
      this.state.ledgers.unshift(newLedger);
    }

    // Create user package
    const expires = new Date();
    expires.setDate(expires.getDate() + (pkg.accessDays || 30));

    const newUserPackage: UserPackage = {
      id: `upkg-${Date.now()}`,
      userId: user.id,
      packageId: pkg.id,
      purchasedAt: new Date().toLocaleString('sv').replace('T', ' '),
      expiresAt: expires.toLocaleString('sv').replace('T', ' '),
      attemptsUsed: 0,
      maxAttempts: pkg.maxAttempts || 3,
      status: 'active'
    };

    this.state.userPackages.unshift(newUserPackage);
    this.saveState();

    return { success: true, message: `Berhasil membeli akses paket "${pkg.title}"!` };
  }

  // --- EXAM ATTEMPTS & SIMULATION ENGINE ---
  public startAttempt(packageId: string, mode: 'exam' | 'study' = 'exam'): ExamAttempt {
    const pkg = this.state.packages.find(p => p.id === packageId);
    if (!pkg) throw new Error('Paket tidak ditemukan');

    const user = this.state.currentUser;

    // Check for in-progress attempt to continue
    const activeAttempt = this.state.attempts.find(
      a => a.userId === user.id && a.packageId === packageId && a.status === 'in_progress'
    );
    if (activeAttempt) {
      return activeAttempt;
    }

    // Find user package if exists
    const userPkg = this.state.userPackages.find(
      up => up.userId === user.id && up.packageId === packageId && up.status === 'active' && up.attemptsUsed < up.maxAttempts
    );

    if (userPkg && mode === 'exam') {
      userPkg.attemptsUsed += 1;
      if (userPkg.attemptsUsed >= userPkg.maxAttempts) {
        userPkg.status = 'expired';
      }
    }

    const durationMs = (pkg.durationMinutes || 15) * 60 * 1000;
    const deadline = Date.now() + durationMs;

    const newAttempt: ExamAttempt = {
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      userId: user.id,
      packageId: pkg.id,
      userPackageId: userPkg?.id,
      mode,
      status: 'in_progress',
      startedAt: new Date().toLocaleString('sv').replace('T', ' '),
      deadlineTimestamp: deadline,
      timeSpentSeconds: 0,
      answers: {},
      flaggedQuestionIds: [],
      totalScore: 0,
      maxScore: 0,
      passingGradeReached: false,
      correctCount: 0,
      wrongCount: 0,
      emptyCount: pkg.totalQuestions,
      sectionBreakdown: [],
      strongTopics: [],
      weakTopics: []
    };

    this.state.attempts.unshift(newAttempt);
    this.saveState();
    return newAttempt;
  }

  public saveAnswer(attemptId: string, questionId: string, answer: 'A' | 'B' | 'C' | 'D' | 'E') {
    const attempt = this.state.attempts.find(a => a.id === attemptId);
    if (!attempt || attempt.status !== 'in_progress') return;

    attempt.answers = {
      ...attempt.answers,
      [questionId]: answer
    };
    this.saveState();
  }

  public toggleFlag(attemptId: string, questionId: string) {
    const attempt = this.state.attempts.find(a => a.id === attemptId);
    if (!attempt || attempt.status !== 'in_progress') return;

    if (attempt.flaggedQuestionIds.includes(questionId)) {
      attempt.flaggedQuestionIds = attempt.flaggedQuestionIds.filter(id => id !== questionId);
    } else {
      attempt.flaggedQuestionIds.push(questionId);
    }
    this.saveState();
  }

  public finalizeAttempt(attemptId: string): ExamAttempt {
    const attempt = this.state.attempts.find(a => a.id === attemptId);
    if (!attempt) throw new Error('Attempt tidak ditemukan');
    if (attempt.status === 'completed') return attempt;

    const pkg = this.state.packages.find(p => p.id === attempt.packageId);
    if (!pkg) throw new Error('Paket tidak ditemukan');

    // Questions list
    const questionList = this.state.questions.filter(q => pkg.questionIds.includes(q.id));

    let correctCount = 0;
    let wrongCount = 0;
    let emptyCount = 0;
    let totalScore = 0;
    let maxScore = 0;

    const sectionScores: Record<string, { score: number; maxScore: number }> = {};
    const topicScores: Record<string, { correct: number; total: number }> = {};

    pkg.sections.forEach(sec => {
      sectionScores[sec.id] = { score: 0, maxScore: 0 };
    });

    questionList.forEach(q => {
      const chosen = attempt.answers[q.id];
      const secKey = q.section;
      if (!sectionScores[secKey]) {
        sectionScores[secKey] = { score: 0, maxScore: 0 };
      }
      if (!topicScores[q.subTopic]) {
        topicScores[q.subTopic] = { correct: 0, total: 0 };
      }
      topicScores[q.subTopic].total += 1;

      // TKP weighting check
      const isTKP = q.section === 'TKP';
      const qMax = isTKP ? 5 : (q.pointsCorrect || 5);
      maxScore += qMax;
      sectionScores[secKey].maxScore += qMax;

      if (!chosen) {
        emptyCount++;
      } else if (isTKP) {
        // Find chosen option weight
        const opt = q.options.find(o => o.id === chosen);
        const weight = opt?.weight || (chosen === q.correctOptionId ? 5 : 1);
        totalScore += weight;
        sectionScores[secKey].score += weight;
        if (weight >= 4) {
          correctCount++;
          topicScores[q.subTopic].correct += 1;
        } else {
          wrongCount++;
        }
      } else if (chosen === q.correctOptionId) {
        correctCount++;
        const pts = q.pointsCorrect || 5;
        totalScore += pts;
        sectionScores[secKey].score += pts;
        topicScores[q.subTopic].correct += 1;
      } else {
        wrongCount++;
        const minus = q.pointsWrong || 0;
        totalScore -= minus;
        sectionScores[secKey].score -= minus;
      }
    });

    // Check passing score
    let passedAll = true;
    const sectionBreakdown = pkg.sections.map(sec => {
      const data = sectionScores[sec.id] || { score: 0, maxScore: 0 };
      const passing = sec.passingScore || Math.round(data.maxScore * 0.6);
      const passed = data.score >= passing;
      if (!passed) passedAll = false;
      return {
        section: sec.name || sec.id,
        score: data.score,
        maxScore: data.maxScore,
        passed,
        passingScore: passing
      };
    });

    const strongTopics: string[] = [];
    const weakTopics: string[] = [];
    Object.entries(topicScores).forEach(([topic, stat]) => {
      if (stat.total > 0) {
        const ratio = stat.correct / stat.total;
        if (ratio >= 0.7) strongTopics.push(topic);
        else if (ratio < 0.6) weakTopics.push(topic);
      }
    });

    attempt.status = 'completed';
    attempt.completedAt = new Date().toLocaleString('sv').replace('T', ' ');
    attempt.timeSpentSeconds = Math.max(1, Math.round((Date.now() - new Date(attempt.startedAt).getTime()) / 1000));
    attempt.totalScore = totalScore;
    attempt.maxScore = maxScore || 100;
    attempt.correctCount = correctCount;
    attempt.wrongCount = wrongCount;
    attempt.emptyCount = emptyCount;
    attempt.passingGradeReached = passedAll;
    attempt.sectionBreakdown = sectionBreakdown;
    attempt.strongTopics = strongTopics;
    attempt.weakTopics = weakTopics;

    this.saveState();
    return attempt;
  }

  // --- TOP UP & PAYMENT GATEWAY SIMULATOR ---
  public createTopUpOrder(planId: string, paymentMethod: PaymentMethod): Order {
    const plan = TOP_UP_PLANS.find(p => p.id === planId);
    if (!plan) throw new Error('Paket top up tidak ditemukan');

    const user = this.state.currentUser;
    const orderNumber = `ORD-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000 + Math.random() * 9000)}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      userId: user.id,
      userName: user.name,
      userEmail: user.email,
      topUpPlanId: plan.id,
      planName: `${plan.name} (${plan.totalPoints} Poin)`,
      rupiahAmount: plan.rupiahPrice,
      basePoints: plan.basePoints,
      bonusPoints: plan.bonusPoints,
      totalPoints: plan.totalPoints,
      paymentMethod,
      status: 'pending',
      createdAt: new Date().toLocaleString('sv').replace('T', ' '),
      ledgerCredited: false
    };

    this.state.orders.unshift(newOrder);
    this.saveState();
    return newOrder;
  }

  public simulatePaymentResult(orderId: string, targetStatus: PaymentStatus): { success: boolean; message: string } {
    const order = this.state.orders.find(o => o.id === orderId);
    if (!order) return { success: false, message: 'Pesanan tidak ditemukan' };

    if (order.status === 'paid') {
      return { success: false, message: 'Pesanan ini sudah berhasil dibayar sebelumnya.' };
    }

    order.status = targetStatus;

    if (targetStatus === 'paid') {
      order.paidAt = new Date().toLocaleString('sv').replace('T', ' ');

      // Guard: credit user points only ONCE
      if (!order.ledgerCredited) {
        order.ledgerCredited = true;
        const user = this.state.users.find(u => u.id === order.userId) || this.state.currentUser;
        
        // 1. Base points ledger
        const balanceAfterBase = user.points + order.basePoints;
        user.points = balanceAfterBase;

        const baseLedger: PointLedger = {
          id: `led-base-${Date.now()}`,
          userId: user.id,
          userName: user.name,
          type: 'topup',
          pointsDelta: order.basePoints,
          balanceAfter: balanceAfterBase,
          referenceId: order.orderNumber,
          description: `Top up saldo ${order.planName} via ${order.paymentMethod.toUpperCase()}`,
          createdAt: new Date().toLocaleString('sv').replace('T', ' '),
          performedBy: 'Demo Gateway Webhook'
        };
        this.state.ledgers.unshift(baseLedger);

        // 2. Bonus points ledger (if any)
        if (order.bonusPoints > 0) {
          const balanceAfterBonus = user.points + order.bonusPoints;
          user.points = balanceAfterBonus;

          const bonusLedger: PointLedger = {
            id: `led-bon-${Date.now()}`,
            userId: user.id,
            userName: user.name,
            type: 'bonus',
            pointsDelta: order.bonusPoints,
            balanceAfter: balanceAfterBonus,
            referenceId: order.orderNumber,
            description: `Bonus loyalitas ${order.bonusPoints} poin paket ${order.planName}`,
            createdAt: new Date().toLocaleString('sv').replace('T', ' '),
            performedBy: 'System Promotion'
          };
          this.state.ledgers.unshift(bonusLedger);
        }

        // Sync currentUser if it matches
        if (this.state.currentUser.id === user.id) {
          this.state.currentUser.points = user.points;
        }
      }
    }

    this.saveState();
    return { 
      success: true, 
      message: targetStatus === 'paid' 
        ? `Pembayaran demo berhasil! Saldo +${order.totalPoints} poin telah ditambahkan ke akun.` 
        : `Status pembayaran demo diubah menjadi: ${targetStatus}.` 
    };
  }

  // --- ADMIN: USERS MANAGEMENT ---
  public toggleUserSuspension(userId: string): { success: boolean; newStatus: 'active' | 'suspended' } {
    const user = this.state.users.find(u => u.id === userId);
    if (!user) return { success: false, newStatus: 'active' };

    user.status = user.status === 'active' ? 'suspended' : 'active';
    if (this.state.currentUser.id === user.id) {
      this.state.currentUser.status = user.status;
    }
    this.saveState();
    return { success: true, newStatus: user.status };
  }

  // --- ADMIN: QUESTION BANK ---
  public saveQuestion(questionData: Partial<Question>): Question {
    if (questionData.id) {
      // update
      const idx = this.state.questions.findIndex(q => q.id === questionData.id);
      if (idx !== -1) {
        const updated = {
          ...this.state.questions[idx],
          ...questionData,
          version: (this.state.questions[idx].version || 1) + 1,
          updatedAt: new Date().toISOString().slice(0, 10)
        } as Question;
        this.state.questions[idx] = updated;
        this.saveState();
        return updated;
      }
    }

    // create new
    const newQuestion: Question = {
      id: `q-custom-${Date.now()}`,
      categoryId: questionData.categoryId || 'asn',
      section: questionData.section || 'Umum',
      subTopic: questionData.subTopic || 'Topik Umum',
      text: questionData.text || '',
      options: questionData.options || [
        { id: 'A', text: '', isCorrect: true },
        { id: 'B', text: '', isCorrect: false },
        { id: 'C', text: '', isCorrect: false },
        { id: 'D', text: '', isCorrect: false },
        { id: 'E', text: '', isCorrect: false }
      ],
      correctOptionId: questionData.correctOptionId || 'A',
      explanation: questionData.explanation || '',
      pointsCorrect: questionData.pointsCorrect ?? 5,
      pointsWrong: questionData.pointsWrong ?? 0,
      status: questionData.status || 'draft',
      version: 1,
      updatedAt: new Date().toISOString().slice(0, 10)
    };

    this.state.questions.unshift(newQuestion);
    this.saveState();
    return newQuestion;
  }

  public importQuestions(imported: Question[]): number {
    this.state.questions.unshift(...imported);
    this.saveState();
    return imported.length;
  }

  // --- ADMIN: PACKAGES ---
  public savePackage(packageData: Partial<ExamPackage>): ExamPackage {
    if (packageData.id) {
      const idx = this.state.packages.findIndex(p => p.id === packageData.id);
      if (idx !== -1) {
        const updated = {
          ...this.state.packages[idx],
          ...packageData
        } as ExamPackage;
        this.state.packages[idx] = updated;
        this.saveState();
        return updated;
      }
    }

    const newPkg: ExamPackage = {
      id: `pkg-custom-${Date.now()}`,
      title: packageData.title || 'Paket Tryout Baru',
      slug: (packageData.title || 'paket-baru').toLowerCase().replace(/\s+/g, '-'),
      categoryId: packageData.categoryId || 'asn',
      description: packageData.description || 'Deskripsi simulasi paket tryout.',
      pointsCost: packageData.pointsCost ?? 15,
      durationMinutes: packageData.durationMinutes ?? 60,
      totalQuestions: packageData.totalQuestions ?? 30,
      accessDays: packageData.accessDays ?? 30,
      maxAttempts: packageData.maxAttempts ?? 3,
      isPublished: packageData.isPublished ?? true,
      sections: packageData.sections || [{ id: 'Umum', name: 'Bagian Umum', questionCount: 30 }],
      syllabus: packageData.syllabus || ['Materi Utama Standar'],
      reviewerName: packageData.reviewerName || 'Tim Akademik SimulasiTest',
      reviewerRole: packageData.reviewerRole || 'Tim Pengembang Kurikulum',
      questionIds: packageData.questionIds || ['q-cpns-1', 'q-cpns-2', 'q-cpns-4', 'q-cpns-8'],
      tags: packageData.tags || ['Paket Baru']
    };

    this.state.packages.unshift(newPkg);
    this.saveState();
    return newPkg;
  }

  // --- ADMIN: POINT CORRECTION WITH AUDIT ---
  public requestPointCorrection(userId: string, pointsDelta: number, reason: string, reference: string): PointCorrectionRequest {
    const targetUser = this.state.users.find(u => u.id === userId);
    if (!targetUser) throw new Error('User tidak ditemukan');

    const req: PointCorrectionRequest = {
      id: `cor-${Date.now()}`,
      userId: targetUser.id,
      userName: targetUser.name,
      pointsDelta,
      reason,
      reference,
      status: 'pending',
      requestedBy: this.state.currentUser.name,
      requestedAt: new Date().toLocaleString('sv').replace('T', ' ')
    };

    this.state.pointCorrections.unshift(req);
    this.saveState();
    return req;
  }

  public approvePointCorrection(correctionId: string): boolean {
    const correction = this.state.pointCorrections.find(c => c.id === correctionId);
    if (!correction || correction.status !== 'pending') return false;

    const user = this.state.users.find(u => u.id === correction.userId);
    if (!user) return false;

    const balanceAfter = user.points + correction.pointsDelta;
    user.points = balanceAfter;
    if (this.state.currentUser.id === user.id) {
      this.state.currentUser.points = balanceAfter;
    }

    correction.status = 'approved';
    correction.approvedBy = this.state.currentUser.name;
    correction.approvedAt = new Date().toLocaleString('sv').replace('T', ' ');

    const auditLedger: PointLedger = {
      id: `led-cor-${Date.now()}`,
      userId: user.id,
      userName: user.name,
      type: 'admin_correction',
      pointsDelta: correction.pointsDelta,
      balanceAfter,
      referenceId: correction.reference || correction.id,
      description: `Koreksi audit admin: ${correction.reason} (Disetujui oleh ${this.state.currentUser.name})`,
      createdAt: new Date().toLocaleString('sv').replace('T', ' '),
      performedBy: this.state.currentUser.name
    };
    this.state.ledgers.unshift(auditLedger);

    this.saveState();
    return true;
  }

  // --- PARTNER LEADS ---
  public submitPartnerLead(leadData: Omit<LeadPartner, 'id' | 'createdAt' | 'status'>): LeadPartner {
    const newLead: LeadPartner = {
      ...leadData,
      id: `lead-${Date.now()}`,
      createdAt: new Date().toLocaleString('sv').replace('T', ' '),
      status: 'baru'
    };
    this.state.leads.unshift(newLead);
    this.saveState();
    return newLead;
  }

  public updateLeadStatus(leadId: string, status: LeadPartner['status']) {
    const lead = this.state.leads.find(l => l.id === leadId);
    if (lead) {
      lead.status = status;
      this.saveState();
    }
  }

  // --- SUPPORT TICKETS ---
  public submitTicket(subject: string, message: string): SupportTicket {
    const user = this.state.currentUser;
    const newTicket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      ticketNumber: `TCK-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(10 + Math.random()*90)}`,
      userName: user.name,
      userEmail: user.email,
      subject,
      message,
      priority: 'sedang',
      status: 'open',
      createdAt: new Date().toLocaleString('sv').replace('T', ' ')
    };
    this.state.tickets.unshift(newTicket);
    this.saveState();
    return newTicket;
  }

  // --- CMS ARTICLES ---
  public saveArticle(articleData: Partial<Article>): Article {
    if (articleData.id) {
      const idx = this.state.articles.findIndex(a => a.id === articleData.id);
      if (idx !== -1) {
        const updated = {
          ...this.state.articles[idx],
          ...articleData
        } as Article;
        this.state.articles[idx] = updated;
        this.saveState();
        return updated;
      }
    }

    const newArt: Article = {
      id: `art-${Date.now()}`,
      slug: (articleData.title || 'artikel-baru').toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      title: articleData.title || 'Artikel Baru',
      summary: articleData.summary || '',
      content: articleData.content || '',
      category: articleData.category || 'Tips & Panduan',
      readTimeMinutes: articleData.readTimeMinutes || 5,
      publishedAt: new Date().toISOString().slice(0, 10),
      author: articleData.author || this.state.currentUser.name,
      tags: articleData.tags || ['Edukasi'],
      metaTitle: `${articleData.title} | SimulasiTest`,
      metaDescription: articleData.summary || '',
      imageUrl: articleData.imageUrl || 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=800&q=80'
    };

    this.state.articles.unshift(newArt);
    this.saveState();
    return newArt;
  }
}

export const appStore = new Store();
