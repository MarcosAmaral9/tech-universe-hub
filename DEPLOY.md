# Deploy — VicioCode → Hostinger

## Preparação da fila social

- `npm run build` prepara automaticamente `dist/assets/social/queue.json` e duas artes JPEG por artigo, com as capas exatas de `posts.ts`: Instagram 1080×1350 e TikTok manual 1080×1920. O fluxo de envio existente leva esses arquivos junto das páginas; não precisa de novos segredos e não altera `api.php`.
- Para conferir separadamente: `npm run social:prepare`. Em testes, `STATIC_OUTPUT_DIR=/tmp/social-check` muda a pasta de saída; `SOCIAL_ARTWORK_LIMIT=1` limita somente as artes, não a fila completa.
- A fila é cronológica, sem duplicar slugs, com desempate por ID e dois horários relativos ao início da campanha (12h e 19h de Brasília). Não define uma data de início nem registra entregas fictícias.
- O Painel Social mostra todos os artigos com pesquisa, filtro, paginação, prévia, download JPEG e legenda base factual derivada do título/resumo. Preparar essas artes não chama Gemini.
- Automação começa desligada e é controlada pelo MySQL, independentemente do manifesto público. TikTok continua manual e não bloqueia o Instagram.

## Ativação do Instagram — release 2026-12-26.1

1. Aguarde o envio automático das páginas/artes terminar. Faça uma cópia privada do `api.php` atual fora de `public_html` e envie **`public/api.php` para `/public_html/api.php`**. O FTP automático preserva esse arquivo; não substitua `.env.php`, caches ou avatares.
2. Abra `https://viciocode.com/api.php?action=health`: deve mostrar `status: ok` e versão `2026-12-26.1`. Mantenha `$IG_ACCESS_TOKEN`, `$IG_USER_ID` e `$CRON_SECRET` somente no `.env.php` privado da Hostinger. Não precisa colocar token Meta no GitHub.
3. Entre como administrador em `/painel-social`. Em **Automação do Instagram**, clique **Sincronizar fila** e **Validar conta Instagram**. O primeiro sincronismo considera todo o manifesto entregue como acervo; artigos adicionados depois, com HTML canônico e JPEG 1080×1350 já presentes, viram novidades.
4. Clique **Publicar primeiro teste** e confirme: publica de verdade o primeiro artigo, AC Rogue, em @viciocode. Se a arte estiver em processamento, retome o mesmo botão depois; não cria outra publicação. Validação de identidade não garante permissão de publicar: esse teste verifica o token e `instagram_content_publish` (login unificado/Facebook) ou `instagram_business_content_publish` (login Instagram).
5. Só após confirmação do teste, clique **Ativar automação**. O artigo do teste é marcado publicado e não repete na campanha. **Pausar automação** impede novas chamadas automáticas; nada é enviado ao TikTok.
6. O workflow **Publica artigos no Instagram** usa o `HOSTINGER_CRON_SECRET` existente. Executa a cada 15 minutos para retomar contêineres e atender novidades, e após sucesso do **Deploy to Hostinger** em `main`. O servidor reserva o acervo apenas nas horas 12h/19h de Brasília, com um artigo por horário e máximo de dois antigos por dia. GitHub pode atrasar/omitir disparos; não garante minuto exato nem repõe horários perdidos. Novidades não consomem esses dois horários.

Endpoints privados: `GET social_status` (administrador), `POST social_control` (administrador), `POST social_refresh` (X-Cron-Secret). Tabelas `social_settings` e `social_posts` são preparadas após autenticação. A prévia não consulta nem publica no Instagram.

Uma trava cobre toda tarefa social; slug e horário são únicos. Antes de `media_publish`, o estado é persistido como `publishing`. Falha, resposta perdida ou interrupção exige revisão no painel e bloqueia a campanha, sem reenvio automático. Para confirmar entrega, informe o ID da publicação existente: a legenda obtida na Meta deve conter o endereço do artigo. Só erros anteriores à publicação (`container_not_ready`) permitem repreparar a arte. Tokens expirados devem ser renovados no painel Meta e atualizados no `.env.php`; esta etapa não implementa renovação automática.

Se for necessário rollback, pause a campanha e restaure o backup privado do PHP; mantenha as tabelas e estados de entrega para não repetir posts.

Pipeline automatizado que garante que **TODOS** os arquivos de `dist/`
(incluindo `dist/post/*.html` e `dist/sitemap.xml`) cheguem juntos no
`public_html/` da Hostinger. Nunca mais upload parcial.

## Comando único

```bash
npm run build
```

Faz, em ordem, com falha na primeira quebra:

1. `prebuild` — audita posts, verifica ordem editorial e **regenera**
   `public/sitemap.xml` + `public/sitemap-images.xml` a partir de
   `src/data/posts.ts` (sempre versionados no Git).
2. `vite build` — compila o bundle React e copia `public/` → `dist/`.
3. `generate-post-html.mjs` — pré-renderiza um `dist/post/<slug>.html`
   por post com `<title>`, `<link rel="canonical">`, `og:*` e JSON-LD
   próprios. Faz o Googlebot ver metadados corretos sem esperar JS.
4. `verify-build-output.mjs` — **guardião**: falha o build se qualquer
   post não tiver HTML pré-renderizado, se o `sitemap.xml` estiver
   incompleto, ou se o `index.html` ainda tiver boilerplate Lovable.

Se `npm run build` termina com `✅ dist/ pronto para deploy`, o
diretório está 100% correto para Hostinger.

## Opção A — Deploy automático (recomendado)

Cada push em `main` no GitHub dispara `.github/workflows/deploy-hostinger.yml`,
que builda e envia `dist/` inteiro por FTPS para `public_html/`.

O runner usa Node.js 22 e `npm install --no-audit --no-fund`, permitindo
resolver dependências quando o lockfile do ambiente estiver desatualizado.
Checkout e setup-node usam ações v5 (runtime Node.js 24), separado do Node.js
22 que compila o site. A publicação só ocorre se a compilação e suas
verificações terminarem com sucesso; confira o resultado em Actions.

Configuração única — adicione 3 secrets em
**GitHub → Settings → Secrets and variables → Actions**:

| Secret | Onde encontrar na Hostinger |
| --- | --- |
| `HOSTINGER_FTP_SERVER` | hPanel → Arquivos → Contas FTP → "Host FTP" (ex.: `ftp.viciocode.com`) |
| `HOSTINGER_FTP_USERNAME` | mesma tela — "Nome do usuário FTP" |
| `HOSTINGER_FTP_PASSWORD` | senha da conta FTP (crie/redefina lá mesmo) |

Recursos do workflow:
- **FTPS** (TLS) com o servidor da Hostinger, feito por `scripts/deploy-hostinger-ftp.sh` (lftp).
- Quedas de conexão são retomadas; ao final, o script confere o tamanho de cada arquivo no servidor e reenvia só os incompletos.
- A pasta de destino é detectada (`public_html` ou a raiz da conta FTP). Se necessário, defina a variável `HOSTINGER_FTP_DIR` em Settings → Secrets and variables → Actions → Variables.
- Depois do envio, o fluxo abre a página inicial e `/geek/star-wars` e avisa se o site público ainda não mostra a nova versão.
- **Não apaga** `api.php`, `cache/` nem uploads externos ao build.
- Após o upload, faz *ping* nos sitemaps do Google para reindexação.
- `concurrency: hostinger-deploy` — deploys enfileirados, sem sobreposição.

## Opção B — Upload manual via ZIP

```bash
npm run build
npm run deploy:zip     # gera viciocode-dist.zip
```

1. Abra o **Gerenciador de Arquivos** da Hostinger em `public_html/`.
2. Faça upload de `viciocode-dist.zip`.
3. Clique com o direito → **Extrair** → sobrescreva.
4. Apague o zip do servidor.

Preserva `.htaccess`, `sitemap.xml`, `robots.txt` e todos os
`post/*.html`. Zero risco de subconjunto.

## O que NÃO enviar / não sobrescrever

- `api.php` (backend PHP da Hostinger — mantido pelo `exclude:` do workflow).
- `cache/` (snapshots do cron de cotações — populados em produção).
- Uploads de usuários (avatares etc.) fora de `dist/`.

## Correção conjunta da API e das páginas — 7 de outubro de 2026

O deploy automático continua preservando `api.php`. **Um deploy só das páginas não resolve os erros do banco.**

1. Na Hostinger, baixe uma cópia do `api.php` atual para um local privado fora de `public_html`. Não deixe arquivos `.bak` públicos.
2. Verifique `/public_html/.env.php` (permissão 600 ou 640): nomes do banco e usuário exatamente como no hPanel, senha atual e usuário associado ao banco. Não envie credenciais pelo chat.
3. Confira `$GOOGLE_CLIENT_ID`, `$GOOGLE_SECRET` e `$AUTH_SECRET` no arquivo privado. No Google Cloud Console, o retorno autorizado deve ser exatamente `https://viciocode.com/auth/google`.
4. Envie **somente** `public/api.php` deste projeto para `/public_html/api.php`, substituindo o antigo; em seguida publique as páginas da mesma revisão pelo fluxo acima. Não substitua `.env.php`, `cache/` ou `avatars/`.
5. Abra `https://viciocode.com/api.php?action=health`. Deve retornar `status: ok` e `version: 2026-10-08.1`. Se retornar 503, consulte o log privado de erros PHP no hPanel: `database_configuration` indica campos ausentes; `database_connection` indica falha de conexão. Códigos do driver 1045/1044 indicam autenticação/permissões; 1049 indica banco desconhecido; 2002 indica serviço/host inacessível. Não publique esses logs.
6. O usuário MySQL precisa ler/gravar as tabelas e criar tabelas ausentes. `post_views` é criada somente quando inexistente; registros antigos são preservados. As tabelas de usuários/perfis devem estar instaladas conforme SQL documentado em `api.php`.
7. Confirme o cron protegido a cada 30 minutos. **Seu HTTP 200 confirma o início, não a conclusão do preenchimento.** Autenticado como administrador, consulte `/api.php?action=history_status`: confira os 24 ativos, pontos, erros da última tentativa, categoria seguinte e data de publicação. Limites ou recusas dos provedores podem impedir a primeira cópia completa; não serão substituídos por preços fictícios.
8. Após o cron publicar uma cópia completa, `/api.php?action=history_snapshot` deve retornar 200; navegue por categorias/períodos. Em falha posterior, a última cópia completa permanece disponível. Sem cópia, a página encerra a espera em até 10 segundos e informa indisponibilidade.
9. Abra um artigo, confira `/api.php?action=top_posts&period=week&limit=5` e o bloco Mais Lidos. Resultado `posts: []` significa semana sem leituras; erro 503 não é tratado como ausência de leituras. Teste Google com uma conta real e confirme acesso a Configurações.

**Reversão:** restaure o `api.php` privado anterior e as páginas da revisão anterior juntos; nunca reverta `.env.php` para senhas antigas, nunca apague preços ou leituras. A atualização não executa DROP/TRUNCATE.

Não há acesso ao hPanel/FTP neste ambiente: conexão real, agendamento e login completo continuam dependentes dessa publicação.

### Login Google — revisão de 8 de outubro de 2026

A geração de `google_auth_url` agora ocorre antes da conexão MySQL: clicar no botão não deve falhar por indisponibilidade do banco. O retorno `google_exchange` ainda exige banco operacional; a correção não contorna autenticação nem cria sessões sem conta validada. As credenciais Google são lidas do `.env.php` privado ou das variáveis de ambiente do servidor. Publique `api.php` manualmente e confirme uma entrada real com acesso a Configurações; um teste somente da URL de autorização não confirma o login completo.

### Testes antes da entrega

```bash
bunx vitest run src/test/historySnapshot.test.ts src/test/serviceRecovery.test.tsx
php -l public/api.php
php scripts/test-api-recovery.php
```

Os testes locais verificam integridade dos 24 ativos, preservação de leituras e cópias, alternância do cron, caminho seguro do cookie e troca única do código Google. Os testes da prévia simulam falhas e cópias para verificar a interface; não comprovam dados reais ou autenticação na Hostinger.

## Após o deploy — validação de indexação

1. Aguarde 1–2 minutos e teste 3 posts aleatórios:
   ```bash
   curl -s https://viciocode.com/post/gta-vi-2026 | grep -E '<title>|canonical'
   curl -s https://viciocode.com/post/cdb-2026-guia-completo | grep -E '<title>|canonical'
   curl -s https://viciocode.com/post/bdr-2026-como-investir-apple-amazon-google-b3 | grep -E '<title>|canonical'
   ```
   Todos devem retornar título único + canonical próprio.
2. No **Google Search Console** → **Sitemaps**, reenvie
   `https://viciocode.com/sitemap.xml`.
3. Em **Páginas**, clique **Validar correção** nos grupos "Duplicada
   sem canônica selecionada pelo usuário" e "Descoberta — não indexada".

## Configuração privada obrigatória da API

Crie ou atualize `/public_html/.env.php` diretamente na Hostinger. Esse arquivo
é bloqueado pelo `.htaccess` e não deve entrar no Git nem no ZIP:

```php
<?php
$DB_HOST = 'localhost';
$DB_NAME = 'NOME_DO_BANCO';
$DB_USER = 'USUARIO_DO_BANCO';
$DB_PASS = 'SENHA_NOVA_DO_BANCO';
$AUTH_SECRET = 'SEGREDO_ALEATORIO_COM_PELO_MENOS_64_CARACTERES';
$CRON_SECRET = 'OUTRO_SEGREDO_ALEATORIO_COM_PELO_MENOS_64_CARACTERES';
$ADMIN_EMAIL = 'EMAIL_DO_ADMINISTRADOR';
```

Como a senha antiga do banco apareceu no histórico do repositório, redefina-a
na Hostinger antes do próximo deploy e use somente a nova senha nesse arquivo.
O cron deve executar o comando abaixo, substituindo o valor pelo mesmo segredo
salvo no arquivo privado. Não coloque mais segredos na URL:

```bash
curl -fsS -X POST -H 'X-Cron-Secret: SEU_SEGREDO' 'https://viciocode.com/api.php?action=cron_refresh'
```

## Histórico de 1 ano (automático)
- Com `$BRAPI_TOKEN` no `.env.php`, o cron busca 1 ano por ação na brapi (CoinGecko para cripto, CDN diária para câmbio/metais) e grava no MySQL. Visitantes só leem o snapshot.
- hPanel → Avançado → Cron Jobs → a cada 15 min:
  `curl -s -X POST -H "X-Cron-Secret: SEU_CRON_SECRET" https://viciocode.com/api.php?action=cron_refresh`
- Progresso por ativo (protegido): `GET /api.php?action=history_status` com o mesmo header.

### Recuperação de lacunas — 26 de outubro de 2026

- Envie `public/api.php` atualizado para `/public_html/api.php`, preservando `.env.php` e `cache/`. A versão em `health` deve ser `2026-10-26.1`.
- O cron existente recupera datas faltantes antes de responder, usando até 240 segundos por execução. brapi e CoinGecko retornam o ano disponível por ativo; câmbio e metais precisam de uma consulta por data faltante, compartilhada pelos seis ativos. Não existe garantia de completar tudo em uma única execução: o tempo da Hostinger e as cotas dos provedores são respeitados, com retomada automática no próximo ciclo.
- Tokens ficam somente no arquivo privado: `$BRAPI_TOKEN`, `$ALPHA_VANTAGE_KEY` (reserva opcional), `$COINGECKO_API_KEY` (Demo) ou `$COINGECKO_PRO_API_KEY` (Pro). O acesso a 365 dias depende do plano contratado; token não desbloqueia recursos fora do plano.
- Os dados já publicáveis são publicados antes das consultas. A cópia anterior não é apagada se uma fonte falhar. O endpoint legado `history_bootstrap` agora usa o mesmo motor protegido, sem implementação separada.
- Confirme a tarefa automática no hPanel a cada 15 minutos com o POST e `X-Cron-Secret` documentados acima. Os visitantes não executam comandos e não usam tokens. Consulte `history_status` protegido para cobertura e `history_snapshot` público para confirmar HTTP 200; a prévia estática não executa PHP.


## Histórico com lacunas — revisão 21/12/2026

### Ativar o agendamento do GitHub
1. No repositório: Settings → Secrets and variables → Actions → New repository secret.
2. Nome `HOSTINGER_CRON_SECRET`; valor igual a `$CRON_SECRET` no `.env.php` privado da Hostinger. Não coloque no chat ou na URL.
3. Actions → Atualiza cotações na Hostinger → Run workflow. Agenda nos minutos 7 e 37, com possíveis atrasos do GitHub. O cron do hPanel pode continuar como reserva; a trava na Hostinger impede execução concorrente.
4. Actions → Verifica histórico e cotações → Run workflow. Agenda diária às 12:23 UTC. Verifica datas reais de cada ativo, widgets e lacunas com mais de dois dias; B3 tolera três dias de idade. O relógio da publicação sozinho não prova preço atualizado.
5. GitHub → Settings da conta → Notifications → Actions: habilite e-mails de falhas para as execuções desejadas. O fluxo não envia e-mail próprio; depende das notificações do GitHub.

O resultado `incomplete_provider_day` de câmbio/metais é registrado como aviso, sem reprovar a atualização. Falhas de autenticação, conexão, resposta inválida, cotações atuais e outros erros de recuperação continuam reprovando. A verificação diária continua alertando lacunas antigas: uma atualização bem-sucedida não garante histórico completo.

### Enviar a API atualizada (não vai no envio automático)
1. Baixe `/public_html/api.php` atual e guarde fora de `public_html` como backup privado.
2. Envie `public/api.php` da revisão atual para `/public_html/api.php`. Preserve `.env.php`, `cache/`, `avatars/` e MySQL.
3. Aguarde o envio automático das páginas da mesma revisão; abra `/api.php?action=health` e confirme `2026-12-21.1`.
4. Execute o cron protegido. Ele atualiza cotações atuais primeiro e usa o tempo restante para lacunas, em até 260 segundos de trabalho. Cripto: no máximo dois históricos por rodada, com 15 segundos de pausa; falhas recebem novas tentativas de 30 minutos a 6 horas. Limites do plano da fonte ainda podem impedir recuperação.
5. Abra `/api.php?action=history_snapshot`: deve retornar 200 se existir qualquer preço válido. `partial`, `state` e `missing_dates` identificam o que falta. Gráficos preservam dados reais e não ligam lacunas. B3 usa datas de pregão confirmadas por outras séries, não uma lista presumida de feriados; um dia ausente em todas as ações não pode ser identificado como pregão com certeza.
6. Câmbio/metais usam o espelho oficial do mesmo conjunto de dados quando a CDN falha. Isso não garante dados que o provedor não possui. Não foi adicionada fonte de preços incompatíveis para cripto.

### Abertura imediata
A publicação consulta somente `history_snapshot` público e incorpora a cópia validada no JavaScript. O GitHub guarda a última cópia em seu cache. Se a consulta falhar, preserva a cópia; sem nenhuma cópia real, publica normalmente, sem preços inventados. Na página, a cópia inicial aparece antes da resposta da API e é atualizada numa única consulta agregada. Cache do GitHub pode expirar; a primeira publicação depende de uma resposta pública válida.

### Verificação e reversão
`bun run test -- --maxWorkers=2 src/test/marketRecovery.test.ts src/test/historySnapshot.test.ts src/test/serviceRecovery.test.tsx` e `php scripts/test-api-recovery.php`. Testes não alteram MySQL real nem consultam provedores. Em falha após upload, restaure o backup privado de `api.php` e páginas da revisão correspondente, sem apagar históricos ou segredos.

## Reels com trilha embutida — release 2026-12-30.2

1. Mantenha a campanha pausada. O teste anterior de AC Rogue em imagem continua registrado: não será reenviado. A nova API também bloqueia automaticamente as rodadas até confirmar um teste próprio de Reel.
2. Faça backup privado e envie `public/api.php` para `/public_html/api.php`, sem substituir `.env.php`. Confira `health`: `ok`, versão `2026-12-30.2`.
3. Execute **Deploy to Hostinger** no GitHub. Ele consulta `POST social_batch` com `HOSTINGER_CRON_SECRET` (só retorna slug/estado), gera os próximos 40 pendentes do acervo, todos os novos do registro e AC Unity para teste (sem publicar novamente automaticamente). Qualquer erro nessa consulta aborta a preparação: não presume artigos publicados. FFmpeg valida MP4 H.264, AAC 48kHz, 1080×1920, oito segundos e até 64 MB. JSON com SHA-256 acompanha cada vídeo; a API não publica um arquivo incompleto.
4. Abra o Painel Social da Hostinger, mantenha a campanha pausada e use **Sincronizar fila → Validar conta Instagram → Preparar novo teste de AC Unity → Publicar teste de Reel**. A preparação exige confirmação explícita, guarda a entrega antiga de Unity no histórico privado e não publica nada sozinha. O teste repete somente AC Unity com o novo volume; retomadas usam o mesmo contêiner. Confira o Reel com som e só depois clique **Ativar automação**. AC Rogue permanece publicado; após Unity o acervo segue em AC Syndicate, artigo 3.
5. O mesmo MP4 com som e a mesma legenda ficam na fila para download e uso manual no TikTok. Não selecione música adicional no TikTok para manter o áudio igual.

A versão v2 aumenta a amplitude em 40% (ganho 1,4), sem saturação nas amostras validadas. A automação exige um teste confirmado desta versão: o teste anterior não a habilita.

A trilha instrumental é sintetizada por `scripts/lib-social-reels.mjs`, sem samples, músicas, gravações ou serviços de terceiros. A origem acompanha os arquivos; não depende da Audio API nem de permissão de reutilização do catálogo da Meta. Não é possível garantir ausência de reivindicações automáticas das plataformas. As capas mantêm os direitos existentes dos artigos.

O envio diário às 09:17 UTC (06:17 de Brasília) repõe os próximos 40; envios após alterações também preparam novidades. O agendamento do Instagram continua a cada 15 minutos, com acervo às 12h/19h de Brasília e prioridade para novidades. GitHub pode atrasar ou omitir rodadas. Os vídeos ficam preservados na Hostinger, sem exclusão automática; acompanhe espaço da hospedagem. Se ocorrer revisão ou resposta incerta, pause e confira; não recrie publicação.

Preparação local: `npm run social:reels`, depois de preparar a fila. Para testes isolados, `SOCIAL_BATCH_FILE` aponta para um JSON de estados de teste; produção usa apenas o endpoint protegido. Antes do upload da nova API, o envio normal das páginas continua, com aviso e sem geração de Reels.

Prévia local: os vídeos preparados em `public/assets/social/reels` cobrem os artigos 3 a 42 e AC Unity (41 MP4). O manifesto marca `localPreview: true`: não representa estados reais de entrega. O envio à Hostinger substitui o manifesto pela seleção autenticada do MySQL. `SOCIAL_LOCAL_PREVIEW=1` serve apenas para preparar essa prévia explicitamente solicitada, sem inventar estados no banco.
