# Chapter 40 Inc. — site

Site público de prévia do jogo **Chapter 40 Inc.**, publicado em
[chapter40inc.com](https://chapter40inc.com). Apresenta o jogo em português (`/pt-br/`) e
em inglês (`/en/`), com o visual do jogo: abertura com a arte do logotipo, premissa, os
cinco pilares, o "Plantão da Imprensa" com o estado do desenvolvimento e uma galeria de
imagens. A raiz (`/`) manda o visitante para o idioma do navegador.

O site é HTML estático gerado com [Astro](https://astro.build), sem servidor, banco,
cookies nem scripts de terceiros, e é publicado no GitHub Pages por GitHub Actions a cada
push na `main`.

## Como rodar

```bash
npm ci            # instala as dependências pelo package-lock.json
npm run dev       # servidor de desenvolvimento em http://localhost:4321
npm test          # gera o build (dist/) e roda os testes do Vitest sobre ele
npm run check     # verificação de tipos do Astro
npm run build     # só o build, em dist/
```

Arquivos gerados a partir dos arquivos do jogo, já versionados em `public/` (só é preciso
rodar de novo quando a origem mudar):

```bash
bash scripts/build-fonts.sh       # fontes WOFF2 e licenças OFL em public/fonts/
node scripts/build-images.mjs     # prévia de link (public/og/) e favicons em public/
```

O `build-fonts.sh` lê de `FONTS_SRC` (padrão `/mnt/d/Chapter40Inc/assets/fonts`) e precisa
do `fonttools` do Python. O `build-images.mjs` lê a imagem de prévia de `BRANDING_SRC` (padrão
`/mnt/d/Chapter40Inc/assets/branding`) e faz os favicons do medalhão sem fundo já versionado em
`src/assets/medallion_40.png` (transparentes; só o `apple-touch-icon.png` sai sobre fundo ardósia
opaco); usa o `sharp`, que vem com o Astro. Os masters das pastas `source/` nunca entram neste
repositório.

### Versão do Node e do Astro

O Astro está fixado em `7.4.1` porque o Node da máquina de desenvolvimento é o `22.22.1`,
abaixo do mínimo das versões seguintes. Para atualizar: instalar o Node `22.23.4` ou mais
novo e então rodar `npm i astro@latest`, seguido de `npm test` e `npm run check`. A
publicação usa Node 22 (`.github/workflows/deploy.yml`).

## Estrutura

- `src/pages/` — páginas: a raiz que escolhe o idioma, `[lang]/` (página inicial e
  licenças das fontes, uma por idioma) e a `404.astro`.
- `src/i18n/` — idiomas (`config.ts`) e um dicionário de textos por idioma.
- `src/components/` — seções da página; `src/layouts/BaseLayout.astro` traz o `<head>`
  (idioma, `hreflang`, Open Graph, Twitter Card e ícones).
- `src/styles/` — paleta (`tokens.css`) e estilos globais com as fontes.
- `src/assets/` e `src/data/gallery.ts` — imagens otimizadas pelo Astro e a lista da galeria.
- `public/` — arquivos servidos como estão: fontes, ícones, imagem de prévia e `CNAME`.
- `tests/` — testes do Vitest; `dist.test.ts` confere o HTML gerado em `dist/`.

## Como acrescentar um idioma

1. Em `src/i18n/config.ts`, incluir o código do idioma em `locales` (por exemplo `'es'`) e
   preencher `htmlLang`, `ogLocale` e `localeLabels` para ele.
2. Criar o dicionário em `src/i18n/<idioma>.ts`, com as mesmas chaves de `en.ts` (o tipo
   `Dictionary` acusa a chave que faltar), e registrá-lo em `dictionaries`, em
   `src/i18n/index.ts`.
3. Em `src/data/gallery.ts`, acrescentar o texto alternativo de cada imagem no novo idioma.
4. Rodar `npm test` e `npm run check`. As rotas (`/<idioma>/`), o seletor de idioma, os
   `hreflang` e a página 404 passam a incluir o idioma sozinhos.

## Como acrescentar uma imagem na galeria

1. Copiar a imagem para `src/assets/gallery/`. Só imagens sem a HUD do jogo.
2. Em `src/data/gallery.ts`, importar o arquivo e incluir uma entrada na lista `gallery`,
   na posição em que deve aparecer, com o texto alternativo de cada idioma.
3. Rodar `npm test`. O Astro gera as versões AVIF/WebP em vários tamanhos.

## Publicação e domínio: passos manuais do dono

O workflow `.github/workflows/deploy.yml` publica o site a cada push na `main` (ou pelo
botão "Run workflow" na aba Actions). O arquivo `public/CNAME` já leva o domínio
`chapter40inc.com`. Os passos abaixo são feitos uma vez, fora do repositório.

### 1. Ativar o GitHub Pages

No repositório, em **Settings > Pages**:

1. Em **Build and deployment > Source**, escolher **GitHub Actions**.
2. Fazer o merge na `main` (ou rodar o workflow pela aba Actions) e conferir que a execução
   termina com sucesso.

### 2. Verificar o domínio na conta do GitHub

A verificação impede que outra conta do GitHub use o domínio. Em **Settings (da conta) >
Pages > Add a domain**, informar `chapter40inc.com`. O GitHub mostra um registro `TXT`
(nome no formato `_github-pages-challenge-angeljunior`) para criar no DNS. Depois de criado,
clicar em **Verify**.

Fonte: [GitHub Docs — Verifying your custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).

### 3. Registros de DNS no registrador

| Nome | Tipo | Valor |
|---|---|---|
| `@` (apex `chapter40inc.com`) | `A` | `185.199.108.153` |
| `@` | `A` | `185.199.109.153` |
| `@` | `A` | `185.199.110.153` |
| `@` | `A` | `185.199.111.153` |
| `@` | `AAAA` | `2606:50c0:8000::153` |
| `@` | `AAAA` | `2606:50c0:8001::153` |
| `@` | `AAAA` | `2606:50c0:8002::153` |
| `@` | `AAAA` | `2606:50c0:8003::153` |
| `www` | `CNAME` | `angeljunior.github.io` |

Remover registros `A`, `AAAA` ou `CNAME` antigos desses nomes que apontem para outro lugar.
A propagação pode levar até 24 horas. Para conferir: `dig +short chapter40inc.com A`
deve devolver os quatro IPs acima.

Fonte: [GitHub Docs — Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).

### 4. Domínio personalizado e HTTPS

No repositório, em **Settings > Pages**:

1. Em **Custom domain**, informar `chapter40inc.com` e salvar. O GitHub confere o DNS; o
   `www.chapter40inc.com` passa a redirecionar para o apex.
2. Quando o certificado sair (pode levar alguns minutos depois de o DNS propagar), marcar
   **Enforce HTTPS**.

Para conferir: `curl -sI https://chapter40inc.com/pt-br/` responde `200`, e
`curl -sI http://chapter40inc.com/` responde `301` para `https://chapter40inc.com/`.
