import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { App } from "./app/App";
import { I18nProvider } from "./lib/i18n/I18nProvider";
import { i18n } from "@klokt/i18n";
import type { Locale } from "@klokt/shared";

const savedLocale = (localStorage.getItem("klokt.locale") as Locale) || "en";

i18n.init(savedLocale).then(() => {
  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <BrowserRouter>
        <I18nProvider initialLocale={savedLocale}>
          <App />
        </I18nProvider>
      </BrowserRouter>
    </React.StrictMode>,
  );
});
