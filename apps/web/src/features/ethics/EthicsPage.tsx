import { useI18n } from "../../lib/i18n/I18nProvider";

export function EthicsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("ethics.title")}</h2>
      <p>{t("ethics.comingSoon")}</p>
    </section>
  );
}
