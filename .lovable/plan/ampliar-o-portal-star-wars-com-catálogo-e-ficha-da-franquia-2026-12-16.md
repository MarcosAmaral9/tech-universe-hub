# Ampliar o portal Star Wars com catálogo e ficha da franquia

## Objetivo

Transformar `/geek/star-wars` em um painel completo, seguindo a estrutura visual de Bannerlord, sem criar artigos novos nem alterar os dois guias já publicados.

Hoje o portal contém capa, grade automática com os artigos de slug `star-wars-`, o quadro “Por onde começar” e a biografia do autor. Bannerlord acrescenta números-resumo, introdução histórica, destaque, ficha técnica e comentários; essas serão as referências para a expansão.

## Conteúdo que será acrescentado

### 1. Apresentação e números da franquia

- Manter a capa atual e adaptar os selos para George Lucas, Lucasfilm e Disney.
- Faixa de números calculada a partir do catálogo: primeiro lançamento, quantidade de filmes, séries live-action e produções animadas.
- Introdução histórica: criação por George Lucas, fundação da Lucasfilm em 1971, estreia do primeiro filme em 1977 e aquisição da Lucasfilm pela Disney, anunciada em 30 de outubro de 2012.
- Linha do tempo curta com os marcos principais, sem transformar o painel em um artigo extenso.

### 2. Criador, estúdios e direitos

Uma ficha técnica vai diferenciar claramente:

- **Criador:** George Lucas.
- **Produção e gestão da franquia:** Lucasfilm Ltd.
- **Empresa controladora:** The Walt Disney Company.
- **Divisões relevantes:** Lucasfilm Animation, Industrial Light & Magic, Skywalker Sound e Lucasfilm Games, somente com funções confirmadas pelas fontes.
- **Direção, criação e estúdios por título:** creditar diretor, criador ou showrunner e empresas produtoras quando houver confirmação oficial; não atribuir tudo indiscriminadamente a George Lucas ou à Disney.
- **Distribuição e exibição:** informar distribuidor e plataforma original por obra, sem confundir distribuição antiga com propriedade atual da franquia.
- **Jogos e produções licenciadas:** explicar que estúdios parceiros podem desenvolver ou coproduzir títulos sob licença, sem sugerir que o VICIO<CODE> possui direitos sobre personagens ou imagens oficiais.

### 3. Catálogo de filmes

Separar em “Saga Skywalker”, “Filmes derivados e animação para cinema” e “Próximos lançamentos”.

Cada título terá cartão ou linha de tabela com:

- título original e título usado no Brasil, quando confirmado;
- data completa de estreia e ano;
- direção e produção/estúdio;
- duração, quando publicada oficialmente;
- era da história, apenas como classificação de catálogo e sem revelar acontecimentos;
- disponibilidade oficial, verificada para o Brasil na data da consulta;
- link para a página oficial usada como fonte.

O catálogo incluirá os nove episódios, os derivados e os filmes animados listados oficialmente. `The Mandalorian and Grogu`, lançado em 22 de maio de 2026, entra entre os lançados. `Star Wars: Starfighter`, com estreia oficial informada para 28 de maio de 2027, fica na área de futuros, sem misturá-lo aos títulos já disponíveis.

### 4. Séries live-action

Seção própria para `The Mandalorian`, `The Book of Boba Fett`, `Obi-Wan Kenobi`, `Andor`, `Ahsoka`, `The Acolyte`, `Skeleton Crew` e demais títulos presentes no índice oficial consultado.

Para cada uma: estreia, encerramento quando houver, temporadas e episódios confirmados, criador/showrunner, estúdio, plataforma e situação. Renovações, cancelamentos e novas temporadas só entram com anúncio oficial. A segunda temporada de `Ahsoka`, atualmente anunciada para 20 de janeiro de 2027, será identificada como futura.

### 5. Desenhos, animações e especiais

Separar animações principais de antologias, produções infantis, especiais e títulos LEGO:

- `The Clone Wars`, `Rebels`, `Resistance`, `The Bad Batch` e `Young Jedi Adventures`;
- `Visions` e as antologias `Tales`;
- `Maul – Shadow Lord`, lançado em 6 de abril de 2026, e `Visions Presents – The Ninth Jedi`, conforme as páginas oficiais;
- produções LEGO, curtas, especiais e animações clássicas somente quando localizadas em fonte oficial, com sua categoria explicitada para não sugerir que todas pertencem ao mesmo cânone.

Cada item seguirá os mesmos campos das séries live-action. Temporadas e episódios serão preenchidos apenas quando a contagem estiver confirmada; não haverá estimativas.

### 6. Navegação, artigos e comentários

- Manter “Artigos do Especial” alimentado automaticamente pelos slugs `star-wars-` e o quadro “Por onde começar”.
- Adicionar âncoras ou filtros simples para “Filmes”, “Séries”, “Animações” e “Artigos”; no celular, tabelas viram cartões ou áreas com rolagem identificada.
- Acrescentar `CommentSection` com `postId="star-wars-portal"`, como no portal Bannerlord, e manter `AuthorBio`.
- Não adicionar blocos publicitários enquanto o AdSense estiver em análise e nenhum anúncio dentro de `.map()`.

## Fontes e regras editoriais

Fontes principais já localizadas:

- [Índice oficial de filmes](https://www.starwars.com/films) e páginas individuais de cada filme.
- [Índice oficial de séries](https://www.starwars.com/series/) e páginas individuais de cada série.
- [Guia oficial de filmes e séries](https://www.starwars.com/news/star-wars-movies-and-series-guide).
- [História oficial da Lucasfilm](https://www.lucasfilm.com/who-we-are/our-story/).
- [Anúncio oficial da aquisição pela Disney](https://thewaltdisneycompany.com/news/disney-acquire-lucasfilm/).
- Disney+ Brasil e comunicados oficiais da Lucasfilm para disponibilidade, renovações e estreias futuras.

Toda data, contagem e crédito será associado à sua fonte. IMDb, Wikipedia e sites de fãs não serão a base para fatos; se uma informação não puder ser confirmada, ficará de fora ou aparecerá como “não informado oficialmente”. O painel terá data de verificação e uma lista de fontes acessível. Todo o texto ficará em PT-BR e sem spoilers.

## Detalhes técnicos

1. Criar `src/data/starWarsCatalog.ts` como fonte única dos registros, com campos de título, formato, datas, créditos, estúdios, plataforma, situação, URL oficial e data da verificação.
2. Atualizar `src/pages/posts/StarWarsPortal.tsx` para gerar números, filtros, seções e fichas a partir desse catálogo, preservando o tema escuro, os destaques amarelos e o padrão tipográfico do site.
3. Atualizar título e descrição de `/geek/star-wars` em `DynamicSEO.tsx`, mantendo pelo menos dez palavras-chave; rota, breadcrumb, sitemap e cartão na categoria Geek já existem.
4. Fazer o HTML estático de `/geek/star-wars` incluir o catálogo e as fontes, usando os mesmos dados literais do portal e sem executar código da aplicação durante a geração. O conteúdo não poderá existir apenas após o JavaScript carregar.
5. Adicionar testes para contagens, separação entre lançados e futuros, presença de datas/fontes e ausência de títulos fora do escopo.

## Verificação

- Rodar os testes e o build completo.
- Conferir na prévia em computador e celular: filtros/âncoras, leitura das datas, links oficiais, comentários e ausência de rolagem horizontal.
- Abrir o HTML gerado com JavaScript desativado e confirmar catálogo, fontes, canonical e os dois artigos existentes.
- Ao final, registrar que a atualização só aparecerá em `viciocode.com` depois do envio da nova versão à Hostinger.
