/**
 * @klokt/bank-client
 *
 * Provider-agnostic bank connectivity interface.
 * The aggregator (Enable Banking, Yapily Connect, etc.) is swappable
 * without touching feature code. Implementations live in apps/api/src/providers/.
 *
 * The interface is re-exported here for convenience; the canonical
 * definition lives in @klokt/shared.
 */

export type {
  BankAccount,
  Transaction,
  ConsentStatus,
  BankProvider,
} from "@klokt/shared";

/**
 * Registry for bank provider implementations.
 * Populated at app startup with the configured aggregator adapter.
 */
const registry = new Map<string, import("@klokt/shared").BankProvider>();

export function registerProvider(provider: import("@klokt/shared").BankProvider): void {
  registry.set(provider.id, provider);
}

export function getProvider(id: string): import("@klokt/shared").BankProvider | undefined {
  return registry.get(id);
}

export function listProviders(): import("@klokt/shared").BankProvider[] {
  return [...registry.values()];
}

export function getDefaultProvider(): import("@klokt/shared").BankProvider | undefined {
  return registry.values().next().value;
}
