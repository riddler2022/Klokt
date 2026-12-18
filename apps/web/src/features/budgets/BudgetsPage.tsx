import { useI18n } from "../../lib/i18n/I18nProvider";

export function BudgetsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("budgets.title")}</h2>
      <p>{t("budgets.empty")}</p>
    </section>
  );
}
