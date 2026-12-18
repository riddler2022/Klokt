import { useI18n } from "../../lib/i18n/I18nProvider";

export function AccountsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("accounts.title")}</h2>
      <p>{t("accounts.empty")}</p>
    </section>
  );
}
