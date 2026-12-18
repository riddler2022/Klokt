import { useI18n } from "../../lib/i18n/I18nProvider";

export function SubscriptionsPage() {
  const { t } = useI18n();
  return (
    <section>
      <h2>{t("subscriptions.title")}</h2>
      <p>{t("subscriptions.empty")}</p>
    </section>
  );
}
