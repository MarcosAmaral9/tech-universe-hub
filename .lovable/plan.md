# Artigo Geek: A Noiva da Presilha Dourada (Netflix) — "Where the Mask Ends"

## Objetivo
Publicar um artigo novo na categoria Geek, com mais de 2.000 palavras e só informações verídicas, no mesmo padrão dos guias de série (Peaky Blinders, The Last Kingdom, Todo Mundo Odeia o Chris).

## Etapa 1 – Pesquisa antes de escrever
Pesquisar na internet em fontes confiáveis: Netflix Brasil, MyDramaList, Douban, iQIYI/Tencent/Youku (a plataforma de origem), Variety, Soompi e outras.
Confirmar os seguintes pontos:
- Título original em chinês, título em inglês, plataforma de origem, data de estreia na China e na Netflix.
- Número de episódios e duração, gênero, direção e roteiro, e se há obra original (romance).
- Elenco principal e de apoio, com os personagens e outros trabalhos dos atores.
- Dublagem: se existe dublagem em português, qual é o estúdio e quem são os dubladores. Se não for confirmado, o artigo informa só as legendas e os idiomas disponíveis.
O que não for confirmado fica de fora ou aparece como "não confirmado".

## Etapa 2 – Conteúdo (mais de 2.000 palavras, sem spoilers)
- Introdução e ficha técnica.
- Sinopse e premissa, só até o início da série.
- Ambientação histórica e figurinos (a presilha dourada, a corte, as intrigas).
- Protagonista: suas estratégias, os esquemas e as traições, sem revelar reviravoltas.
- Elenco, com quadros por personagem.
- Dublagem, legendas e onde assistir.
- Por que vale a pena assistir, com quadros de destaque.
- Para quem é e para quem não é, além de séries parecidas.
- Perguntas frequentes (com dados estruturados).
- Análise do Marcos (`EditorialTake`), que inclui o texto pedido, exatamente assim: "Fazia anos que eu não assistia uma serie que me fizesse não querer piscar os olhos, sempre com uma nova traição, esquema, ou estratégia incrível feita pela protagonista, esse historia vale muito a pena ser apreciada." (com revisão ortográfica leve: "série", "essa história").
- Fontes (`ArticleSources`, no mínimo 5), seguidas de AuthorBio, RelatedPosts e CommentSection, nessa ordem.

## Etapa 3 – Imagem de capa original
Ilustração criada por IA, inspirada na imagem anexada mas sem usá-la. A cena tem uma moldura de janela recortada em forma de flor em parede vinho, uma nobre chinesa de hanfu verde e dourado com presilha dourada no cabelo em primeiro plano, e um casal desfocado ao fundo. Também entram flores de lótus, luz de velas e a paleta vinho, verde e dourado. A imagem não terá rostos dos atores reais nem logotipos, e será salva em WebP. A capa para compartilhamento é gerada automaticamente.

## Etapa 4 – Registro e verificação
- Registrar o artigo em `src/data/posts.ts` (próximo ID livre, categoria geek, mais de 10 palavras-chave, data de hoje) e em `App.tsx`. O sitemap e os feeds são atualizados sozinhos.
- Abrir o artigo na prévia, no celular e no computador, e conferir o espaçamento e a ausência de erros.

## Detalhes técnicos
- Arquivo: `src/pages/posts/ANoivaDaPresilhaDouradaGuia2026.tsx`.
- Slug sugerido: `a-noiva-da-presilha-dourada-netflix-elenco-dublagem-2026`.
- Hero: `src/assets/` em .webp, com `imageAlt` em português.
