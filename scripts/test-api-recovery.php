<?php
// Testa funções puras e fronteiras de publicação sem credenciais nem provedores.
$source = file_get_contents(__DIR__ . '/../public/api.php');
function loadApiFunction(string $name, string $source): void {
    $start = strpos($source, 'function ' . $name . '(');
    if ($start === false) throw new RuntimeException('Função ausente: ' . $name);
    $next = strpos($source, "\nfunction ", $start + 1);
    $text = substr($source, $start, $next === false ? null : $next - $start);
    // O fim da função principal é sempre uma chave no início de linha.
    $end = strpos($text, "\n}") + 2;
    eval(substr($text, 0, $end));
}
function check(bool $condition, string $label): void {
    if (!$condition) throw new RuntimeException($label);
    echo "OK: $label\n";
}
define('VC_TARGET_B3_POINTS', 240);
define('VC_BACKFILL_CRYPTO', ['BTC'=>'bitcoin','ETH'=>'ethereum']);
foreach (['normalizeMarketCoins', 'missingHistoryDates', 'historyRetryDelay', 'historyCoverageNeedsRepair', 'nextBackfillGroup', 'validHistorySnapshot', 'buildHistorySnapshot', 'publishHistorySnapshot', 'ensurePostViewsSchema'] as $name) loadApiFunction($name, $source);
check(normalizeMarketCoins(['error'=>'quota']) === [], 'Recusa erro de provedor sem sobrescrever cache de cripto');
$coins = normalizeMarketCoins(['bitcoin'=>['brl'=>10,'brl_24h_change'=>2]]);
check(count($coins) === 1 && $coins[0]['symbol'] === 'btc' && $coins[0]['current_price'] === 10.0, 'Normaliza preço real do endpoint simples');
$today = '2026-10-26';
$dates = [];
for ($day = 1; $day <= 365; $day++) $dates[] = date('Y-m-d', strtotime("$today -$day days"));
check(!historyCoverageNeedsRepair('crypto', $dates, $today), 'Ano completo com 365 datas não faz consultas adicionais');
$missing = $dates;
array_splice($missing, 150, 1);
check(historyCoverageNeedsRepair('crypto', $missing, $today), 'Detecta lacuna interna mesmo acima do antigo mínimo de 360 pontos');
$stale = array_map(fn($d) => date('Y-m-d', strtotime("$d -23 days")), $dates);
check(historyCoverageNeedsRepair('crypto', $stale, $today), 'Recupera ano com muitos registros mas parado desde 3 de outubro');
check(historyCoverageNeedsRepair('b3', array_slice($stale, 0, 240), $today), '240 registros antigos não impedem recuperação da B3');
function historyExpectedAssets(): array {
    return ['b3' => ['PETR4','VALE3','ITUB4','BBDC4','ABEV3','WEGE3','BBAS3','RENT3','MGLU3','SUZB3'],
        'crypto' => ['BTC','ETH','SOL','BNB','ADA','XRP','LINK','DOT'], 'currency' => ['USD','EUR','ARS','PYG'], 'metal' => ['XAU','XAG']];
}
$snapshot = ['generatedAt' => '2026-10-07T12:00:00Z', 'assets' => []];
foreach (historyExpectedAssets() as $type => $codes) {
    foreach ($codes as $code) {
        for ($i = 0; $i < ($type === 'b3' ? 180 : 300); $i++) {
            $snapshot['assets'][$type][$code][] = ['date' => date('Y-m-d', strtotime("2026-01-01 +$i days")), 'price' => $i + 1];
        }
    }
}
check(validHistorySnapshot(json_encode($snapshot)), 'Aceita os 24 ativos completos');
array_pop($snapshot['assets']['crypto']['BTC']);
check(validHistorySnapshot(json_encode($snapshot)), 'Aceita série parcial sem esconder ativos válidos');
$snapshot['assets']['crypto']['BTC'][0]['price'] = 0;
check(!validHistorySnapshot(json_encode($snapshot)), 'Rejeita preço inválido');
check(array_map('nextBackfillGroup', range(0, 5)) === ['b3','crypto','currency','b3','crypto','currency'], 'Nenhuma categoria fica permanentemente sem orçamento');

function refreshHistoryState(PDO $db): array { return []; }
$cacheFixture = sys_get_temp_dir() . '/vc-history-test-' . bin2hex(random_bytes(8));
mkdir($cacheFixture, 0700);
function cacheDir(): string { global $cacheFixture; return $cacheFixture; }
function dbCacheSave(PDO $db, string $widget, array $data): void {}
class RowsStatement extends PDOStatement {
    public array $rows = [];
    public function __construct(array $rows) { $this->rows = $rows; }
    public function fetchAll(int $mode = PDO::FETCH_DEFAULT, mixed ...$args): array { return $this->rows; }
}
class RowsPDO extends PDO {
    public array $rows = [];
    public function __construct(array $rows = []) { $this->rows = $rows; }
    public function query(string $query, ?int $fetchMode = null, mixed ...$args): PDOStatement|false { return new RowsStatement($this->rows); }
}
try {
    check(publishHistorySnapshot(new RowsPDO()) === ['published' => false, 'reason' => 'no_data'], 'Sem preços reais não publica dados inventados');
    $date = date('Y-m-d', strtotime('-3 days'));
    $pdo = new RowsPDO([['asset_type'=>'crypto', 'asset_code'=>'BTC', 'price_date'=>$date, 'price'=>10]]);
    $published = publishHistorySnapshot($pdo);
    check($published['published'] && $published['partial'], 'Publica série parcial real com aviso');
    $stored = json_decode(file_get_contents(cacheDir() . '/viciocode_history_snapshot.json'), true);
    check(count($stored['assets']['crypto']['BTC']) === 1 && count($stored['assets']['crypto']['ETH']) === 0, 'Não fabrica preços de ativos ausentes');
    $preserved = buildHistorySnapshot(new RowsPDO());
    check((float)$preserved['assets']['crypto']['BTC'][0]['price'] === 10.0, 'Mantém preço anterior quando coleta nova está vazia');
    check(historyRetryDelay(1) === 1800 && historyRetryDelay(2) === 3600 && historyRetryDelay(20) === 21600, 'Novas tentativas espaçadas de 30 minutos a 6 horas');
    $gap = date('Y-m-d', strtotime('-2 days'));
    check(in_array($gap, missingHistoryDates('crypto', [$date], date('Y-m-d')), true), 'Lista dias exatos que faltam');
    check(missingHistoryDates('b3', ['2026-12-18'], '2026-12-21', ['2026-12-18']) === [], 'Não inventa pregões em fins de semana');
    check(missingHistoryDates('b3', [], '2026-12-21', ['2026-12-18']) === ['2026-12-18'], 'Detecta pregão confirmado em outra ação');
} finally {
    foreach (glob($cacheFixture . '/*') as $file) unlink($file);
    rmdir($cacheFixture);
}

$db = new PDO('sqlite::memory:');
$db->exec('CREATE TABLE post_views (id INTEGER, slug TEXT)');
$db->exec("INSERT INTO post_views VALUES (1, 'leitura-antiga')");
ensurePostViewsSchema($db);
check($db->query('SELECT COUNT(*) FROM post_views')->fetchColumn() == 1, 'Não recria nem apaga tabela de leituras existente');

preg_match_all("/setcookie\('vc_oauth_state'.*?\);/s", $source, $cookies);
check(count($cookies[0]) === 2, 'Cria e remove o cookie de state');
foreach ($cookies[0] as $cookie) {
    check(str_contains($cookie, "'path' => '/'") && str_contains($cookie, "'httponly' => true") && str_contains($cookie, "'secure' => true") && str_contains($cookie, "'samesite' => 'Lax'"), 'Cookie OAuth chega ao api.php sem perder proteção');
}
check(str_contains($source, 'hash_equals($expectedState, $state)'), 'Validação obrigatória do state preservada');

// Exercita a API inteira em outro processo, sem banco e com configuração fictícia.
// Se o início OAuth voltar a depender do PDO, a resposta deixa de conter a URL.
$fixture = sys_get_temp_dir() . '/vc-google-test-' . bin2hex(random_bytes(8));
mkdir($fixture, 0700);
try {
    file_put_contents($fixture . '/api.php', $source);
    file_put_contents($fixture . '/.env.php', '<?php $GOOGLE_CLIENT_ID="test.apps.googleusercontent.com"; $GOOGLE_SECRET="test-only"; $AUTH_SECRET="test-only-not-a-production-key"; $DB_HOST=""; $DB_NAME=""; $DB_USER=""; $DB_PASS="";');
    $runner = '$_SERVER["REQUEST_METHOD"]="GET"; $_GET["action"]="google_auth_url"; require ' . var_export($fixture . '/api.php', true) . ';';
    $output = [];
    $status = 0;
    exec(escapeshellarg(PHP_BINARY) . ' -r ' . escapeshellarg($runner), $output, $status);
    $result = json_decode(implode("\n", $output), true);
    check($status === 0 && isset($result['url']), 'Inicia Google normalmente sem conexão MySQL');
    $url = parse_url($result['url']);
    parse_str($url['query'] ?? '', $params);
    check(($url['scheme'] ?? '') === 'https' && ($url['host'] ?? '') === 'accounts.google.com', 'Autorização usa apenas o Google oficial via HTTPS');
    check(($params['redirect_uri'] ?? '') === 'https://viciocode.com/auth/google', 'Retorno Google usa o endereço público registrado');
    check(strlen($params['state'] ?? '') === 64 && ($params['scope'] ?? '') === 'openid email profile', 'Início OAuth mantém state aleatório e escopos esperados');
} finally {
    foreach (['api.php', '.env.php'] as $file) unlink($fixture . '/' . $file);
    rmdir($fixture);
}
echo "Testes PHP concluídos.\n";