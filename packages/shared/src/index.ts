/**
 * Shared types and constants for the Klokt monorepo.
 * These types are used across apps/web, apps/api, and packages/*.
 */

// ---------- Locale ----------

export type Locale = "en" | "sv";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "sv"] as const;
export const DEFAULT_LOCALE: Locale = "en";
export const SOURCE_LOCALE: Locale = "en";

// ---------- Bank accounts & transactions ----------

export interface BankAccount {
  id: string;
  providerAccountId: string;
  name: string;
  type: "checking" | "savings" | "credit" | "other";
  currency: string;
  balance: number;
  provider: string;
}

export interface Transaction {
  id: string;
  providerTransactionId: string;
  accountId: string;
  amount: number;
  currency: string;
  descriptor: string;
  date: string; // ISO 8601
  categoryId: string | null;
  isSensitive: boolean;
  merchantId: string | null;
}

export interface Category {
  id: string;
  nameKey: string; // i18n key, e.g. "categories.groceries"
  parentId: string | null;
  isSystem: boolean;
}

// ---------- Budgets & goals ----------

export interface Budget {
  id: string;
  categoryId: string;
  amount: number;
  currency: string;
  month: string; // YYYY-MM
}

export interface Goal {
  id: string;
  nameKey: string;
  targetAmount: number;
  currentAmount: number;
  currency: string;
  targetDate: string | null;
}

// ---------- Subscriptions ----------

export interface Subscription {
  id: string;
  merchantName: string;
  amount: number;
  currency: string;
  interval: "weekly" | "monthly" | "quarterly" | "yearly";
  nextChargeDate: string | null;
  categoryId: string | null;
}

// ---------- Bank provider abstraction ----------

export interface ConsentStatus {
  provider: string;
  status: "active" | "expired" | "revoked" | "pending";
  expiresAt: string | null;
}

/**
 * Provider-agnostic interface for bank connectivity.
 * Implementations: Enable Banking, Yapily Connect, or future aggregators.
 * All methods are read-only (AISP — no payment initiation).
 */
export interface BankProvider {
  readonly id: string;
  readonly displayName: string;

  /** List accounts the user has consented to share. */
  fetchAccounts(): Promise<BankAccount[]>;

  /** Fetch transactions for an account within a date range. */
  fetchTransactions(
    accountId: string,
    from: string,
    to: string,
  ): Promise<Transaction[]>;

  /** Refresh or check consent status (90–180 day renewal cycle). */
  refreshConsent(): Promise<ConsentStatus>;

  /** Initiate BankID / aggregator auth flow. Returns a redirect URL. */
  beginAuth(): Promise<{ redirectUrl: string; state: string }>;

  /** Complete auth after BankID redirect. */
  completeAuth(state: string, code: string): Promise<ConsentStatus>;
}

// ---------- Art. 9 firewall ----------

/**
 * Sensitive categories under GDPR Art. 9 (special category data).
 * These are detected on-device and excluded from scoring and storage.
 */
export const SENSITIVE_CATEGORY_IDS: readonly string[] = [
  "union-dues",
  "political-donations",
  "religious-donations",
  "health-pharmacy",
  "health-clinic",
] as const;

export function isSensitiveCategory(categoryId: string | null): boolean {
  if (categoryId === null) return false;
  return (SENSITIVE_CATEGORY_IDS as readonly string[]).includes(categoryId);
}

// ---------- Ethics layer (Tier 2) ----------

export type EthicsAxis =
  | "labor"
  | "climate"
  | "governance"
  | "supply-chain";

export interface EthicsScore {
  vendorId: string;
  axis: EthicsAxis;
  score: 0 | 1 | 2 | 3 | 4 | 5;
  sourceUrl: string;
  sourcePublisher: string;
  sourceDate: string;
  verificationLevel: "unverified" | "self-reported" | "third-party" | "verified";
}

export interface Vendor {
  id: string;
  legalName: string;
  brandName: string;
  scores: EthicsScore[];
}
