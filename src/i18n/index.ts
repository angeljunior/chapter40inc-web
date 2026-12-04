import type { Locale } from './config';
import { en } from './en';
import { ptBr } from './pt-br';

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  hero: {
    period: string;
  };
  languageSwitcher: {
    label: string;
    // Texto acessível de cada link do seletor, no idioma da página atual
    switchTo: Record<Locale, string>;
  };
}

const dictionaries: Record<Locale, Dictionary> = {
  'pt-br': ptBr,
  en,
};

export function t(lang: Locale): Dictionary {
  return dictionaries[lang];
}
