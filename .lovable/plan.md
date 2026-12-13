# Revisão factual da biblioteca e HTTPS em todas as páginas

## Situação atual (verificada)
- 262 arquivos de artigo em `src/pages/posts`.
- `.htaccess` já redireciona www e HTTP para `https://viciocode.com` (301) e envia HSTS; a política de segurança inclui `upgrade-insecure-requests`.
- Ainda existem 5 links `http://` dentro dos artigos.
- Em verificação anterior, `www.viciocode.com` respondia 200 porque o `.htaccess` publicado na Hostinger estava desatualizado.

## Parte 1 — HTTPS em todo o site
1. Trocar os 5 links `http://` por `https://` (ou remover links que não têm versão segura).
2. Conferir canonical, og:url, sitemaps, feeds RSS, robots.txt e o HTML estático gerado: tudo com `https://viciocode.com`, nunca www ou http.
3. Adicionar ao build uma checagem que falha se aparecer `http://` em artigos, sitemaps ou páginas geradas.
4. Testar o site publicado: http, www e https de várias páginas (home, categorias, artigos, api.php, ads.txt), confirmando um único redirecionamento 301 e HSTS.
5. Se o www ainda responder 200, explicar como reenviar o `.htaccess` na Hostinger (não tenho acesso ao hPanel).

## Parte 2 — Revisão factual dos 262 artigos
Feita em lotes por categoria, com pesquisa na internet em fontes oficiais:
- Finanças (prioridade, regra de 100% factual): Selic, IR, impostos, CDI, DREX, FIIs, câmbio, dados econômicos.
- IA (100% factual): preços, datas de lançamento, empresas, modelos.
- Geek: datas, preços em reais, plataformas, requisitos de PC, notas, elenco, dublagem.
- Otaku: estúdios, temporadas, capítulos, onde ler/assistir (só plataformas oficiais).

Para cada artigo:
- Corrigir dados errados ou desatualizados; remover afirmações sem fonte confiável.
- Datas futuras ou especulações apresentadas como fato viram "previsto"/"anunciado" ou saem.
- Conferir se as fontes citadas existem e dizem o que o texto afirma.
- Manter regras do site: zero spoilers, frase padrão de SSD, mínimo de palavras não é reduzido.
- Atualizar a data de atualização só dos artigos alterados.

Entrega: um relatório em Files listando cada artigo, o que foi corrigido e o que não pôde ser confirmado.

## Limites honestos
- 262 artigos é muito trabalho; será feito em várias rodadas, começando por Finanças e IA. O progresso fica registrado no roadmap.
- Relatos de experiência pessoal atribuídos ao Marcos não podem ser verificados por mim; serão listados para sua confirmação.

## Detalhes técnicos
- Lotes revisados por sub-agentes em paralelo com busca na web; edições aplicadas e conferidas por mim.
- Checagem de `http://` em `scripts/` rodando no `prebuild`, com teste em `src/test`.
- Validar com `scripts/validate-https-redirects.mjs` contra o site publicado.
