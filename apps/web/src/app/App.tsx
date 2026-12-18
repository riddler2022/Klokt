import { Routes, Route, Navigate } from "react-router-dom";
import { useI18n } from "../lib/i18n/I18nProvider";
import { Layout } from "./Layout";
import { AccountsPage } from "../features/accounts/AccountsPage";
import { TransactionsPage } from "../features/transactions/TransactionsPage";
import { BudgetsPage } from "../features/budgets/BudgetsPage";
import { SubscriptionsPage } from "../features/subscriptions/SubscriptionsPage";
import { GoalsPage } from "../features/goals/GoalsPage";
import { CashflowPage } from "../features/cashflow/CashflowPage";
import { EthicsPage } from "../features/ethics/EthicsPage";
import { SettingsPage } from "../features/settings/SettingsPage";
import { ConnectBankPage } from "../features/auth/ConnectBankPage";

export function App() {
  const { t } = useI18n();

  return (
    <Routes>
      <Route path="/connect" element={<ConnectBankPage />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Navigate to="/accounts" replace />} />
        <Route path="/accounts" element={<AccountsPage />} />
        <Route path="/transactions" element={<TransactionsPage />} />
        <Route path="/budgets" element={<BudgetsPage />} />
        <Route path="/subscriptions" element={<SubscriptionsPage />} />
        <Route path="/goals" element={<GoalsPage />} />
        <Route path="/cashflow" element={<CashflowPage />} />
        <Route path="/ethics" element={<EthicsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
    </Routes>
  );
}
