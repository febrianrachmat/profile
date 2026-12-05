/**
 * Content in `content.ts` is stored bilingually (EN / ID). The redesigned site
 * renders English on the server; the Indonesian strings are kept so a language
 * switch can be reintroduced without rewriting content.
 */
export type Locale = "en" | "id";

export type LocalizedString = Record<Locale, string>;

export function t(value: LocalizedString, locale: Locale = "en"): string {
  return value[locale];
}
