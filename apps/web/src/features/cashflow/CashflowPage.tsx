import { useI18n } from "../../lib/i18n/I18nProvider";

export function CashflowPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("cashflow.title")}</h2>
      <p>{t("cashflow.thisMonth")}</p>
    </section>
  );
}
