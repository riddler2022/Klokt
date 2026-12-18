import { useI18n } from "../../lib/i18n/I18nProvider";

export function GoalsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("goals.title")}</h2>
      <p>{t("goals.empty")}</p>
    </section>
  );
}
