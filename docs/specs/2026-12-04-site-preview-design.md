# Site do Chapter 40 Inc. — página de prévia (fatia 1)

- **Data:** 2026-12-04
- **Repositório:** `chapter40inc-web` (público), branch `feat/site-preview`
- **Publicação:** GitHub Pages, domínio `chapter40inc.com`
- **Status:** rascunho para revisão da Qualidade de Produto

## 1. Intenção

O Chapter 40 Inc. ainda não tem página na Steam nem data de lançamento. O dono quer um
site público que sirva de **prévia de divulgação** do jogo: apresentar o que ele é, mostrar
algumas imagens (por enquanto sem a HUD) e deixar o domínio `chapter40inc.com` no ar. Mais
adiante o site vai abrigar um **blog para o devlog** do projeto, que o dono ainda vai
preparar.

O site deve ser **multilíngue** e seguir os **critérios visuais do jogo**, definidos no
GDD (`D:\Chapter40Inc\CLAUDE.md`, seções 2.1 e 6).

## 2. Necessidade real

- **Quem visita:** alguém que ouviu falar do jogo (post, conversa, link no perfil do
  estúdio) e quer saber do que se trata; também imprensa e criadores que procuram material.
- **Em que momento:** antes de existir loja. Hoje não há nenhum endereço oficial para onde
  apontar quem pergunta pelo jogo.
- **O que muda:** passa a existir um endereço oficial, com a cara do jogo, que explica a
  premissa em poucos segundos, no idioma de quem visita.

## 3. Objetivos, não-objetivos e anti-objetivos

**Objetivos**

- Página única de apresentação em `chapter40inc.com`, em português do Brasil e inglês.
- Comunicar a premissa: de 1986 a 2026, de uma empresa média a uma holding, entre inflação,
  lobby, espionagem e escândalo.
- Galeria com as imagens disponíveis, fácil de ampliar quando houver capturas novas.
- Estrutura pronta para acrescentar idiomas e, na fatia 2, o blog.

**Não-objetivos (fora desta fatia)**

- Blog/devlog (fatia 2).
- Botão de lista de desejos da Steam, data de lançamento ou preço: não existem ainda.
- Newsletter, formulário de contato, contas, comentários.
- Analytics e cookies.
- Outros idiomas além de pt-BR e en.

**Anti-objetivos (falharia mesmo "funcionando")**

- Cara de template SaaS genérico (hero com gradiente, cards arredondados, ilustrações
  flat): o GDD proíbe essa estética.
- Excesso de ornamento vitoriano (rebites pesados) no layout. O logotipo já traz o
  ornamento; o resto da página é sóbrio. Proibição também do GDD 2.1.
- Texto prometendo coisa que o jogo ainda não tem (data, plataforma, preço).
- Mostrar a HUD do jogo, que o dono ainda não quer expor.
- Página pesada que demora a abrir no celular (as imagens originais têm de 0,5 a 3 MB).
- Idioma quebrado: texto pela metade sem tradução, ou fonte sem os acentos do português.

## 4. Mercado e referências

Não fiz pesquisa de concorrentes nesta fatia. Um site de prévia de jogo independente é
um formato conhecido, e o diferencial aqui é a identidade visual, que já está definida no
GDD. Se o dono quiser, a pesquisa de referências (sites de *grand strategy* e *tycoons*)
entra antes da fatia 2.

## 5. Regras técnicas com fonte

Não há regra de domínio legal ou fiscal nesta fatia. As regras de plataforma usadas, com
fonte:

- **Domínio próprio no GitHub Pages.** O apex (`chapter40inc.com`) aponta por registros `A`
  para `185.199.108.153`, `185.199.109.153`, `185.199.110.153` e `185.199.111.153`. Por
  `AAAA`, aponta para `2606:50c0:8000::153` a `2606:50c0:8003::153`. O `www` aponta por
  `CNAME` para `angeljunior.github.io`.
  Fonte: [GitHub Docs — Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
- **Verificação do domínio** na conta do GitHub, para que outra conta não possa sequestrar o
  domínio. Fonte: [GitHub Docs — Verifying your custom domain for GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages).
- **Publicação por GitHub Actions** de um site Astro. Fonte:
  [Astro Docs — Deploy your Astro Site to GitHub Pages](https://docs.astro.build/en/guides/deploy/github/).
- **Rotas por idioma** no Astro (`/pt-br/`, `/en/`). Fonte:
  [Astro Docs — Internationalization (i18n) Routing](https://docs.astro.build/en/guides/internationalization/).
- **Fontes:** todas sob SIL Open Font License 1.1 (`D:\Chapter40Inc\assets\fonts\README.md`).
  A OFL permite embutir as fontes no site. O texto da licença acompanha os arquivos
  publicados, como o README do jogo já faz em `licenses/`.

## 6. Solução proposta

### Tecnologia

O site é gerado em **HTML estático com Astro** e publicado no GitHub Pages por GitHub Actions
a cada push na `main`. Não há servidor, banco nem JavaScript de framework no navegador.
Astro foi escolhido porque já tem rotas por idioma e porque o blog da fatia 2 é feito de
coleções de Markdown, que o Astro trata nativamente.

Alternativas descartadas:

- **Next.js com export estático:** é a stack habitual da casa, mas o export estático não
  roda middleware. Com isso, as rotas por idioma e o blog em Markdown dão mais trabalho do
  que trazem de ganho para um site sem backend.
- **HTML escrito à mão:** cada idioma seria uma cópia do HTML, e o blog sairia complicado.
- **Hugo/Jekyll:** atendem bem, mas saem do ecossistema JS/TS que o time já usa.

### Rotas e idiomas

- `/pt-br/` e `/en/` são as páginas de verdade, com o mesmo layout e textos vindos de um
  arquivo de traduções por idioma.
- `/` (raiz) escolhe pelo idioma do navegador: português vai para `/pt-br/` e qualquer outro
  idioma para `/en/`. Sem JavaScript, a raiz mostra links para os dois idiomas.
- O seletor de idioma no topo troca para a mesma página no outro idioma.
- Cada página declara `lang` e `hreflang` dos dois idiomas, com `x-default` apontando para
  `en`.
- Acrescentar um idioma significa um arquivo de traduções novo e uma linha na configuração.
  Nenhuma página é copiada.

### Seções da página (de cima para baixo)

1. **Topo:** o medalhão "40" (`medallion_40.png`, a versão sem fundo da HUD) à esquerda, o seletor de idioma à direita e uma
   faixa fina de ardósia com fio de latão embaixo, como a barra superior do jogo.
2. **Abertura:** a arte com o logotipo (`loading_bg.jpg`) em largura total, uma linha de
   chamada em Playfair Display e uma etiqueta em IBM Plex Mono `MAR 1986 — DEZ 2026`.
3. **Premissa:** dois ou três parágrafos em Newsreader sobre ardósia, com a fantasia do GDD
   seção 1.
4. **Os pilares:** `FINANCE`, `STAFF`, `MARKET`, `LOBBY` e `ESPIONAGE` em Barlow Condensed,
   caixa alta e tracking, cada um com uma frase. Ficam em linha como o dock inferior do jogo,
   empilhados no celular.
5. **Recorte de jornal:** um bloco em papel creme `#EFE6D0` com tinta `#181818`, no estilo do
   "Plantão da Imprensa", com o status "Em desenvolvimento". Fica sem data de lançamento.
6. **Galeria:** as imagens sem HUD (`menu_bg.jpg`, `loading_bg.jpg`, `boot_splash.png`). Elas
   são listadas num arquivo de dados, para o dono acrescentar capturas novas sem mexer em
   layout. Clicar amplia a imagem.
7. **Rodapé:** © Chapter 40 Inc., ano, e o link para as licenças das fontes.

### Visual (do GDD)

| Uso | Cor |
| :--- | :--- |
| Fundo e painéis | ardósia `#1A1E24` |
| Bordas finas, fios, chanfros | latão `#B59A5B` |
| Texto principal | marfim `#F0ECE1` |
| Destaque, link ativo, foco | dourado `#D4AF37` |
| Alerta (uso raro) | carmesim `#C0392B` |
| Recorte de jornal | papel `#EFE6D0`, tinta `#181818` |

| Fonte | Uso no site |
| :--- | :--- |
| Barlow Condensed 500/600 | navegação, pilares, rótulos em caixa alta |
| IBM Plex Sans | texto de interface (seletor, legendas) |
| IBM Plex Mono 500 | datas e metadados |
| Playfair Display | títulos e manchete do jornal |
| Newsreader | texto corrido |

- As fontes vêm de `D:\Chapter40Inc\assets\fonts\primary`, servidas pelo próprio site em
  WOFF2, sem Google Fonts externo.
- Seguir a regra do GDD 6.1.2: nada de negrito em texto miúdo claro sobre ardósia.

### Imagens

- Copiar do projeto do jogo só as imagens publicáveis, otimizadas pelo próprio Astro
  (WebP/AVIF, tamanhos responsivos).
- Os masters de `assets/branding/source` não vão para o repositório público.

### Domínio

- O arquivo `CNAME` com `chapter40inc.com` vai no site publicado.
- A configuração de DNS no registrador e a verificação do domínio no GitHub são passos
  manuais do dono. Esta fatia cria o `README.md` do repositório com esses passos e os
  registros da seção 5 desta spec.
- HTTPS fica obrigatório nas configurações do Pages assim que o certificado sair.

### Prévia de link, favicon e 404

- O público chega por link compartilhado. Por isso cada página traz Open Graph e Twitter
  Card (`summary_large_image`) com título, descrição no idioma da página e a arte do
  logotipo (1200×630) como imagem.
- O favicon e o ícone do iOS saem do medalhão "40".
- A página `404.html` própria segue o mesmo visual, com links para `/pt-br/` e `/en/`.

### Dados

Não há dados. Textos, traduções e a lista de imagens ficam em arquivos do repositório.

## 7. Fatias

1. **Prévia (esta spec):** a página em pt-BR e en, publicada em `chapter40inc.com`.
2. **Blog/devlog:** posts em Markdown por idioma, listagem, página de post e RSS. Spec
   própria quando o dono estiver pronto.
3. **Depois:** novos idiomas, kit de imprensa e o link da Steam quando a página existir.

## 8. Decisões

**Do dono**

- O site é uma prévia de divulgação, sem Steam e sem data de lançamento.
- As imagens são do jogo e saem sem a HUD.
- O blog é para o devlog e vem depois.
- O site é multilíngue e segue o visual do jogo.
- O repositório é público, publicado no GitHub Pages, no domínio `chapter40inc.com`.

**Do autor (o dono pode trocar)**

1. Os idiomas iniciais são pt-BR e en.
2. O site usa Astro, e não Next.js.
3. A raiz `/` redireciona pelo idioma do navegador, com `en` como padrão.
4. A galeria começa com `menu_bg`, `loading_bg` e `boot_splash`.
5. O jornal do "Plantão da Imprensa" aparece como recorte de status.
6. Sem analytics e sem cookies.
7. O dono escreve ou revisa os textos de pt-BR. Eu proponho a versão em inglês a partir do
   GDD.
8. O domínio canônico é `chapter40inc.com`, sem `www`, e o `www` redireciona para ele.

## 9. Fica com o construtor

- Estrutura de pastas do Astro e nomes de componentes (em inglês).
- Como converter as fontes para WOFF2 e quais pesos fixar nas variáveis.
- O efeito de chanfro e fio de latão em CSS.
- O componente de ampliar imagem da galeria, desde que funcione com teclado.
- O texto exato da chamada e dos pilares, dentro do que o GDD descreve, até o dono revisar.

## Critérios de aceitação

Os critérios CA-1 a CA-19 e CA-23 a CA-25 são verificáveis no repositório, no build e na
demonstração local. Os critérios CA-20 a CA-22 e CA-26 dependem de passos manuais do dono (DNS no registrador,
verificação do domínio no GitHub e "Enforce HTTPS" nas configurações do Pages). Enquanto
esses passos não forem feitos, o QA registra CA-20 a CA-22 e CA-26 como "pendente do dono", e não
como falha da entrega.

1. **CA-1** — `npm run build` termina sem erro e gera em `dist/` as páginas `index.html`
   (raiz), `pt-br/index.html` e `en/index.html`.
2. **CA-2** — A página `/pt-br/` declara `lang="pt-BR"` e a `/en/` declara `lang="en"`; as duas
   trazem `link rel="alternate"` com `hreflang` para `pt-BR`, `en` e `x-default` (este
   apontando para `/en/`).
3. **CA-3** — Abrindo `/` com o navegador em português, o visitante cai em `/pt-br/`; com o
   navegador em qualquer outro idioma, cai em `/en/`.
4. **CA-4** — Com JavaScript desativado, `/` mostra dois links visíveis, um para `/pt-br/` e
   outro para `/en/`, e não fica em branco.
5. **CA-5** — O seletor de idioma no topo leva de `/pt-br/` para `/en/` e de `/en/` para
   `/pt-br/`.
6. **CA-6** — Cada página está inteira no seu idioma: nenhum trecho do outro idioma, nenhuma
   chave de tradução crua e a etiqueta de período aparece como `MAR 1986 — DEZ 2026` em pt-BR e
   `MAR 1986 — DEC 2026` em en. Os rótulos dos pilares (`FINANCE`, `STAFF`, `MARKET`, `LOBBY`,
   `ESPIONAGE`) ficam em inglês nos dois idiomas, como no jogo, e só a frase de cada um é
   traduzida.
7. **CA-7** — A página mostra, de cima para baixo: topo com o medalhão "40" e o seletor de
   idioma; abertura com a arte do logotipo, a chamada e a etiqueta de período; premissa; os
   cinco pilares; o recorte de jornal; a galeria; o rodapé.
8. **CA-8** — O visual segue o GDD: fundo ardósia `#1A1E24`, texto principal marfim `#F0ECE1`,
   fios em latão `#B59A5B`, foco e link ativo em dourado `#D4AF37`; o recorte de jornal tem
   fundo `#EFE6D0` e texto `#181818`. Não há gradiente de fundo no estilo SaaS, cards com cantos
   arredondados nem ilustração flat.
9. **CA-9** — As fontes da página são as do GDD (Barlow Condensed nos pilares e rótulos em
   caixa alta, IBM Plex Sans no seletor e legendas, IBM Plex Mono na etiqueta de período,
   Playfair Display nos títulos e na manchete, Newsreader no texto corrido), servidas pelo
   próprio site em WOFF2, sem requisição a Google Fonts ou outro domínio externo.
10. **CA-10** — Os acentos do português (`ç`, `ã`, `õ`, `é`, `ê`, `á`, `ó`, `í`, `ú`, `à`)
    aparecem desenhados na fonte do site em todas as seções, sem quadrado vazio e sem cair na
    fonte do sistema.
11. **CA-11** — Texto miúdo claro sobre ardósia (legendas, seletor, frases dos pilares, texto
    corrido) usa peso de no máximo 500; negrito só em títulos e manchetes.
12. **CA-12** — O recorte de jornal mostra o status "Em desenvolvimento" (pt-BR) / "In
    development" (en) e nenhuma data de lançamento. Nenhuma página menciona lista de desejos,
    Steam, preço, plataforma ou data de lançamento.
13. **CA-13** — A galeria mostra exatamente as imagens `menu_bg`, `loading_bg` e `boot_splash`,
    nenhuma com HUD, cada uma com texto alternativo no idioma da página.
14. **CA-14** — Acrescentar uma imagem à galeria exige só a imagem nova e uma entrada no arquivo
    de dados da galeria; nenhum componente ou layout é alterado.
15. **CA-15** — Clicar numa imagem da galeria a amplia; pelo teclado, a imagem recebe foco com
    `Tab`, abre com `Enter`, fecha com `Esc` e o foco volta para a miniatura de origem.
16. **CA-16** — As imagens publicadas saem em WebP ou AVIF com tamanhos responsivos; nenhum
    arquivo de imagem em `dist/` passa de 400 KB, e a página `/pt-br/` em celular soma no
    máximo 1,5 MB transferidos no primeiro carregamento, com desempenho e acessibilidade
    iguais ou acima de 90 no Lighthouse mobile.
17. **CA-17** — Em tela de 375 px de largura, os pilares ficam empilhados e a página não tem
    rolagem horizontal; a partir de 1024 px, os pilares ficam em linha.
18. **CA-18** — O rodapé mostra "© 2026 Chapter 40 Inc." e um link para as licenças das fontes,
    que leva ao texto integral da SIL Open Font License 1.1 de cada uma das cinco famílias
    usadas (Barlow Condensed, IBM Plex Sans, IBM Plex Mono, Playfair Display, Newsreader).
19. **CA-19** — O repositório público não contém os masters de `assets/branding/source`, o site
    não grava cookie nem carrega script de analytics ou de terceiros, `dist/CNAME` contém
    exatamente `chapter40inc.com`, e o README traz os passos manuais do dono: registros `A`,
    `AAAA` e `CNAME` do `www` com os valores da seção 5, verificação do domínio no GitHub e
    ativação de "Enforce HTTPS".
20. **CA-20** — *(depende dos passos manuais do dono)* Um push na `main` dispara a publicação
    pelo GitHub Actions, que termina com sucesso, e o conteúdo publicado é o da `main`.
21. **CA-21** — *(depende de DNS e verificação do domínio feitos pelo dono)*
    `https://chapter40inc.com/pt-br/` e `https://chapter40inc.com/en/` respondem 200 com
    certificado válido; `http://chapter40inc.com/` redireciona para `https://`.
22. **CA-22** — *(depende de DNS feito pelo dono)* `www.chapter40inc.com` redireciona para
    `https://chapter40inc.com/`, que é o domínio canônico.
23. **CA-23** — `/pt-br/` e `/en/` trazem Open Graph (`og:title`, `og:description`, `og:image`)
    e Twitter Card `summary_large_image` (`twitter:card`, `twitter:title`,
    `twitter:description`, `twitter:image`), com título e descrição no idioma da página e
    imagem da arte do logotipo em 1200×630, referenciada por URL absoluta em
    `https://chapter40inc.com/` e presente no `dist/`.
24. **CA-24** — `/pt-br/`, `/en/` e a página 404 declaram favicon e `apple-touch-icon` feitos a
    partir do medalhão "40"; a aba do navegador mostra o medalhão.
25. **CA-25** — Existe uma página 404 própria (`dist/404.html`) com o mesmo visual do site
    (fundo ardósia, fontes do site) e links para `/pt-br/` e `/en/`.
26. **CA-26** — *(depende de DNS e verificação do domínio feitos pelo dono)* Um endereço
    inexistente em `https://chapter40inc.com/` responde 404 com a página própria, e o link de
    `https://chapter40inc.com/pt-br/` colado num validador de prévia mostra a arte, o título e
    a descrição em português (e o de `/en/`, em inglês).

## Rotina de testes

Os passos com `dist/` partem de `/CBS/Chapter40Inc/web` depois de `npm ci && npm run build`. A
demonstração local sobe o `dist/` num nginx em Docker:
`docker run --rm -d --name c40-preview -p 8080:80 -v /CBS/Chapter40Inc/web/dist:/usr/share/nginx/html:ro nginx:alpine`.

1. **RT-1** (CA-1) — Passo: `npm ci && npm run build && ls dist/index.html dist/pt-br/index.html dist/en/index.html`. Esperado: build termina com código de saída 0 e o `ls` lista os três arquivos sem "No such file".
2. **RT-2** (CA-2) — Passo: `grep -o '<html lang="[^"]*"' dist/pt-br/index.html dist/en/index.html; grep -o 'hreflang="[^"]*" href="[^"]*"' dist/pt-br/index.html`. Esperado: `lang="pt-BR"` e `lang="en"`; três linhas de `hreflang` (`pt-BR` → `/pt-br/`, `en` → `/en/`, `x-default` → `/en/`), as mesmas três também presentes em `dist/en/index.html`.
3. **RT-3** (CA-3) — Passo: com o nginx da demonstração no ar, abrir `http://localhost:8080/` num navegador com idioma preferido `pt-BR` (Chrome: Configurações > Idiomas, português no topo). Esperado: a barra de endereço termina em `/pt-br/` e a página está em português.
4. **RT-4** (CA-3) — Passo: repetir RT-3 com idioma preferido `en-US` e depois `es-ES`. Esperado: nos dois casos a barra de endereço termina em `/en/`.
5. **RT-5** (CA-4) — Passo: DevTools > Command Menu > "Disable JavaScript" e recarregar `http://localhost:8080/`. Esperado: a página permanece em `/` e mostra dois links visíveis, um para `/pt-br/` e outro para `/en/`.
6. **RT-6** (CA-5) — Passo: em `http://localhost:8080/pt-br/`, clicar no seletor de idioma e escolher inglês; depois, em `/en/`, escolher português. Esperado: primeiro clique leva a `/en/`, segundo leva a `/pt-br/`.
7. **RT-7** (CA-6) — Passo: `grep -c 'DEZ 2026' dist/pt-br/index.html dist/en/index.html; grep -c 'DEC 2026' dist/en/index.html`. Esperado: `dist/pt-br/index.html:1` ou mais, `dist/en/index.html:0`, e `DEC 2026` com contagem 1 ou mais em `en`.
8. **RT-8** (CA-6) — Passo: ler `/pt-br/` e `/en/` inteiras na demonstração. Esperado: nenhuma frase do outro idioma, nenhuma chave crua (texto com ponto ou sublinhado do tipo `hero.title`), pilares em inglês nas duas páginas com a frase traduzida.
9. **RT-9** (CA-7) — Passo: abrir `http://localhost:8080/pt-br/` em 1280 px e rolar do topo ao fim. Esperado: as sete seções aparecem na ordem topo, abertura, premissa, pilares, recorte de jornal, galeria, rodapé; o topo mostra o medalhão "40" à esquerda e o seletor à direita.
10. **RT-10** (CA-8) — Passo: no DevTools, inspecionar o estilo calculado do `body`, de um parágrafo da premissa, do fio do topo, de um link com foco (`Tab`) e do bloco de jornal. Esperado: `background-color: rgb(26, 30, 36)`, `color: rgb(240, 236, 225)`, fio em `rgb(181, 154, 91)`, contorno de foco em `rgb(212, 175, 55)`, jornal com fundo `rgb(239, 230, 208)` e texto `rgb(24, 24, 24)`.
11. **RT-11** (CA-8) — Passo: inspeção visual da página em 1280 px. Esperado: nenhum fundo em gradiente colorido, nenhum card com `border-radius` aparente, nenhuma ilustração flat; ornamento só no logotipo.
12. **RT-12** (CA-9) — Passo: `grep -rlE 'fonts\.googleapis|fonts\.gstatic' dist; find dist -name '*.woff2' | wc -l`. Esperado: o primeiro comando não imprime nada; o segundo imprime 5 ou mais.
13. **RT-13** (CA-9, CA-10) — Passo: no DevTools, aba Elements > Computed > "Rendered Fonts" para um pilar, o seletor de idioma, a etiqueta de período, a manchete do jornal e um parágrafo da premissa com acento. Esperado: respectivamente Barlow Condensed, IBM Plex Sans, IBM Plex Mono, Playfair Display e Newsreader, todas como "Network resource" servidas por `localhost:8080`, sem fonte do sistema listada.
14. **RT-14** (CA-10) — Passo: na `/pt-br/`, procurar visualmente palavras com `ç`, `ã`, `é`, `ó` em cada seção. Esperado: todos os acentos desenhados na mesma fonte do restante da palavra, sem quadrado vazio.
15. **RT-15** (CA-11) — Passo: no DevTools, ver `font-weight` calculado de uma legenda da galeria, do seletor, da frase de um pilar e de um parágrafo da premissa. Esperado: valor 500 ou menor em todos.
16. **RT-16** (CA-12) — Passo: `grep -iE 'wishlist|lista de desejos|steam|pre[cç]o|price|release date|data de lan[cç]amento|plataforma|platform' dist/pt-br/index.html dist/en/index.html`. Esperado: nenhuma linha impressa.
17. **RT-17** (CA-12) — Passo: ver o recorte de jornal em `/pt-br/` e `/en/`. Esperado: "Em desenvolvimento" em pt-BR e "In development" em en, sem data de lançamento.
18. **RT-18** (CA-13) — Passo: abrir a galeria em `/pt-br/` e `/en/` e inspecionar o `alt` de cada imagem. Esperado: três imagens (paisagem urbana com mapa, arte do logotipo, tela de abertura), nenhuma com barra superior, dock ou widget do jogo; cada `alt` preenchido e no idioma da página.
19. **RT-19** (CA-14) — Passo: copiar `/mnt/d/Chapter40Inc/assets/branding/icon_512.png` para a pasta de imagens da galeria, acrescentar uma entrada no arquivo de dados da galeria, rodar `npm run build` e `git status --short`. Esperado: `git status` lista só a imagem nova e o arquivo de dados; a galeria em `/pt-br/` mostra quatro imagens. (Ao fim, descartar as duas alterações.)
20. **RT-20** (CA-15) — Passo: em `/pt-br/`, clicar numa miniatura da galeria. Esperado: a imagem abre ampliada sobre a página.
21. **RT-21** (CA-15) — Passo: sem mouse, usar `Tab` até uma miniatura, `Enter`, depois `Esc`. Esperado: a miniatura mostra contorno de foco dourado, `Enter` abre a imagem ampliada, `Esc` fecha e o foco volta à mesma miniatura.
22. **RT-22** (CA-16) — Passo: `find dist -type f \( -iname '*.jpg' -o -iname '*.jpeg' -o -iname '*.png' -o -iname '*.webp' -o -iname '*.avif' \) -size +400k; find dist -type f \( -iname '*.webp' -o -iname '*.avif' \) | wc -l`. Esperado: o primeiro comando não imprime nada; o segundo imprime 3 ou mais.
23. **RT-23** (CA-16) — Passo: `npx lighthouse http://localhost:8080/pt-br/ --form-factor=mobile --only-categories=performance,accessibility --chrome-flags="--headless" --output=json --output-path=/tmp/c40-lh.json --quiet && node -e "const r=require('/tmp/c40-lh.json');console.log(r.categories.performance.score,r.categories.accessibility.score,r.audits['total-byte-weight'].numericValue)"`. Esperado: os dois primeiros números são 0.9 ou mais e o terceiro é no máximo 1572864.
24. **RT-24** (CA-17) — Passo: DevTools > modo dispositivo em 375 px, abrir `/pt-br/` e rodar no Console `document.documentElement.scrollWidth`. Esperado: `375` ou menos, e os cinco pilares um abaixo do outro.
25. **RT-25** (CA-17) — Passo: modo dispositivo em 1024 px na mesma página. Esperado: os cinco pilares numa única linha.
26. **RT-26** (CA-18) — Passo: no rodapé de `/pt-br/` e de `/en/`, ler o texto e clicar no link de licenças. Esperado: texto "© 2026 Chapter 40 Inc."; o link abre o texto integral da "SIL OPEN FONT LICENSE Version 1.1" de Barlow Condensed, IBM Plex Sans, IBM Plex Mono, Playfair Display e Newsreader.
27. **RT-27** (CA-18) — Passo: `grep -rhoE 'Barlow Project Authors|IBM Corp\.|Playfair Display Project Authors|Newsreader Project Authors' dist | sort | uniq -c`. Esperado: quatro linhas, com contagem 1 ou mais para Barlow, Playfair e Newsreader e 2 ou mais para `IBM Corp.` (uma licença de IBM Plex Sans e uma de IBM Plex Mono, que têm o mesmo titular).
28. **RT-28** (CA-19) — Passo: `git ls-files | grep -iE 'master|branding/source'; cat dist/CNAME`. Esperado: o primeiro comando não imprime nada; o segundo imprime exatamente `chapter40inc.com`.
29. **RT-29** (CA-19) — Passo: `grep -rEo '<script[^>]+src="https?://[^"]+"' dist; curl -sI http://localhost:8080/pt-br/ | grep -i set-cookie`. Esperado: nenhuma linha nos dois comandos; no DevTools > Application > Cookies de `localhost:8080`, lista vazia depois de navegar pela página.
30. **RT-30** (CA-19) — Passo: ler o `README.md` do repositório. Esperado: os quatro IPs `185.199.108.153` a `185.199.111.153` para `A`, `2606:50c0:8000::153` a `2606:50c0:8003::153` para `AAAA`, `www` como `CNAME` para `angeljunior.github.io`, o passo de verificação do domínio no GitHub e o passo de marcar "Enforce HTTPS".
31. **RT-31** (CA-20) — Passo: depois do merge na `main`, `gh run list --branch main --limit 1`. Esperado: a execução mais recente do workflow de publicação aparece como `completed` / `success` com o commit do merge.
32. **RT-32** (CA-21) — Passo *(só depois de o dono concluir DNS, verificação e HTTPS)*: `dig +short chapter40inc.com A`. Esperado: exatamente os quatro IPs `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`.
33. **RT-33** (CA-21) — Passo *(idem)*: `curl -sI https://chapter40inc.com/pt-br/ | head -1; curl -sI https://chapter40inc.com/en/ | head -1; curl -sI http://chapter40inc.com/ | grep -iE '^(HTTP|location)'`. Esperado: `HTTP/2 200` nas duas primeiras; a terceira responde `301` com `location: https://chapter40inc.com/`.
34. **RT-34** (CA-22) — Passo *(idem)*: `curl -sI https://www.chapter40inc.com/ | grep -iE '^(HTTP|location)'`. Esperado: `301` com `location: https://chapter40inc.com/`.
35. **RT-35** (CA-1, CA-7) — Passo: demonstração em Docker, com `docker run --rm -d --name c40-preview -p 8080:80 -v /CBS/Chapter40Inc/web/dist:/usr/share/nginx/html:ro nginx:alpine` e abrir `http://localhost:8080/pt-br/` e `http://localhost:8080/en/`. Esperado: as duas páginas carregam completas, com imagens e fontes, sem erro 404 na aba Network; ao fim, `docker stop c40-preview`.
36. **RT-36** (CA-23) — Passo: `grep -oE '<meta[^>]+(og|twitter):(title|description|image|card)[^>]*>' dist/pt-br/index.html dist/en/index.html`. Esperado: em cada arquivo, as sete tags (`og:title`, `og:description`, `og:image`, `twitter:card`, `twitter:title`, `twitter:description`, `twitter:image`); `twitter:card` com `summary_large_image`; títulos e descrições em português no `pt-br` e em inglês no `en`; `og:image` e `twitter:image` começando com `https://chapter40inc.com/`.
37. **RT-37** (CA-23) — Passo: `for p in pt-br en; do img=$(grep -oE '<meta[^>]+og:image"[^>]*>' dist/$p/index.html | grep -oE 'https://chapter40inc\.com[^"]+' | sed 's#https://chapter40inc\.com##'); file "dist$img"; done`. Esperado: duas linhas, cada uma com um arquivo existente (sem "cannot open") e dimensões 1200 x 630.
38. **RT-38** (CA-24) — Passo: `grep -oE '<link[^>]+rel="(icon|apple-touch-icon)"[^>]*>' dist/pt-br/index.html dist/en/index.html dist/404.html`. Esperado: cada um dos três arquivos tem ao menos uma linha `rel="icon"` e uma `rel="apple-touch-icon"`, e os arquivos apontados existem em `dist/`.
39. **RT-39** (CA-24) — Passo: na demonstração em Docker, abrir `http://localhost:8080/pt-br/` e olhar a aba do navegador. Esperado: o ícone da aba é o medalhão "40", e não o ícone padrão do navegador.
40. **RT-40** (CA-25) — Passo: `ls dist/404.html && grep -oE 'href="/(pt-br|en)/"' dist/404.html | sort -u`. Esperado: o arquivo existe e aparecem as duas linhas `href="/en/"` e `href="/pt-br/"`.
41. **RT-41** (CA-25) — Passo: na demonstração em Docker, abrir `http://localhost:8080/404.html` e clicar no link de cada idioma. Esperado: página com fundo ardósia e as fontes do site; os links levam a `/pt-br/` e `/en/`.
42. **RT-42** (CA-26) — Passo *(só depois de o dono concluir DNS e verificação)*: `curl -s -o /dev/null -w '%{http_code}\n' https://chapter40inc.com/nao-existe && curl -s https://chapter40inc.com/nao-existe | grep -oE 'href="/(pt-br|en)/"' | sort -u`. Esperado: `404` e as duas linhas `href="/en/"` e `href="/pt-br/"`.
43. **RT-43** (CA-26) — Passo *(idem)*: colar `https://chapter40inc.com/pt-br/` e depois `https://chapter40inc.com/en/` no Sharing Debugger do Facebook (`https://developers.facebook.com/tools/debug/`) ou em outro validador de Open Graph. Esperado: as duas prévias mostram a arte do logotipo; a de `pt-br` tem título e descrição em português e a de `en`, em inglês, sem aviso de imagem ausente.
