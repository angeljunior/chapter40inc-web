import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { describe, expect, it } from 'vitest';

// Lê o HTML gerado pelo build (o script "pretest" roda o astro build antes)
const distDir = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (file: string) => readFileSync(`${distDir}${file}`, 'utf8');

const pages = [
  {
    file: 'pt-br/index.html',
    lang: 'pt-BR',
    path: '/pt-br/',
    other: '/en/',
    status: 'Em desenvolvimento',
    close: 'Fechar',
    ogLocale: 'pt_BR',
    ogLocaleAlternate: 'en_US',
    // Palavra que só aparece na descrição do idioma da página
    descriptionWord: 'Jogo de gestão',
  },
  {
    file: 'en/index.html',
    lang: 'en',
    path: '/en/',
    other: '/pt-br/',
    status: 'In development',
    close: 'Close',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'pt_BR',
    descriptionWord: 'A management game',
  },
] as const;

// Lista recursiva dos arquivos de dist/, com caminho relativo
function distFiles(dir = ''): string[] {
  return readdirSync(`${distDir}${dir}`, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? distFiles(`${dir}${entry.name}/`) : [`${dir}${entry.name}`],
  );
}

// Todo o CSS publicado: arquivos .css e blocos <style> embutidos no HTML
function allCss(): string {
  return distFiles()
    .map((file) => {
      if (file.endsWith('.css')) return read(file);
      if (file.endsWith('.html')) return (read(file).match(/<style[^>]*>[\s\S]*?<\/style>/g) ?? []).join('\n');
      return '';
    })
    .join('\n');
}

// Arquivo de dist/ que atende a um href absoluto do site ("/en/licenses/" -> "en/licenses/index.html")
function distFileFor(href: string): string {
  const path = href.replace(/^\//, '').split(/[?#]/)[0];
  return path === '' || path.endsWith('/') ? `${path}index.html` : path;
}

// Trecho do HTML de uma seção marcada com data-section
function section(html: string, name: string): string {
  const match = html.match(new RegExp(`<(\\w+)[^>]*data-section="${name}"[^>]*>[\\s\\S]*?<\\/\\1>`));
  expect(match, `section ${name}`).not.toBeNull();
  return match![0];
}

// Miniaturas da galeria: cada <button data-gallery-thumb> com o seu <picture>
function galleryThumbs(html: string): string[] {
  return section(html, 'gallery').match(/<button[^>]*data-gallery-thumb[^>]*>[\s\S]*?<\/button>/g) ?? [];
}

// Versões ampliadas: cada <dialog> da galeria
function galleryDialogs(html: string): string[] {
  return section(html, 'gallery').match(/<dialog[^>]*>[\s\S]*?<\/dialog>/g) ?? [];
}

const altOf = (markup: string) => markup.match(/<img[^>]*\salt="([^"]*)"/)?.[1];

// Confere que o <picture> sai em AVIF/WebP com srcset de várias larguras
function expectOptimizedPicture(markup: string) {
  const sources = markup.match(/<source[^>]*>/g) ?? [];
  expect(sources.length, markup).toBeGreaterThan(0);
  for (const source of sources) {
    expect(source).toMatch(/type="image\/(avif|webp)"/);
    const srcset = source.match(/srcset="([^"]+)"/)?.[1];
    expect(srcset, source).toBeDefined();
    expect(srcset!.split(',').length, srcset).toBeGreaterThan(1);
  }
  const img = markup.match(/<img[^>]*>/)?.[0];
  expect(img).toMatch(/src="\/_astro\/[^"]+\.(webp|avif)"/);
  expect(img).toMatch(/srcset="[^"]+"/);
  expect(img).toMatch(/loading="lazy"/);
}

const sectionOrder = ['header', 'hero', 'premise', 'pillars', 'press', 'gallery', 'footer'];
const pillarLabels = ['FINANCE', 'STAFF', 'MARKET', 'LOBBY', 'ESPIONAGE'];
const fontFamilies = ['Barlow Condensed', 'IBM Plex Sans', 'IBM Plex Mono', 'Playfair Display', 'Newsreader'];

// Conteúdo de <meta property|name="key" content="...">; devolve todos os valores da chave
function metaValues(html: string, key: string): string[] {
  return (html.match(/<meta[^>]*>/g) ?? [])
    .filter((tag) => new RegExp(`(property|name)="${key}"`).test(tag))
    .map((tag) => tag.match(/content="([^"]*)"/)?.[1] ?? '');
}

// href de cada <link rel="..."> com o rel pedido
function linkHrefs(html: string, rel: string): string[] {
  return (html.match(/<link[^>]*>/g) ?? [])
    .filter((tag) => new RegExp(`rel="${rel}"`).test(tag))
    .map((tag) => tag.match(/href="([^"]+)"/)?.[1] ?? '');
}

const siteOrigin = 'https://chapter40inc.com';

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

      it('renders the sections in order', () => {
        const found = [...read(page.file).matchAll(/data-section="([^"]+)"/g)].map((m) => m[1]);
        expect(found).toEqual(sectionOrder);
      });

      it('shows the medallion and the language switcher in the header', () => {
        const header = section(read(page.file), 'header');
        expect(header).toMatch(/<img[^>]*alt="[^"]+"/);
        expect(header).toContain('data-language-switcher');
      });

      it('shows the optimized key art in the hero', () => {
        const hero = section(read(page.file), 'hero');
        const img = hero.match(/<img[^>]*>/)?.[0];
        expect(img).toBeDefined();
        expect(img).toMatch(/alt="[^"]+"/);
        expect(img).toMatch(/src="\/_astro\/[^"]+\.(webp|avif)"/);
      });

      it('keeps the pillar labels in English, in order', () => {
        const pillars = section(read(page.file), 'pillars');
        const positions = pillarLabels.map((label) => pillars.indexOf(`>${label}<`));
        for (const [i, position] of positions.entries()) expect(position, pillarLabels[i]).toBeGreaterThan(-1);
        expect([...positions].sort((a, b) => a - b)).toEqual(positions);
      });

      it('shows the development status in the press clipping', () => {
        expect(section(read(page.file), 'press')).toContain(page.status);
      });

      it('does not promise store, date, price or platform', () => {
        expect(read(page.file)).not.toMatch(
          /wishlist|lista de desejos|steam|pre[cç]o|price|release date|data de lan[cç]amento|plataforma|platform/i,
        );
      });

      it('preloads two existing first-fold fonts', () => {
        const preloads = read(page.file).match(/<link[^>]*rel="preload"[^>]*>/g) ?? [];
        const fonts = preloads.filter((tag) => /as="font"/.test(tag));
        expect(fonts).toHaveLength(2);
        for (const tag of fonts) {
          expect(tag).toMatch(/type="font\/woff2"/);
          expect(tag).toMatch(/crossorigin/);
          const href = tag.match(/href="([^"]+)"/)?.[1];
          expect(existsSync(`${distDir}${distFileFor(href!)}`), href).toBe(true);
        }
      });

      it('has a footer with the copyright and a link to the five font licenses', () => {
        const footer = section(read(page.file), 'footer');
        expect(footer).toContain('© 2026 Chapter 40 Inc.');
        const href = footer.match(/<a[^>]*href="([^"]+)"/)?.[1];
        expect(href).toBeDefined();
        const target = distFileFor(href!);
        expect(existsSync(`${distDir}${target}`), target).toBe(true);
        const licenses = read(target);
        expect(licenses.match(/SIL OPEN FONT LICENSE Version 1\.1/g)).toHaveLength(5);
        for (const family of fontFamilies) expect(licenses).toContain(family);
        expect(licenses).toContain('Barlow Project Authors');
        expect(licenses).toContain('Playfair Display Project Authors');
        expect(licenses).toContain('Newsreader Project Authors');
        expect(licenses.match(/IBM Corp\./g)?.length).toBeGreaterThanOrEqual(2);
      });

      it('shows exactly 3 gallery thumbnails as buttons with alt text', () => {
        const thumbs = galleryThumbs(read(page.file));
        expect(thumbs).toHaveLength(3);
        for (const thumb of thumbs) expect(altOf(thumb)?.trim(), thumb).toBeTruthy();
      });

      it('serves gallery thumbnails and enlarged images as AVIF/WebP with srcset', () => {
        const html = read(page.file);
        for (const thumb of galleryThumbs(html)) expectOptimizedPicture(thumb);
        const dialogs = galleryDialogs(html);
        expect(dialogs).toHaveLength(3);
        for (const dialog of dialogs) expectOptimizedPicture(dialog);
      });

      it('gives each enlarged image a translated close button', () => {
        for (const dialog of galleryDialogs(read(page.file))) {
          expect(dialog).toMatch(new RegExp(`<button[^>]*aria-label="${page.close}"`));
        }
      });

      it('declares Open Graph and Twitter tags in the page language', () => {
        const html = read(page.file);
        const one = (key: string) => {
          const values = metaValues(html, key);
          expect(values, key).toHaveLength(1);
          return values[0];
        };
        const title = one('og:title');
        const description = one('og:description');
        expect(title).toBe(html.match(/<title>([^<]*)<\/title>/)?.[1]);
        expect(description).toContain(page.descriptionWord);
        expect(one('twitter:title')).toBe(title);
        expect(one('twitter:description')).toBe(description);
        expect(one('twitter:card')).toBe('summary_large_image');
        expect(one('og:type')).toBe('website');
        expect(one('og:url')).toBe(`${siteOrigin}${page.path}`);
        expect(one('og:locale')).toBe(page.ogLocale);
        expect(metaValues(html, 'og:locale:alternate')).toEqual([page.ogLocaleAlternate]);
        expect(one('og:image:width')).toBe('1200');
        expect(one('og:image:height')).toBe('630');
        expect(one('og:image:alt').trim()).toBeTruthy();
        expect(one('og:image')).toMatch(new RegExp(`^${siteOrigin}/`));
        expect(one('twitter:image')).toBe(one('og:image'));
      });

      it('points og:image to an existing 1200x630 file in dist/', async () => {
        const image = metaValues(read(page.file), 'og:image')[0];
        const file = `${distDir}${distFileFor(image.slice(siteOrigin.length))}`;
        expect(existsSync(file), file).toBe(true);
        const { width, height } = await sharp(file).metadata();
        expect([width, height]).toEqual([1200, 630]);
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

  it('writes gallery alt text in each language', () => {
    const pt = galleryThumbs(read('pt-br/index.html')).map(altOf);
    const en = galleryThumbs(read('en/index.html')).map(altOf);
    expect(pt).toHaveLength(3);
    for (const [i, alt] of pt.entries()) expect(alt, `image ${i}`).not.toBe(en[i]);
  });

  it('keeps every image file in dist/ at 400 KB or less', () => {
    const images = distFiles().filter((file) => /\.(jpe?g|png|webp|avif|gif)$/i.test(file));
    expect(images.filter((file) => /\.(webp|avif)$/i.test(file)).length).toBeGreaterThanOrEqual(3);
    for (const file of images) {
      expect(statSync(`${distDir}${file}`).size, file).toBeLessThanOrEqual(400 * 1024);
    }
  });

  describe('fonts and styles', () => {
    it('serves 5 or more self-hosted WOFF2 files and no external font service', () => {
      const files = distFiles();
      expect(files.filter((file) => file.endsWith('.woff2')).length).toBeGreaterThanOrEqual(5);
      for (const file of files.filter((f) => /\.(html|css|js)$/.test(f))) {
        expect(read(file), file).not.toMatch(/fonts\.googleapis|fonts\.gstatic/);
      }
    });

    it('declares every @font-face with swap and an existing WOFF2', () => {
      const faces = allCss().match(/@font-face\s*\{[^}]*\}/g) ?? [];
      expect(faces.length).toBeGreaterThanOrEqual(5);
      for (const face of faces) {
        expect(face).toMatch(/font-display:\s*swap/);
        const url = face.match(/url\(["']?([^"')]+\.woff2)["']?\)/)?.[1];
        expect(url, face).toBeDefined();
        expect(existsSync(`${distDir}${distFileFor(url!)}`), url).toBe(true);
      }
      const families = faces.map((face) => face.match(/font-family:\s*["']?([^"';]+)/)?.[1]);
      for (const family of fontFamilies) expect(families).toContain(family);
    });

    it('ships the five OFL texts', () => {
      for (const name of ['barlow-condensed', 'ibm-plex-sans', 'ibm-plex-mono', 'playfair-display', 'newsreader']) {
        const file = `fonts/licenses/${name}-OFL.txt`;
        expect(existsSync(`${distDir}${file}`), file).toBe(true);
        expect(read(file)).toContain('SIL OPEN FONT LICENSE Version 1.1');
      }
    });

    it('defines the GDD palette in tokens.css', () => {
      const tokens = readFileSync(fileURLToPath(new URL('../src/styles/tokens.css', import.meta.url)), 'utf8');
      for (const color of ['#1A1E24', '#F0ECE1', '#B59A5B', '#D4AF37', '#EFE6D0', '#181818']) {
        expect(tokens.toUpperCase()).toContain(color);
      }
    });

    it('has no gradients and no rounded corners', () => {
      const css = allCss();
      expect(css).not.toMatch(/gradient\(/);
      for (const [, value] of css.matchAll(/border(?:-[a-z]+)*-radius:\s*([^;}]+)/g)) {
        expect(value.trim()).toMatch(/^0(px)?$/);
      }
    });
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

  describe('icons, 404 and publishing', () => {
    for (const file of ['pt-br/index.html', 'en/index.html', '404.html']) {
      it(`${file} declares icon and apple-touch-icon pointing to existing files`, () => {
        expect(existsSync(`${distDir}${file}`), file).toBe(true);
        const html = read(file);
        for (const rel of ['icon', 'apple-touch-icon']) {
          const hrefs = linkHrefs(html, rel);
          expect(hrefs.length, rel).toBeGreaterThan(0);
          for (const href of hrefs) {
            expect(href, href).toMatch(/^\//);
            expect(existsSync(`${distDir}${distFileFor(href)}`), href).toBe(true);
          }
        }
      });
    }

    // Medalhão sem fundo da HUD do jogo (512x523, com transparência), no topo e na 404
    for (const file of ['pt-br/index.html', 'en/index.html', '404.html']) {
      it(`${file} shows the transparent medallion_40 with its proportions`, async () => {
        const link = read(file).match(/<a[^>]*class="medallion[^"]*"[^>]*>[\s\S]*?<\/a>/)?.[0];
        expect(link, file).toBeDefined();
        const img = link!.match(/<img[^>]*>/)?.[0];
        expect(img, link).toBeDefined();
        expect(altOf(img!)?.trim(), img).toBeTruthy();
        const width = Number(img!.match(/\swidth="(\d+)"/)?.[1]);
        const height = Number(img!.match(/\sheight="(\d+)"/)?.[1]);
        expect(Math.abs(width / height - 512 / 523), img).toBeLessThan(0.03);
        const urls = [
          img!.match(/\ssrc="([^"]+)"/)?.[1],
          ...(img!.match(/\ssrcset="([^"]+)"/)?.[1] ?? '').split(',').map((entry) => entry.trim().split(/\s+/)[0]),
        ].filter((url): url is string => Boolean(url));
        expect(urls.length, img).toBeGreaterThan(0);
        for (const url of urls) {
          expect(url).toMatch(/^\/_astro\/medallion_40\.[^/]+\.(webp|avif|png)$/);
          const served = sharp(`${distDir}${distFileFor(url)}`);
          expect((await served.metadata()).hasAlpha, url).toBe(true);
          // Canal alfa de fato usado: o fundo continua transparente, não foi achatado
          const { channels } = await served.stats();
          expect(channels[3].min, url).toBe(0);
        }
      });
    }

    it('makes the apple-touch-icon 180x180 and opaque', async () => {
      const href = linkHrefs(read('pt-br/index.html'), 'apple-touch-icon')[0];
      const icon = sharp(`${distDir}${distFileFor(href)}`);
      const { width, height, hasAlpha } = await icon.metadata();
      expect([width, height]).toEqual([180, 180]);
      // O iOS preenche transparência de preto: o ícone precisa vir opaco, sobre a ardósia
      if (hasAlpha) expect((await icon.stats()).channels[3].min).toBe(255);
    });

    // Favicons feitos do medalhão sem fundo: canal alfa presente e com pixel de fato transparente
    async function expectTransparent(image: Buffer, label: string) {
      const icon = sharp(image);
      expect((await icon.metadata()).hasAlpha, label).toBe(true);
      expect((await icon.stats()).channels[3].min, label).toBe(0);
    }

    it('makes icon-192.png 192x192 with a transparent background', async () => {
      const image = readFileSync(`${distDir}icon-192.png`);
      const { width, height } = await sharp(image).metadata();
      expect([width, height]).toEqual([192, 192]);
      await expectTransparent(image, 'icon-192.png');
    });

    it('embeds 16, 32 and 48 px PNGs with a transparent background in favicon.ico', async () => {
      // Cabeçalho ICONDIR (6 bytes) e uma entrada de 16 bytes por imagem: tamanho em +8, posição em +12
      const ico = readFileSync(`${distDir}favicon.ico`);
      expect(ico.readUInt16LE(2)).toBe(1);
      const count = ico.readUInt16LE(4);
      const sizes: number[] = [];
      for (let index = 0; index < count; index++) {
        const entry = 6 + 16 * index;
        const length = ico.readUInt32LE(entry + 8);
        const offset = ico.readUInt32LE(entry + 12);
        const image = ico.subarray(offset, offset + length);
        const { width, height, format } = await sharp(image).metadata();
        expect(format, `image ${index}`).toBe('png');
        expect(width, `image ${index}`).toBe(height);
        sizes.push(width!);
        await expectTransparent(image, `favicon.ico ${width}px`);
      }
      expect(sizes.sort((a, b) => a - b)).toEqual([16, 32, 48]);
    });

    it('has a bilingual 404 page with links to /pt-br/ and /en/ and the site styles', () => {
      const html = read('404.html');
      expect(html).toMatch(/<html[^>]*\slang="en"/);
      expect(html).toMatch(/lang="pt-BR"/);
      expect(html).toMatch(/<a[^>]*href="\/pt-br\/"/);
      expect(html).toMatch(/<a[^>]*href="\/en\/"/);
      // CSS embutido ou por caminho absoluto: o GitHub Pages serve a 404 em qualquer profundidade
      const stylesheets = linkHrefs(html, 'stylesheet');
      for (const href of stylesheets) {
        expect(href).toMatch(/^\//);
        expect(existsSync(`${distDir}${distFileFor(href)}`), href).toBe(true);
      }
      const css = [
        ...(html.match(/<style[^>]*>[\s\S]*?<\/style>/g) ?? []),
        ...stylesheets.map((href) => read(distFileFor(href))),
      ].join('\n');
      expect(css.toUpperCase()).toContain('#1A1E24');
      expect(css).toMatch(/background-color:\s*var\(--color-slate\)/);
      const fontUrls = [...css.matchAll(/url\(["']?([^"')]+\.woff2)["']?\)/g)].map((m) => m[1]);
      expect(fontUrls.length).toBeGreaterThanOrEqual(5);
      for (const url of fontUrls) {
        expect(url).toMatch(/^\//);
        expect(existsSync(`${distDir}${distFileFor(url)}`), url).toBe(true);
      }
    });

    it('publishes CNAME with the custom domain', () => {
      expect(read('CNAME').trim()).toBe('chapter40inc.com');
    });

    it('loads no external script and sets no cookie', () => {
      for (const file of distFiles().filter((f) => /\.(html|js)$/.test(f))) {
        const content = read(file);
        expect(content, file).not.toMatch(/<script[^>]+src="(https?:)?\/\//);
        expect(content, file).not.toContain('document.cookie');
      }
    });

    it('has a GitHub Pages deploy workflow on push to main', () => {
      const workflow = fileURLToPath(new URL('../.github/workflows/deploy.yml', import.meta.url));
      expect(existsSync(workflow)).toBe(true);
      const content = readFileSync(workflow, 'utf8');
      expect(content).toContain('withastro/action');
      expect(content).toContain('actions/deploy-pages');
      expect(content).toMatch(/branches:\s*\[\s*main\s*\]/);
      expect(content).toContain('workflow_dispatch');
    });
  });
});
