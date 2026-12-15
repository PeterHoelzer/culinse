import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "de", "es", "fr", "it", "pl", "tr", "nl", "cs", "ru", "pt", "zh", "ja", "id", "vi", "bn"],
  defaultLocale: "en",
  localePrefix: "always",
  // Das Sprach-Cookie nur über https und ohne Mitgabe an fremde Seiten (13.12.2026).
  localeCookie: { secure: true, sameSite: "lax" },
});
