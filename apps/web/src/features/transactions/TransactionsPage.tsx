import { useI18n } from "../../lib/i18n/I18nProvider";

export function TransactionsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("transactions.title")}</h2>
      <p>{t("transactions.empty")}</p>
    </section>
  );
}
