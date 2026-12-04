import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// Lê o HTML gerado pelo build (o script "pretest" roda o astro build antes)
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file: string) => readFileSync(`${distDir}${file}`, 'utf8');

const pages = [
  { file: 'pt-br/index.html', lang: 'pt-BR', path: '/pt-br/', other: '/en/' },
  { file: 'en/index.html', lang: 'en', path: '/en/', other: '/pt-br/' },
] as const;

// Extrai os <link rel="alternate" hreflang> como mapa hreflang -> href
function alternates(html: string): Record<string, string> {
  const result: Record<string, string> = {};
  for (const tag of html.match(/<link[^>]*hreflang=[^>]*>/g) ?? []) {
    const lang = tag.match(/hreflang="([^"]+)"/)?.[1];
    const href = tag.match(/href="([^"]+)"/)?.[1];
    if (lang && href) result[lang] = href;
  }
  return result;
}

describe('dist output', () => {
  it('generates root, pt-br and en pages', () => {
    for (const file of ['index.html', 'pt-br/index.html', 'en/index.html']) {
      expect(existsSync(`${distDir}${file}`), file).toBe(true);
    }
  });

  for (const page of pages) {
    describe(page.path, () => {
      it(`declares lang="${page.lang}"`, () => {
        expect(read(page.file)).toMatch(new RegExp(`<html[^>]*\\slang="${page.lang}"`));
      });

      it('declares hreflang pt-BR, en and x-default pointing to /en/', () => {
        const links = alternates(read(page.file));
        expect(Object.keys(links).sort()).toEqual(['en', 'pt-BR', 'x-default']);
        expect(links['pt-BR']).toMatch(/\/pt-br\/$/);
        expect(links.en).toMatch(/\/en\/$/);
        expect(links['x-default']).toMatch(/\/en\/$/);
      });

      it('has a language switcher pointing to the same page in the other language', () => {
        const html = read(page.file);
        const switcher = html.match(/<nav[^>]*data-language-switcher[^>]*>[\s\S]*?<\/nav>/)?.[0];
        expect(switcher).toBeDefined();
        expect(switcher).toContain(`href="${page.other}"`);
      });
    });
  }

  it('shows the period label in each language only', () => {
    const pt = read('pt-br/index.html');
    const en = read('en/index.html');
    expect(pt).toContain('MAR 1986 — DEZ 2026');
    expect(pt).not.toContain('DEC 2026');
    expect(en).toContain('MAR 1986 — DEC 2026');
    expect(en).not.toContain('DEZ 2026');
  });

  describe('root page', () => {
    it('shows links to /pt-br/ and /en/ without JavaScript', () => {
      // Remove scripts e noscript: os links precisam estar no HTML visível
      const visible = read('index.html')
        .replace(/<script[\s\S]*?<\/script>/g, '')
        .replace(/<noscript[\s\S]*?<\/noscript>/g, '');
      expect(visible).toMatch(/<a[^>]*href="\/pt-br\/"/);
      expect(visible).toMatch(/<a[^>]*href="\/en\/"/);
    });

    it('redirects pt* browsers to /pt-br/ and the rest to /en/', () => {
      const script = read('index.html').match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1];
      expect(script).toBeDefined();
      const redirect = (language: string, languages: string[] = [language]) => {
        const location = { href: '', replace(url: string) { this.href = url; } };
        const navigator = { language, languages };
        new Function('navigator', 'location', script!)(navigator, location);
        return location.href;
      };
      expect(redirect('pt-BR')).toBe('/pt-br/');
      expect(redirect('pt')).toBe('/pt-br/');
      expect(redirect('pt-PT')).toBe('/pt-br/');
      expect(redirect('en-US')).toBe('/en/');
      expect(redirect('es-ES')).toBe('/en/');
      expect(redirect('')).toBe('/en/');
    });
  });
});
