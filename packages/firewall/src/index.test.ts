import { describe, it, expect } from "vitest";
import {
  applyFirewall,
  applyFirewallBatch,
  detectSensitiveFromDescriptor,
  isSensitiveCategory,
  shouldExcludeFromStorage,
} from "./index";
import type { Transaction } from "@klokt/shared";

function makeTx(overrides: Partial<Transaction>): Transaction {
  return {
    id: "tx-1",
    providerTransactionId: "prov-1",
    accountId: "acc-1",
    amount: -100,
    currency: "SEK",
    descriptor: "ICA SUPERMARKET",
    date: "2026-01-15",
    categoryId: "groceries",
    isSensitive: false,
    merchantId: null,
    ...overrides,
  };
}

describe("isSensitiveCategory", () => {
  it("returns true for known sensitive category IDs", () => {
    expect(isSensitiveCategory("union-dues")).toBe(true);
    expect(isSensitiveCategory("political-donations")).toBe(true);
    expect(isSensitiveCategory("religious-donations")).toBe(true);
    expect(isSensitiveCategory("health-pharmacy")).toBe(true);
    expect(isSensitiveCategory("health-clinic")).toBe(true);
  });

  it("returns false for non-sensitive categories", () => {
    expect(isSensitiveCategory("groceries")).toBe(false);
    expect(isSensitiveCategory("restaurant")).toBe(false);
    expect(isSensitiveCategory(null)).toBe(false);
  });
});

describe("detectSensitiveFromDescriptor", () => {
  it("detects union dues descriptors", () => {
    expect(detectSensitiveFromDescriptor("FACKFÖRBUNDET AVGIFT")).toBe("union-dues");
  });

  it("detects pharmacy descriptors", () => {
    expect(detectSensitiveFromDescriptor("APOTEKET HJÄRTAT")).toBe("health-pharmacy");
  });

  it("detects church descriptors", () => {
    expect(detectSensitiveFromDescriptor("SVENSKA KYRKAN")) .toBe("religious-donations");
  });

  it("returns null for normal descriptors", () => {
    expect(detectSensitiveFromDescriptor("ICA SUPERMARKET")).toBeNull();
    expect(detectSensitiveFromDescriptor("SL ACCESS")).toBeNull();
  });
});

describe("applyFirewall", () => {
  it("sanitizes a sensitive transaction by category", () => {
    const tx = makeTx({ categoryId: "union-dues", descriptor: "FACKAVGIFT" });
    const result = applyFirewall(tx);
    expect(result.isSensitive).toBe(true);
    expect(result.descriptor).toBe("[sensitive transaction]");
    expect(result.merchantId).toBeNull();
  });

  it("sanitizes a sensitive transaction by descriptor keyword", () => {
    const tx = makeTx({ categoryId: "other", descriptor: "APOTEKET AB" });
    const result = applyFirewall(tx);
    expect(result.isSensitive).toBe(true);
    expect(result.descriptor).toBe("[sensitive transaction]");
    expect(result.categoryId).toBe("health-pharmacy");
  });

  it("passes through non-sensitive transactions unchanged", () => {
    const tx = makeTx({ descriptor: "ICA SUPERMARKET", categoryId: "groceries" });
    const result = applyFirewall(tx);
    expect(result.isSensitive).toBe(false);
    expect(result.descriptor).toBe("ICA SUPERMARKET");
  });

  it("shouldExcludeFromStorage returns true for sensitive transactions", () => {
    const tx = makeTx({ categoryId: "union-dues" });
    const result = applyFirewall(tx);
    expect(shouldExcludeFromStorage(result)).toBe(true);
  });
});

describe("applyFirewallBatch", () => {
  it("processes a batch with mixed sensitive and normal transactions", () => {
    const txs = [
      makeTx({ id: "1", descriptor: "ICA SUPERMARKET", categoryId: "groceries" }),
      makeTx({ id: "2", descriptor: "FACKFÖRBUNDET", categoryId: "other" }),
      makeTx({ id: "3", descriptor: "SL ACCESS", categoryId: "transport" }),
    ];
    const result = applyFirewallBatch(txs);
    expect(result[0]!.isSensitive).toBe(false);
    expect(result[1]!.isSensitive).toBe(true);
    expect(result[2]!.isSensitive).toBe(false);
  });
});
