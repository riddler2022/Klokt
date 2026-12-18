import { useI18n } from "../../lib/i18n/I18nProvider";

export function ConnectBankPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("auth.connectBank")}</h2>
      <p>{t("auth.connectBankHint")}</p>
      <button type="button">{t("auth.connectBank")}</button>
    </section>
  );
}
