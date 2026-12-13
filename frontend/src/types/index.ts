export type UserRole = 'member' | 'super_admin' | 'editor_soal' | 'reviewer' | 'finance' | 'customer_service';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  points: number;
  status: 'active' | 'suspended';
  phone?: string;
  registeredAt: string;
}

export type CategoryId = 'asn' | 'kampus' | 'beasiswa' | 'bahasa' | 'kerja' | 'profesi' | (string & {});

export interface Category {
  id: CategoryId;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  pastelBg: string; // e.g. '#E5F5ED', '#FFE5D6'
  accentColor: string;
  iconName: string;
  subcategories: string[];
  activePackageCount: number;
  available: boolean;
  imageFallbackKeyword: string;
  imageUrl?: string;
}

export type QuestionStatus = 'draft' | 'in_review' | 'approved' | 'published' | 'archived';

export interface QuestionOption {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  text: string;
  isCorrect: boolean;
  imageUrl?: string | null; // Uploaded path (/uploads/...) or external URL
  weight?: number; // For TKP scale or points
}

export interface Question {
  id: string;
  categoryId: CategoryId;
  subcategoryId?: string | null;
  imageUrl?: string | null;
  section: string; // e.g., 'TWK', 'TIU', 'TKP', 'Penalaran Umum', 'Literasi'
  subTopic: string;
  text: string;
  options: QuestionOption[];
  correctOptionId: 'A' | 'B' | 'C' | 'D' | 'E';
  explanation: string;
  pointsCorrect: number;
  pointsWrong: number;
  status: QuestionStatus;
  version: number;
  reviewerNotes?: string;
  updatedAt: string;
}

export interface ExamSection {
  id: string;
  name: string;
  description?: string;
  questionCount: number;
  passingScore?: number;
}

export interface ExamPackage {
  id: string;
  title: string;
  slug: string;
  categoryId: CategoryId;
  description: string;
  pointsCost: number; // 0 for free
  durationMinutes: number;
  totalQuestions: number;
  accessDays: number; // default 30
  maxAttempts: number; // default 3
  isPublished: boolean;
  isFeatured?: boolean;
  isFree?: boolean;
  isUpcoming?: boolean;
  sections: ExamSection[];
  syllabus: string[];
  sampleQuestion?: {
    question: string;
    options: string[];
    correct: string;
    explanation: string;
  };
  reviewerName: string;
  reviewerRole: string;
  questionIds: string[];
  tags: string[];
  scoring?: { overallPassingScore?: number; weightedCorrectThreshold?: number };
}

export interface UserPackage {
  id: string;
  userId: string;
  packageId: string;
  purchasedAt: string;
  expiresAt: string;
  attemptsUsed: number;
  maxAttempts: number;
  status: 'active' | 'expired';
}

export interface ExamAttempt {
  id: string;
  userId: string;
  packageId: string;
  userPackageId?: string;
  mode: 'exam' | 'study'; // exam = timed, study = instant check
  status: 'in_progress' | 'completed';
  startedAt: string;
  deadlineTimestamp: number; // unix epoch ms
  completedAt?: string;
  timeSpentSeconds: number;
  answers: Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>; // questionId -> chosen
  flaggedQuestionIds: string[];
  totalScore: number;
  maxScore: number;
  passingGradeReached: boolean;
  correctCount: number;
  wrongCount: number;
  emptyCount: number;
  correctQuestionIds?: string[];
  wrongQuestionIds?: string[];
  sectionBreakdown: {
    section: string;
    score: number;
    maxScore: number;
    passed?: boolean;
    passingScore?: number;
  }[];
  categoryBreakdown?: { categoryId: string; score: number; maxScore: number }[];
  subcategoryBreakdown?: { subcategoryId: string; score: number; maxScore: number }[];
  strongTopics: string[];
  weakTopics: string[];
}

export interface TopUpPlan {
  id: string;
  name: string;
  rupiahPrice: number;
  basePoints: number;
  bonusPoints: number;
  totalPoints: number;
  isPopular?: boolean;
  badge?: string;
}

// bank_transfer and qris are the manual methods; the others belong to old demo orders.
export type PaymentMethod = 'bank_transfer' | 'qris' | 'va_bca' | 'va_mandiri' | 'va_bri' | 'gopay' | 'ovo';
// pending: waiting for transfer + receipt; awaiting_review: receipt uploaded, admin must check;
// rejected: admin refused it; failed: old demo status.
export type PaymentStatus = 'pending' | 'awaiting_review' | 'paid' | 'rejected' | 'failed' | 'expired';

export interface PaymentAccount {
  id: string;
  type: 'bank' | 'qris';
  label: string;
  accountNumber: string | null;
  accountHolder: string;
  qrImageUrl: string | null;
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

// Copy of the account shown to the member when the order was created.
export interface PaymentDetails {
  accountId: string;
  type: 'bank' | 'qris';
  label: string;
  accountNumber: string | null;
  accountHolder: string;
  qrImageUrl: string | null;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  userName: string;
  userEmail: string;
  topUpPlanId: string;
  planName: string;
  rupiahAmount: number;
  uniqueCode: number;
  transferAmount: number;
  basePoints: number;
  bonusPoints: number;
  totalPoints: number;
  paymentMethod: PaymentMethod;
  paymentDetails: PaymentDetails | null;
  status: PaymentStatus;
  isSimulation?: boolean;
  hasProof: boolean;
  proofUploadedAt?: string;
  expiresAt?: string;
  reviewedAt?: string;
  reviewNote?: string | null;
  createdAt: string;
  paidAt?: string;
  ledgerCredited: boolean;
}

export type LedgerType = 
  | 'initial_balance' 
  | 'topup' 
  | 'bonus' 
  | 'package_purchase' 
  | 'refund' 
  | 'admin_correction';

export interface PointLedger {
  id: string;
  userId: string;
  userName: string;
  type: LedgerType;
  pointsDelta: number; // positive or negative
  balanceAfter: number;
  referenceId: string; // Order ID or Package ID
  description: string;
  createdAt: string;
  performedBy?: string; // e.g., 'system' or admin name
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  readTimeMinutes: number;
  publishedAt: string;
  author: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  imageUrl: string;
}

export interface LeadPartner {
  id: string;
  institutionName: string;
  contactPerson: string;
  email: string;
  phone: string;
  institutionType: 'bimbel' | 'sekolah' | 'universitas' | 'perusahaan' | 'instansi';
  estimatedStudents: number;
  message: string;
  status: 'baru' | 'dihubungi' | 'proses' | 'selesai';
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  ticketNumber: string;
  userName: string;
  userEmail: string;
  subject: string;
  message: string;
  priority: 'rendah' | 'sedang' | 'tinggi';
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: string;
}

export interface PointCorrectionRequest {
  id: string;
  userId: string;
  userName: string;
  pointsDelta: number;
  reason: string;
  reference: string;
  status: 'pending' | 'approved' | 'rejected';
  requestedBy: string;
  requestedAt: string;
  approvedBy?: string;
  approvedAt?: string;
}

export interface Branding {
  logoUrl: string | null; // Uploaded path (/uploads/branding/...); null uses the built-in logo
  showText: boolean; // Show the "SimulasiTest" wordmark next to the uploaded logo
}
