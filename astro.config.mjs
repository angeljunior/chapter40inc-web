// @ts-check
import { defineConfig } from 'astro/config';
import { defaultLocale, locales } from './src/i18n/config.ts';

export default defineConfig({
  site: 'https://chapter40inc.com',
  output: 'static',
  i18n: {
    locales: [...locales],
    defaultLocale,
    routing: {
      // Todos os idiomas ficam com prefixo (/pt-br/, /en/); a raiz é a página que escolhe o idioma
      prefixDefaultLocale: true,
      redirectToDefaultLocale: false,
    },
  },
});
