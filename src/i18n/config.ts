// Lista única de idiomas do site: acrescentar um idioma é uma linha aqui e um arquivo de traduções
export const locales = ['pt-br', 'en'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

// Código BCP 47 usado em <html lang> e em hreflang
export const htmlLang: Record<Locale, string> = {
  'pt-br': 'pt-BR',
  en: 'en',
};

// Código de idioma do Open Graph (og:locale), no formato idioma_TERRITÓRIO
export const ogLocale: Record<Locale, string> = {
  'pt-br': 'pt_BR',
  en: 'en_US',
};

// Rótulo curto do idioma no seletor (igual em todas as páginas)
export const localeLabels: Record<Locale, string> = {
  'pt-br': 'PT',
  en: 'EN',
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && (locales as readonly string[]).includes(value);
}

// Caminho de uma página no idioma pedido; `path` é o caminho sem o prefixo de idioma ("/" na página inicial)
export function localizedPath(lang: Locale, path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `/${lang}${normalized}`;
}
