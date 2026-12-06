# Artigo Geek: Star Wars: A Guerra dos Clones (série animada)

## Objetivo
Publicar na categoria Geek o guia mais completo do site sobre a série animada *Star Wars: The Clone Wars* (2008–2020), com até 6.000 palavras, só informações verídicas e sem spoilers de finais.

## Etapas
1. **Pesquisa em fontes confiáveis** (StarWars.com, Disney+, Wookieepedia, IMDb, entrevistas de Dave Filoni): temporadas, número de episódios, datas, filme de 2008, dublagem brasileira e onde assistir.
2. **Capa original sem texto**, inspirada na imagem enviada: dois Jedi com sabres azuis, uma jovem aprendiz togruta, um guerreiro com sabre vermelho duplo, tropas clone e naves num céu alaranjado. Ilustração própria, sem copiar o cartaz e sem logotipos ou letras.
3. **Escrita do artigo** (~5.500–6.000 palavras), seções:
   - Ficha técnica (criador, estúdio, anos, 7 temporadas, 133 episódios + filme, onde assistir, dublagem)
   - Onde a série se encaixa na linha do tempo (entre Episódio II e III)
   - Política: Senado Galáctico, Palpatine, poderes emergenciais, Padmé e a diplomacia, sistemas neutros (Mandalore)
   - Economia: Federação do Comércio, Clã Bancário, Tecnounião, Guilda do Comércio, dívida de guerra e impostos
   - Por que a guerra começou: crise de Naboo, movimento separatista do Conde Dooku, Geonosis
   - Facções rivais: República x Confederação de Sistemas Independentes, Hutts, caçadores de recompensa, Death Watch, Coletivo Sombra
   - Jedi e Sith: Ordem Jedi, Anakin, Obi-Wan, Ahsoka, Yoda; Sidious, Dooku, Ventress, Savage e Maul; Irmãs da Noite
   - Criação dos clones (Kamino, Jango Fett, chips inibidores sem detalhar finais) e principais clones (Rex, Cody, Fives, Bad Batch)
   - Droides de batalha (B1, B2, droidekas, comandos) e droides de destaque (R2-D2, General Grievous como ciborgue)
   - Armas e tecnologia: sabres de luz e cristais kyber, blasters DC-15 e E-5, naves (Venator, LAAT, caças Abutre)
   - Planetas com descrição: Coruscant, Kamino, Geonosis, Ryloth, Christophsis, Mandalore, Umbara, Dathomir, Mortis, Lothal etc.
   - Guia das 7 temporadas: número de episódios, arcos marcantes e episódios essenciais (sem spoilers)
   - Ordem para assistir (lançamento x cronológica) e séries relacionadas (Bad Batch, Tales of the Jedi, Ahsoka)
   - Por que vale a pena assistir
   - Perguntas frequentes (com dados estruturados de FAQ), análise do Marcos, fontes (≥5), bio do autor, comentários
4. **Padrão do site**: registro em `posts.ts` e `App.tsx`, SEO com 10+ palavras-chave, sitemaps gerados automaticamente, ordem EditorialTake → ArticleSources → RelatedPosts → CommentSection.
5. **Verificação** na prévia, no computador e no celular.

## Detalhes técnicos
- Novo arquivo `src/pages/posts/StarWarsGuerraDosClonesGuia2026.tsx`, próximo ID livre em `posts.ts`, categoria geek.
- Imagem gerada pelo CLI de imagens, salva em `src/assets/star-wars-guerra-dos-clones-guia-2026.webp`.
- Tamanhos de texto seguem o "Padrão tipográfico" de `src/index.css`, sem ajustes por artigo.
- Tempo de leitura informado respeitando o limite do site (o texto de ~6.000 palavras pode exceder 18 min; nesse caso o artigo fica perto de 5.000 palavras ou registro como exceção pedida por você).
