/**
 * @klokt/categorization
 *
 * Auto-categorization engine — pure TypeScript, runs on-device.
 * Matches transaction descriptors against rules to assign category IDs.
 * Rules are user-editable; the engine is deterministic and testable.
 */

import type { Transaction, Category } from "@klokt/shared";

export interface CategorizationRule {
  id: string;
  pattern: string; // substring or regex matched against descriptor (case-insensitive)
  categoryId: string;
  isRegex: boolean;
  priority: number; // higher priority wins on conflict
}

export const DEFAULT_RULES: CategorizationRule[] = [
  // Groceries
  { id: "r-ica", pattern: "ICA", categoryId: "groceries", isRegex: false, priority: 10 },
  { id: "r-willys", pattern: "WILLY", categoryId: "groceries", isRegex: false, priority: 10 },
  { id: "r-hemkop", pattern: "HEMKÖP", categoryId: "groceries", isRegex: false, priority: 10 },
  { id: "r-coop", pattern: "COOP", categoryId: "groceries", isRegex: false, priority: 10 },
  // Transport
  { id: "r-sl", pattern: "SL ACCESS", categoryId: "transport", isRegex: false, priority: 10 },
  { id: "r-sj", pattern: "SJ AB", categoryId: "transport", isRegex: false, priority: 10 },
  // Dining
  { id: "r-mcdonalds", pattern: "McDONALD", categoryId: "dining", isRegex: false, priority: 10 },
  // Housing
  { id: "r-hyres", pattern: "HYRA", categoryId: "housing", isRegex: false, priority: 10 },
  // Utilities
  { id: "r-el", pattern: "ELABONNEMANG", categoryId: "utilities", isRegex: false, priority: 10 },
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: "groceries", nameKey: "categories.groceries", parentId: null, isSystem: true },
  { id: "transport", nameKey: "categories.transport", parentId: null, isSystem: true },
  { id: "dining", nameKey: "categories.dining", parentId: null, isSystem: true },
  { id: "housing", nameKey: "categories.housing", parentId: null, isSystem: true },
  { id: "utilities", nameKey: "categories.utilities", parentId: null, isSystem: true },
  { id: "other", nameKey: "categories.other", parentId: null, isSystem: true },
];

function matches(rule: CategorizationRule, descriptor: string): boolean {
  const upper = descriptor.toUpperCase();
  if (rule.isRegex) {
    try {
      return new RegExp(rule.pattern, "i").test(descriptor);
    } catch {
      return false;
    }
  }
  return upper.includes(rule.pattern.toUpperCase());
}

/**
 * Categorize a single transaction by descriptor.
 * Returns the category ID of the highest-priority matching rule,
 * or null if no rule matches. Pure function — no side effects.
 */
export function categorize(
  descriptor: string,
  rules: CategorizationRule[] = DEFAULT_RULES,
): string | null {
  const sorted = [...rules].sort((a, b) => b.priority - a.priority);
  for (const rule of sorted) {
    if (matches(rule, descriptor)) return rule.categoryId;
  }
  return null;
}

/**
 * Categorize a batch of transactions. Returns a map of tx.id → categoryId.
 */
export function categorizeBatch(
  txs: Transaction[],
  rules: CategorizationRule[] = DEFAULT_RULES,
): Map<string, string | null> {
  const result = new Map<string, string | null>();
  for (const tx of txs) {
    result.set(tx.id, categorize(tx.descriptor, rules));
  }
  return result;
}

/**
 * Add or update a user-defined rule.
 */
export function upsertRule(
  rules: CategorizationRule[],
  rule: CategorizationRule,
): CategorizationRule[] {
  const idx = rules.findIndex((r) => r.id === rule.id);
  if (idx >= 0) {
    const next = [...rules];
    next[idx] = rule;
    return next;
  }
  return [...rules, rule];
}

/**
 * Remove a rule by ID.
 */
export function removeRule(rules: CategorizationRule[], ruleId: string): CategorizationRule[] {
  return rules.filter((r) => r.id !== ruleId);
}
