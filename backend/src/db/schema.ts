import { sql } from 'drizzle-orm';
import { boolean, check, datetime, index, int, json, mysqlEnum, mysqlTable, primaryKey, text, uniqueIndex, varchar } from 'drizzle-orm/mysql-core';

const id = (name = 'id') => varchar(name, { length: 64 });
const date = (name: string) => datetime(name, { mode: 'date' });

export const users = mysqlTable('users', {
  id: id().primaryKey(), name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: varchar('password_hash', { length: 255 }).notNull(),
  role: mysqlEnum('role', ['member', 'super_admin', 'editor_soal', 'reviewer', 'finance', 'customer_service']).notNull().default('member'),
  status: mysqlEnum('status', ['active', 'suspended']).notNull().default('active'),
  phone: varchar('phone', { length: 32 }), avatar: text('avatar'),
  points: int('points').notNull().default(0), createdAt: date('created_at').notNull(),
}, table => [index('users_role_idx').on(table.role), check('users_points_nonnegative', sql`${table.points} >= 0`)]);

export const categories = mysqlTable('categories', {
  id: id().primaryKey(), slug: varchar('slug', { length: 128 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(), tagline: text('tagline'),
  description: text('description'), imageUrl: text('image_url'),
  available: boolean('available').notNull().default(true),
  display: json('display'), subcategories: json('subcategories'),
});

export const subcategories = mysqlTable('subcategories', {
  id: id().primaryKey(),
  categoryId: id('category_id').notNull().references(() => categories.id),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull(),
  position: int('position').notNull().default(0),
}, table => [uniqueIndex('subcategories_category_slug_unique').on(table.categoryId, table.slug), index('subcategories_category_position_idx').on(table.categoryId, table.position), check('subcategories_position_nonnegative', sql`${table.position} >= 0`)]);

export const questions = mysqlTable('questions', {
  id: id().primaryKey(), categoryId: id('category_id').notNull().references(() => categories.id),
  subcategoryId: id('subcategory_id').references(() => subcategories.id),
  section: varchar('section', { length: 128 }).notNull(), subTopic: varchar('sub_topic', { length: 255 }),
  body: text('body').notNull(), imageUrl: text('image_url'), options: json('options').notNull(),
  sourceHash: varchar('source_hash', { length: 64 }),
  // Which packages may use the question: free < paid < premium (newest questions)
  tier: varchar('tier', { length: 16 }).notNull().default('paid'),
  correctOptionId: varchar('correct_option_id', { length: 1 }).notNull(), explanation: text('explanation'),
  pointsCorrect: int('points_correct').notNull().default(1), pointsWrong: int('points_wrong').notNull().default(0),
  status: varchar('status', { length: 32 }).notNull().default('draft'), version: int('version').notNull().default(1),
  reviewerNotes: text('reviewer_notes'), updatedAt: date('updated_at').notNull(),
}, table => [index('questions_category_status_idx').on(table.categoryId, table.status), index('questions_subcategory_idx').on(table.subcategoryId), uniqueIndex('questions_category_hash_unique').on(table.categoryId, table.sourceHash), check('questions_key_valid', sql`${table.correctOptionId} in ('A','B','C','D','E')`), check('questions_scores_nonnegative', sql`${table.pointsCorrect} >= 0 and ${table.pointsWrong} >= 0`), check('questions_version_positive', sql`${table.version} > 0`), check('questions_tier_valid', sql`${table.tier} in ('free','paid','premium')`)]);

export const packages = mysqlTable('packages', {
  id: id().primaryKey(), categoryId: id('category_id').notNull().references(() => categories.id),
  slug: varchar('slug', { length: 255 }).notNull().unique(), title: varchar('title', { length: 255 }).notNull(),
  description: text('description'), pointsCost: int('points_cost').notNull().default(0),
  subcategoryId: id('subcategory_id').references(() => subcategories.id), isPremium: boolean('is_premium').notNull().default(false),
  durationMinutes: int('duration_minutes').notNull(), accessDays: int('access_days').notNull().default(30),
  totalQuestions: int('total_questions').notNull().default(0),
  maxAttempts: int('max_attempts').notNull().default(3), isPublished: boolean('is_published').notNull().default(false),
  isFeatured: boolean('is_featured').notNull().default(false), isUpcoming: boolean('is_upcoming').notNull().default(false),
  sections: json('sections').notNull(), syllabus: json('syllabus'), sampleQuestion: json('sample_question'),
  reviewerName: varchar('reviewer_name', { length: 255 }), reviewerRole: varchar('reviewer_role', { length: 255 }),
  tags: json('tags'), scoring: json('scoring'),
}, table => [index('packages_category_published_idx').on(table.categoryId, table.isPublished), check('packages_points_nonnegative', sql`${table.pointsCost} >= 0`)]);

export const packageQuestions = mysqlTable('package_questions', {
  packageId: id('package_id').notNull().references(() => packages.id),
  questionId: id('question_id').notNull().references(() => questions.id),
  position: int('position').notNull(),
}, table => [primaryKey({ columns: [table.packageId, table.questionId] }), index('package_questions_question_idx').on(table.questionId)]);

export const userPackages = mysqlTable('user_packages', {
  id: id().primaryKey(), userId: id('user_id').notNull().references(() => users.id),
  packageId: id('package_id').notNull().references(() => packages.id),
  purchasedAt: date('purchased_at').notNull(), expiresAt: date('expires_at').notNull(),
  attemptsUsed: int('attempts_used').notNull().default(0), maxAttempts: int('max_attempts').notNull(),
  status: varchar('status', { length: 32 }).notNull().default('active'),
}, table => [index('user_packages_user_status_idx').on(table.userId, table.status), index('user_packages_package_idx').on(table.packageId)]);

export const attempts = mysqlTable('attempts', {
  id: id().primaryKey(), userId: id('user_id').notNull().references(() => users.id),
  packageId: id('package_id').notNull().references(() => packages.id),
  userPackageId: id('user_package_id').references(() => userPackages.id),
  mode: varchar('mode', { length: 16 }).notNull(), status: varchar('status', { length: 32 }).notNull(),
  startedAt: date('started_at').notNull(), deadlineAt: date('deadline_at'),
  completedAt: date('completed_at'), timeSpentSeconds: int('time_spent_seconds').notNull().default(0),
  answers: json('answers').notNull(), flaggedQuestionIds: json('flagged_question_ids').notNull(),
  snapshot: json('snapshot'),
  totalScore: int('total_score').notNull().default(0), maxScore: int('max_score').notNull().default(0),
  result: json('result'),
}, table => [index('attempts_user_started_idx').on(table.userId, table.startedAt), index('attempts_package_idx').on(table.packageId)]);

export const topUpPlans = mysqlTable('top_up_plans', {
  id: id().primaryKey(), name: varchar('name', { length: 255 }).notNull(),
  rupiahPrice: int('rupiah_price').notNull(), basePoints: int('base_points').notNull(),
  bonusPoints: int('bonus_points').notNull().default(0), isPopular: boolean('is_popular').notNull().default(false),
  badge: varchar('badge', { length: 128 }),
}, table => [check('top_up_plans_price_positive', sql`${table.rupiahPrice} > 0`)]);

export const orders = mysqlTable('orders', {
  id: id().primaryKey(), orderNumber: varchar('order_number', { length: 64 }).notNull().unique(),
  idempotencyKey: varchar('idempotency_key', { length: 64 }).unique(),
  userId: id('user_id').notNull().references(() => users.id),
  topUpPlanId: id('top_up_plan_id').notNull().references(() => topUpPlans.id),
  rupiahAmount: int('rupiah_amount').notNull(), basePoints: int('base_points').notNull(),
  bonusPoints: int('bonus_points').notNull(), paymentMethod: varchar('payment_method', { length: 32 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('pending'),
  isSimulation: boolean('is_simulation').notNull().default(false),
  createdAt: date('created_at').notNull(), paidAt: date('paid_at'),
  ledgerCredited: boolean('ledger_credited').notNull().default(false),
  // Manual transfer: the member pays rupiahAmount + uniqueCode so the admin can match the bank/QRIS mutation.
  uniqueCode: int('unique_code').notNull().default(0),
  // Copy of the bank account or QRIS shown to the member, kept even if the admin later edits the account.
  paymentDetails: json('payment_details'),
  proofImage: varchar('proof_image', { length: 64 }), proofUploadedAt: date('proof_uploaded_at'),
  expiresAt: date('expires_at'), reviewedBy: id('reviewed_by'), reviewedAt: date('reviewed_at'), reviewNote: text('review_note'),
}, table => [index('orders_user_created_idx').on(table.userId, table.createdAt), index('orders_status_idx').on(table.status)]);

export const paymentAccounts = mysqlTable('payment_accounts', {
  id: id().primaryKey(), type: mysqlEnum('type', ['bank', 'qris']).notNull(),
  // Bank name (e.g. "BCA") or a QRIS merchant label.
  label: varchar('label', { length: 128 }).notNull(),
  accountNumber: varchar('account_number', { length: 64 }), accountHolder: varchar('account_holder', { length: 255 }).notNull(),
  qrImageUrl: text('qr_image_url'), isActive: boolean('is_active').notNull().default(true),
  sortOrder: int('sort_order').notNull().default(0), createdAt: date('created_at').notNull(),
});

export const passwordResetTokens = mysqlTable('password_reset_tokens', {
  id: id().primaryKey(), userId: id('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  // SHA-256 of the token sent by email; the token itself is never stored.
  tokenHash: varchar('token_hash', { length: 64 }).notNull().unique(),
  expiresAt: date('expires_at').notNull(), usedAt: date('used_at'), createdAt: date('created_at').notNull(),
}, table => [index('password_reset_tokens_user_idx').on(table.userId)]);

export const pointLedger = mysqlTable('point_ledger', {
  id: id().primaryKey(), userId: id('user_id').notNull().references(() => users.id),
  type: varchar('type', { length: 32 }).notNull(), pointsDelta: int('points_delta').notNull(),
  balanceAfter: int('balance_after').notNull(), referenceId: id('reference_id').notNull(),
  description: text('description').notNull(), createdAt: date('created_at').notNull(),
  performedBy: varchar('performed_by', { length: 255 }),
}, table => [index('point_ledger_user_created_idx').on(table.userId, table.createdAt)]);

export const pointCorrections = mysqlTable('point_corrections', {
  id: id().primaryKey(), userId: id('user_id').notNull().references(() => users.id),
  pointsDelta: int('points_delta').notNull(), reason: text('reason').notNull(),
  reference: varchar('reference', { length: 255 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('pending'),
  requestedBy: id('requested_by').notNull().references(() => users.id), requestedAt: date('requested_at').notNull(),
  approvedBy: id('approved_by').references(() => users.id), approvedAt: date('approved_at'),
}, table => [index('point_corrections_user_status_idx').on(table.userId, table.status), uniqueIndex('point_corrections_user_reference_unique').on(table.userId, table.reference)]);

export const articles = mysqlTable('articles', {
  id: id().primaryKey(), slug: varchar('slug', { length: 255 }).notNull().unique(),
  title: varchar('title', { length: 255 }).notNull(), summary: text('summary'), content: text('content').notNull(),
  category: varchar('category', { length: 128 }), readTimeMinutes: int('read_time_minutes'),
  publishedAt: date('published_at'), author: varchar('author', { length: 255 }), tags: json('tags'),
  metaTitle: varchar('meta_title', { length: 255 }), metaDescription: text('meta_description'), imageUrl: text('image_url'),
}, table => [index('articles_published_idx').on(table.publishedAt)]);

export const partnerLeads = mysqlTable('partner_leads', {
  id: id().primaryKey(), institutionName: varchar('institution_name', { length: 255 }).notNull(),
  contactPerson: varchar('contact_person', { length: 255 }).notNull(), email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 32 }), institutionType: varchar('institution_type', { length: 32 }).notNull(),
  estimatedStudents: int('estimated_students'), message: text('message'),
  status: varchar('status', { length: 32 }).notNull().default('baru'), createdAt: date('created_at').notNull(),
}, table => [index('partner_leads_status_created_idx').on(table.status, table.createdAt)]);

export const supportTickets = mysqlTable('support_tickets', {
  id: id().primaryKey(), ticketNumber: varchar('ticket_number', { length: 64 }).notNull().unique(),
  userId: id('user_id').references(() => users.id), userName: varchar('user_name', { length: 255 }).notNull(),
  userEmail: varchar('user_email', { length: 255 }).notNull(), subject: varchar('subject', { length: 255 }).notNull(),
  message: text('message').notNull(), priority: varchar('priority', { length: 32 }).notNull(),
  status: varchar('status', { length: 32 }).notNull().default('open'), createdAt: date('created_at').notNull(),
}, table => [index('support_tickets_status_created_idx').on(table.status, table.createdAt)]);

// Application-wide settings editable by admins, one JSON value per key (e.g. "branding").
export const appSettings = mysqlTable('app_settings', {
  key: varchar('key', { length: 64 }).primaryKey(), value: json('value').notNull(), updatedAt: date('updated_at').notNull(),
});
