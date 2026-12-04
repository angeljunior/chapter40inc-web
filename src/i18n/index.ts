import type { Locale } from './config';
import { en } from './en';
import { ptBr } from './pt-br';

// Os cinco pilares do dock do jogo; os rótulos ficam em inglês em todos os idiomas
export const pillarIds = ['FINANCE', 'STAFF', 'MARKET', 'LOBBY', 'ESPIONAGE'] as const;

export type PillarId = (typeof pillarIds)[number];

export interface Dictionary {
  meta: {
    title: string;
    description: string;
  };
  header: {
    // Texto alternativo do medalhão, que leva ao início da página
    homeLabel: string;
  };
  hero: {
    imageAlt: string;
    tagline: string;
    period: string;
  };
  premise: {
    title: string;
    paragraphs: string[];
  };
  pillars: {
    title: string;
    // Uma frase por pilar, traduzida
    items: Record<PillarId, string>;
  };
  press: {
    // Nome do jornal fictício do "Plantão da Imprensa"
    masthead: string;
    edition: string;
    statusLabel: string;
    status: string;
    headline: string;
    body: string;
  };
  gallery: {
    title: string;
    // Nome acessível do botão que fecha a imagem ampliada
    close: string;
  };
  footer: {
    copyright: string;
    licensesLink: string;
  };
  licenses: {
    title: string;
    intro: string;
    backHome: string;
  };
  notFound: {
    // Página 404, que mostra todos os idiomas lado a lado
    title: string;
    message: string;
    // Texto do link para a página inicial neste idioma
    homeLink: string;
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
