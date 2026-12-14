# HTTPS e .htaccess em todo o site

## Situação atual (testada no site publicado)
- `http://viciocode.com` → 301 para `https://viciocode.com` (ok) e HSTS ativo.
- `http://www.viciocode.com` → 301 para `https://www.viciocode.com` (deveria ir direto para sem www).
- `https://www.viciocode.com/financas` responde 200: o www não redireciona, o que cria páginas duplicadas para o Google. O `.htaccess` do projeto já tem essa regra, então o arquivo publicado na Hostinger está desatualizado.
- Ainda há 5 links `http://` dentro dos artigos.

## Passos
1. Revisar o `.htaccess` do projeto: www e http → `https://viciocode.com` em um único 301, HSTS, sem quebrar `api.php`, `ads.txt`, sitemaps e rotas do site.
2. Garantir que o `.htaccess` seja incluído na publicação (e que a publicação automática não o pule).
3. Trocar os 5 links `http://` por `https://`.
4. Conferir canonical, og:url, sitemaps, feeds RSS, robots.txt e o HTML gerado: tudo em `https://viciocode.com`.
5. Adicionar checagem no build que falha se aparecer `http://` ou `www.` nesses arquivos.
6. Depois de você enviar o `.htaccess` atualizado à Hostinger, testar de novo http, www e https em home, categorias, artigos, api.php e ads.txt.

## Detalhes técnicos
- Usar `scripts/validate-https-redirects.mjs` contra o site publicado.
- Não tenho acesso ao hPanel; se o arquivo não subir sozinho, explico o envio manual para `public_html/`.
