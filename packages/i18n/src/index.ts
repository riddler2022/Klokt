/**
 * @klokt/i18n
 *
 * i18n runtime for Klokt. en.json is the source of truth;
 * sv.json is human-edited per GLOSSARY.md.
 * No user-facing string is hardcoded — everything goes through t().
 */

import type { Locale } from "@klokt/shared";
import en from "../locales/en.json";
import sv from "../locales/sv.json";

export type Messages = typeof en;

const bundled: Record<Locale, Messages> = { en, sv: sv as Messages };

type MessageTree = { [key: string]: string | MessageTree | string[] };

function resolve(tree: MessageTree, path: string): string | string[] | undefined {
  const parts = path.split(".");
  let node: string | MessageTree | string[] | undefined = tree;
  for (const part of parts) {
    if (node === undefined || typeof node === "string" || Array.isArray(node)) return undefined;
    node = node[part];
  }
  if (typeof node === "string" || Array.isArray(node)) return node;
  return undefined;
}

function interpolate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`,
  );
}

export class I18n {
  private locale: Locale = "en";
  private messages: Messages = en;
  private fallback: Messages = en;

  async init(locale: Locale = "en"): Promise<void> {
    this.locale = locale;
    this.messages = bundled[locale] ?? en;
    this.fallback = en;
  }

  setLocale(locale: Locale): void {
    this.locale = locale;
    this.messages = bundled[locale] ?? en;
  }

  getLocale(): Locale {
    return this.locale;
  }

  /** Translate a key path. Falls back to en if missing in current locale. */
  t(path: string, vars?: Record<string, string | number>): string {
    const value = resolve(this.messages as unknown as MessageTree, path);
    const str = typeof value === "string" ? value : undefined;
    const fallbackValue = str === undefined
      ? resolve(this.fallback as unknown as MessageTree, path)
      : undefined;
    const finalStr = str ?? (typeof fallbackValue === "string" ? fallbackValue : path);
    return vars ? interpolate(finalStr, vars) : finalStr;
  }

  /** Get a list of strings (for arrays in locale files). */
  tl(path: string): string[] {
    const value = resolve(this.messages as unknown as MessageTree, path);
    if (Array.isArray(value)) return value;
    const fallbackValue = resolve(this.fallback as unknown as MessageTree, path);
    if (Array.isArray(fallbackValue)) return fallbackValue;
    return [];
  }
}

/** Shared singleton instance. */
export const i18n = new I18n();

/** Convenience function bound to the singleton. */
export function t(path: string, vars?: Record<string, string | number>): string {
  return i18n.t(path, vars);
}

export { en, sv };
