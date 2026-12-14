# Portal Star Wars na categoria Geek

## O que você verá
- Uma nova página **Portal Star Wars** em `viciocode.com/geek/star-wars`, no mesmo estilo dos portais de GTA VI e Crimson Desert: capa no topo, introdução curta, cartões dos artigos e um quadro "Por onde começar".
- Um botão de acesso ao portal na página da categoria Geek, ao lado dos portais existentes.
- Nos dois artigos de Star Wars, o link "voltar" passa a levar ao portal, e o caminho de navegação no topo mostra Geek › Star Wars.

## Artigos incluídos
1. Star Wars: A Guerra dos Clones — Guia Completo
2. Star Wars Outlaws em 2026: Preços, Edições, Requisitos de PC

Novos artigos de Star Wars entram automaticamente no portal quando o endereço começar com `star-wars-`.

## Detalhes técnicos
- Criar `src/pages/posts/StarWarsPortal.tsx` copiando a estrutura de `CrimsonDesertPortal.tsx`; lista filtrada de `blogPosts` por slug `star-wars-`. Imagem de capa: reaproveitar a capa de A Guerra dos Clones (sem gerar nova).
- `App.tsx`: lazy import + rota `/geek/star-wars`.
- `GeekPage.tsx`: cartão de acesso igual aos de GTA VI/Crimson Desert.
- `Breadcrumb.tsx` e `DynamicSEO.tsx`: entrada de portal (prefixo `star-wars-`) e metadados com 10+ palavras-chave.
- `BackNavigation` com `portalPath="/geek/star-wars"` nos dois artigos.
- `scripts/generate-sitemaps.mjs`: incluir `/geek/star-wars`; conferir que o HTML estático do portal é gerado como nos demais.
- Verificar na prévia (desktop e 390px) e build OK.
