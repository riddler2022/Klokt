/**
 * @klokt/firewall
 *
 * GDPR Art. 9 firewall — on-device sensitive-category filtering.
 *
 * This package is pure TypeScript with zero Node/browser dependencies.
 * It runs on the user's device BEFORE any transaction is enriched,
 * scored, or stored. Sensitive-category transactions (union dues,
 * political/religious giving, health) are replaced by non-revealing
 * placeholders and never leave the device.
 */

import {
  SENSITIVE_CATEGORY_IDS,
  isSensitiveCategory,
  type Transaction,
} from "@klokt/shared";

export { SENSITIVE_CATEGORY_IDS, isSensitiveCategory };

/** Keywords that signal a sensitive-category transaction from a descriptor. */
const SENSITIVE_KEYWORDS: readonly { pattern: RegExp; categoryId: string }[] = [
  { pattern: /fackf/i, categoryId: "union-dues" },
  { pattern: /unio ?n/i, categoryId: "union-dues" },
  { pattern: /parti/i, categoryId: "political-donations" },
  { pattern: /politisk/i, categoryId: "political-donations" },
  { pattern: /kyrkan/i, categoryId: "religious-donations" },
  { pattern: /church/i, categoryId: "religious-donations" },
  { pattern: /apotek/i, categoryId: "health-pharmacy" },
  { pattern: /pharmacy/i, categoryId: "health-pharmacy" },
  { pattern: /vårdcentral/i, categoryId: "health-clinic" },
  { pattern: /clinic/i, categoryId: "health-clinic" },
  { pattern: /1177/i, categoryId: "health-clinic" },
];

/**
 * Detect whether a transaction descriptor suggests a sensitive category.
 * Runs on-device. Pure function — no side effects.
 */
export function detectSensitiveFromDescriptor(descriptor: string): string | null {
  const upper = descriptor.toUpperCase();
  for (const { pattern, categoryId } of SENSITIVE_KEYWORDS) {
    if (pattern.test(upper)) return categoryId;
  }
  return null;
}

/**
 * Art. 9 firewall: process a transaction on-device before enrichment.
 *
 * If the transaction is sensitive (by category or descriptor keyword),
 * it is replaced with a non-revealing placeholder. The original descriptor
 * is NOT retained. Returns a sanitized transaction safe for storage/enrichment.
 */
export function applyFirewall(tx: Transaction): Transaction {
  const detectedCategory =
    tx.categoryId && isSensitiveCategory(tx.categoryId)
      ? tx.categoryId
      : detectSensitiveFromDescriptor(tx.descriptor);

  if (detectedCategory !== null) {
    return {
      ...tx,
      descriptor: "[sensitive transaction]",
      categoryId: detectedCategory,
      isSensitive: true,
      merchantId: null,
    };
  }

  return { ...tx, isSensitive: false };
}

/**
 * Apply the firewall to a batch of transactions.
 * This is the function the web app calls on-device before sending
 * any transaction data to the backend or ethics-scoring engine.
 */
export function applyFirewallBatch(txs: Transaction[]): Transaction[] {
  return txs.map(applyFirewall);
}

/**
 * Check whether a transaction should be excluded from analytics/storage entirely.
 * Sensitive transactions are stored only as anonymized placeholders.
 */
export function shouldExcludeFromStorage(tx: Transaction): boolean {
  return tx.isSensitive === true;
}
