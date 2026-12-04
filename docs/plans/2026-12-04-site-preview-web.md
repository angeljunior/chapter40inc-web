# Chapter 40 Inc.: página de prévia do site — plano web

**Spec:** `docs/specs/2026-12-04-site-preview-design.md`
**Objetivo:** página de prévia em `/pt-br/` e `/en/`, com o visual do jogo, pronta para o GitHub Pages em `chapter40inc.com`.
**Repositório:** `/CBS/Chapter40Inc/web`. Papel dev: `dev-nextjs`, o papel mais próximo, porque a stack é Astro + TypeScript e ainda não há `systems/` próprio.
**Branch:** `feat/site-preview`

**Fontes dos assets (projeto do jogo, só leitura):**
- Fontes: `/mnt/d/Chapter40Inc/assets/fonts/primary` e licenças em `/mnt/d/Chapter40Inc/assets/fonts/licenses`.
- Imagens: `/mnt/d/Chapter40Inc/assets/branding/{menu_bg.jpg,loading_bg.jpg,boot_splash.png,icon_512.png}`.
- Nunca copiar `assets/branding/source`.

**Ferramentas e testes:**
- Comandos: `npm run build`, `npm test` (Vitest), `npm run check` (`astro check`).
- `tests/dist.test.ts` lê o HTML de `dist/` e só roda depois do build. Por isso `npm test` roda `astro build` antes do Vitest, via script `pretest`.

## Task 1: Projeto Astro com rotas por idioma

- **Arquivos:**
  - criar `package.json`, `astro.config.mjs`, `tsconfig.json`, `.gitignore`, `vitest.config.ts`;
  - criar `src/i18n/{config.ts,pt-br.ts,en.ts,index.ts}`;
  - criar `src/layouts/BaseLayout.astro`, `src/pages/index.astro`, `src/pages/[lang]/index.astro`;
  - criar `tests/i18n.test.ts` e `tests/dist.test.ts`.
- **Teste (escrito antes do código):**
  - `tests/i18n.test.ts` afirma:
    - os dicionários pt-br e en têm exatamente as mesmas chaves e nenhum valor vazio;
    - `t('pt-br')` traz `MAR 1986 — DEZ 2026` e `t('en')` traz `MAR 1986 — DEC 2026`.
  - `tests/dist.test.ts` afirma:
    - existem `dist/index.html`, `dist/pt-br/index.html` e `dist/en/index.html`;
    - os `lang` são `pt-BR` e `en`;
    - há três `hreflang` (`pt-BR`, `en` e `x-default`, com o `x-default` em `/en/`);
    - a raiz tem os links `/pt-br/` e `/en/` dentro de `<noscript>` ou visíveis sem JS;
    - o script da raiz manda `pt*` para `/pt-br/` e o resto para `/en/`.
- **Implementação:**
  - Astro em saída estática, com `site: 'https://chapter40inc.com'` e `i18n` configurado para `locales: ['pt-br','en']` e `defaultLocale: 'en'`.
  - `getStaticPaths` gera as duas línguas.
  - Contrato `t(lang: Locale): Dictionary`, onde `Locale = 'pt-br' | 'en'` vem de `src/i18n/config.ts`, que é a lista única de idiomas.
  - A raiz é uma página mínima com `navigator.language` e dois links visíveis.
  - O `BaseLayout` recebe `lang`, `title`, `description` e `path`, e emite `lang` e `hreflang`.
  - O seletor de idioma aponta para o mesmo caminho no outro idioma.
- **Verificação:** `npm ci && npm test && npm run check`. Esperado: tudo verde e os três HTML em `dist/`.
- **Cobre:** CA-1, CA-2, CA-3, CA-4, CA-5, CA-6 (RT-1 a RT-8)

## Task 2: Visual do jogo — fontes, cores e seções

- **Arquivos:**
  - criar `scripts/build-fonts.sh`, que converte as cinco famílias para WOFF2 com `pyftsubset` (subset latino com acentos, pesos fixos nas variáveis) e grava em `public/fonts/`;
  - criar `public/fonts/licenses/*.txt`, as 5 OFL;
  - criar `src/styles/{tokens.css,global.css}`;
  - criar os componentes `src/components/{SiteHeader,Hero,Premise,Pillars,PressClipping,SiteFooter}.astro`;
  - criar `src/pages/licenses.astro` ou um `public/fonts/licenses/index.html`, à escolha do construtor;
  - acrescentar os textos aos dicionários.
- **Teste (escrito antes do código):** `tests/dist.test.ts` ganha:
  - as seções na ordem `header, hero, premise, pillars, press, gallery-slot, footer` (por `data-section`);
  - 5 ou mais `.woff2` em `dist/` e nenhuma URL de `fonts.googleapis`/`gstatic`;
  - `tokens.css` com `#1A1E24`, `#F0ECE1`, `#B59A5B`, `#D4AF37`, `#EFE6D0` e `#181818`;
  - `grep` negativo para `steam|wishlist|lista de desejos|preço|price|release date|data de lançamento|plataforma|platform`;
  - "Em desenvolvimento" e "In development" no recorte;
  - o rodapé com "© 2026 Chapter 40 Inc." e um link que leva às 5 licenças;
  - os rótulos dos pilares em inglês nos dois idiomas.
- **Implementação:**
  - Paleta e pilha tipográfica do GDD em variáveis CSS.
  - Peso máximo de 500 em texto miúdo; negrito só em títulos.
  - Sem `border-radius` aparente e sem gradiente.
  - Pilares em grid: uma coluna até 1023 px e cinco colunas a partir de 1024 px.
  - `font-display: swap` com `preload` das duas fontes da primeira dobra.
  - O hero usa `loading_bg.jpg` por `astro:assets`.
- **Verificação:** `bash scripts/build-fonts.sh && npm test && npm run check`. Esperado: verde. Conferência visual a 375 px e a 1280 px na demonstração.
- **Cobre:** CA-7, CA-8, CA-9, CA-10, CA-11, CA-12, CA-17, CA-18 (RT-9 a RT-17, RT-24 a RT-27)

## Task 3: Galeria por arquivo de dados, com ampliação acessível

- **Arquivos:**
  - criar `src/assets/gallery/{menu_bg.jpg,loading_bg.jpg,boot_splash.png}`;
  - criar `src/data/gallery.ts`, com a lista `{ file, alt: Record<Locale,string> }`;
  - criar `src/components/Gallery.astro`, com o script de ampliação usando `<dialog>`.
- **Teste (escrito antes do código):** `tests/dist.test.ts` ganha:
  - exatamente 3 miniaturas na galeria, com `alt` não vazio e diferente entre pt-br e en;
  - imagens da galeria em WebP ou AVIF com `srcset`;
  - nenhum arquivo de imagem em `dist/` acima de 400 KB.
  - `tests/gallery.test.ts` afirma que cada entrada de `gallery.ts` tem `alt` para todos os `Locale` de `config.ts`.
- **Implementação:**
  - O `<Picture>` do Astro gera AVIF/WebP com larguras responsivas.
  - As miniaturas são `<button>` focáveis.
  - O `<dialog>` abre com `Enter`/clique e fecha com `Esc`, e o foco volta à miniatura de origem.
  - Contorno de foco dourado.
- **Verificação:** `npm test && npm run check`. Esperado: verde. Na demonstração, RT-20 e RT-21 pelo teclado.
- **Cobre:** CA-13, CA-14, CA-15, CA-16 (RT-18 a RT-23)

## Task 4: Prévia de link, favicon, 404, domínio e publicação

- **Arquivos:**
  - criar `public/CNAME` com `chapter40inc.com`;
  - criar `public/og/og-1200x630.jpg`, recortado de `loading_bg.jpg`;
  - criar `public/{favicon.ico,favicon.svg|png,apple-touch-icon.png}`, feitos de `icon_512.png`;
  - criar `src/pages/404.astro`;
  - criar `.github/workflows/deploy.yml`, com `withastro/action` e `actions/deploy-pages`;
  - criar `README.md`;
  - alterar `BaseLayout.astro` para incluir OG, Twitter e ícones.
- **Teste (escrito antes do código):** `tests/dist.test.ts` ganha:
  - as 7 tags OG/Twitter em pt-br e en, no idioma da página, com imagem absoluta `https://chapter40inc.com/...` que existe em `dist/` e mede 1200×630 (lendo o cabeçalho do JPEG com `image-size` ou `sharp`, que já vem com o Astro);
  - `rel="icon"` e `rel="apple-touch-icon"` nas três páginas, apontando para arquivos existentes;
  - `dist/404.html` com os links `/pt-br/` e `/en/`;
  - `dist/CNAME` igual a `chapter40inc.com`;
  - nenhum `<script src="http...">` externo nem `document.cookie` no `dist/`.
- **Implementação:**
  - O workflow roda em push na `main` e em `workflow_dispatch`.
  - O README traz:
    - como rodar (`npm ci`, `npm run dev`, `npm test`);
    - como acrescentar um idioma e uma imagem na galeria;
    - os passos manuais do dono: registros `A`/`AAAA`/`CNAME` da seção 5 da spec, verificação do domínio, Pages com origem em GitHub Actions e "Enforce HTTPS".
- **Verificação:** `npm test && npm run check`. Esperado: verde. Depois, a demonstração em Docker (RT-35, RT-39, RT-41).
- **Cobre:** CA-19, CA-23, CA-24, CA-25 (RT-28 a RT-30, RT-35 a RT-41). Prepara CA-20 a CA-22 e CA-26.

## Cobertura

| Critério | Task | Teste da rotina |
|---|---|---|
| CA-1 | Task 1 | RT-1, RT-35 |
| CA-2 | Task 1 | RT-2 |
| CA-3 | Task 1 | RT-3, RT-4 |
| CA-4 | Task 1 | RT-5 |
| CA-5 | Task 1 | RT-6 |
| CA-6 | Task 1 (estrutura), Task 2 (textos) | RT-7, RT-8 |
| CA-7 | Task 2 | RT-9, RT-35 |
| CA-8 | Task 2 | RT-10, RT-11 |
| CA-9 | Task 2 | RT-12, RT-13 |
| CA-10 | Task 2 | RT-13, RT-14 |
| CA-11 | Task 2 | RT-15 |
| CA-12 | Task 2 | RT-16, RT-17 |
| CA-13 | Task 3 | RT-18 |
| CA-14 | Task 3 | RT-19 |
| CA-15 | Task 3 | RT-20, RT-21 |
| CA-16 | Task 3 | RT-22, RT-23 |
| CA-17 | Task 2 | RT-24, RT-25 |
| CA-18 | Task 2 | RT-26, RT-27 |
| CA-19 | Task 4 | RT-28, RT-29, RT-30 |
| CA-20 | Task 4 (workflow) | RT-31: pendente do dono (merge na `main` e Pages ativado) |
| CA-21 | Task 4 (CNAME, README) | RT-32, RT-33: pendente do dono (DNS e verificação) |
| CA-22 | Task 4 (README) | RT-34: pendente do dono (DNS) |
| CA-23 | Task 4 | RT-36, RT-37 |
| CA-24 | Task 4 | RT-38, RT-39 |
| CA-25 | Task 4 | RT-40, RT-41 |
| CA-26 | Task 4 | RT-42, RT-43: pendente do dono (DNS e verificação) |
