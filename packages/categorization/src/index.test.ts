import { describe, it, expect } from "vitest";
import {
  categorize,
  categorizeBatch,
  upsertRule,
  removeRule,
  DEFAULT_RULES,
  type CategorizationRule,
} from "./index";
import type { Transaction } from "@klokt/shared";

function makeTx(id: string, descriptor: string): Transaction {
  return {
    id,
    providerTransactionId: `prov-${id}`,
    accountId: "acc-1",
    amount: -100,
    currency: "SEK",
    descriptor,
    date: "2026-01-15",
    categoryId: null,
    isSensitive: false,
    merchantId: null,
  };
}

describe("categorize", () => {
  it("categorizes ICA descriptor as groceries", () => {
    expect(categorize("ICA SUPERMARKET KUNGSBACKA")).toBe("groceries");
  });

  it("categorizes SL descriptor as transport", () => {
    expect(categorize("SL ACCESS STOCKHOLM")).toBe("transport");
  });

  it("returns null for unmatched descriptors", () => {
    expect(categorize("RANDOM MERCHANT XYZ")).toBeNull();
  });

  it("respects rule priority", () => {
    const rules: CategorizationRule[] = [
      { id: "low", pattern: "STORE", categoryId: "other", isRegex: false, priority: 1 },
      { id: "high", pattern: "STORE", categoryId: "groceries", isRegex: false, priority: 10 },
    ];
    expect(categorize("MY STORE", rules)).toBe("groceries");
  });

  it("supports regex rules", () => {
    const rules: CategorizationRule[] = [
      { id: "rx", pattern: "^ICA.*KUNGSBACKA$", categoryId: "groceries", isRegex: true, priority: 10 },
    ];
    expect(categorize("ICA KUNGSBACKA", rules)).toBe("groceries");
    expect(categorize("ICA OTHER TOWN", rules)).toBeNull();
  });
});

describe("categorizeBatch", () => {
  it("categorizes a batch of transactions", () => {
    const txs = [
      makeTx("1", "ICA SUPERMARKET"),
      makeTx("2", "SL ACCESS"),
      makeTx("3", "UNKNOWN MERCHANT"),
    ];
    const result = categorizeBatch(txs);
    expect(result.get("1")).toBe("groceries");
    expect(result.get("2")).toBe("transport");
    expect(result.get("3")).toBeNull();
  });
});

describe("rule management", () => {
  it("upsertRule adds a new rule", () => {
    const rules = [...DEFAULT_RULES];
    const next = upsertRule(rules, {
      id: "r-new",
      pattern: "NEWMART",
      categoryId: "groceries",
      isRegex: false,
      priority: 10,
    });
    expect(next).toHaveLength(rules.length + 1);
    expect(categorize("NEWMART STORE", next)).toBe("groceries");
  });

  it("upsertRule updates an existing rule", () => {
    const rules = [...DEFAULT_RULES];
    const next = upsertRule(rules, {
      id: "r-ica",
      pattern: "ICABANKEN",
      categoryId: "bank",
      isRegex: false,
      priority: 10,
    });
    expect(next).toHaveLength(rules.length);
    expect(categorize("ICABANKEN", next)).toBe("bank");
  });

  it("removeRule removes a rule", () => {
    const rules = [...DEFAULT_RULES];
    const next = removeRule(rules, "r-ica");
    expect(next).toHaveLength(rules.length - 1);
    expect(categorize("ICA SUPERMARKET", next)).toBeNull();
  });
});
