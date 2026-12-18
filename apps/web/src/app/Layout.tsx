import { Outlet, NavLink } from "react-router-dom";
import { useI18n } from "../lib/i18n/I18nProvider";

const NAV_ITEMS = [
  { to: "/accounts", key: "nav.accounts" },
  { to: "/transactions", key: "nav.transactions" },
  { to: "/budgets", key: "nav.budgets" },
  { to: "/subscriptions", key: "nav.subscriptions" },
  { to: "/goals", key: "nav.goals" },
  { to: "/cashflow", key: "nav.cashflow" },
  { to: "/ethics", key: "nav.ethics" },
  { to: "/settings", key: "nav.settings" },
] as const;

export function Layout() {
  const { t, locale, setLocale } = useI18n();

  return (
    <div className="app-layout">
      <header className="app-header">
        <h1>{t("meta.appName")}</h1>
        <nav className="lang-switch" aria-label={t("common.settings")}>
          <button
            type="button"
            aria-pressed={locale === "sv"}
            onClick={() => setLocale("sv")}
          >
            SV
          </button>
          <button
            type="button"
            aria-pressed={locale === "en"}
            onClick={() => setLocale("en")}
          >
            EN
          </button>
        </nav>
      </header>
      <nav className="app-nav" aria-label={t("meta.appName")}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            {t(item.key)}
          </NavLink>
        ))}
      </nav>
      <main className="app-main">
        <Outlet />
      </main>
    </div>
  );
}
