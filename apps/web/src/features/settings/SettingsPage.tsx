import { useI18n } from "../../lib/i18n/I18nProvider";

export function SettingsPage() {
  const { t, locale, setLocale } = useI18n();
  return (
    <section>
      <h2>{t("settings.title")}</h2>
      <div>
        <label>{t("settings.language")}</label>
        <select value={locale} onChange={(e) => setLocale(e.target.value as "en" | "sv")}>
          <option value="en">English</option>
          <option value="sv">Svenska</option>
        </select>
      </div>
      <p>{t("settings.euOnly")}</p>
    </section>
  );
}
