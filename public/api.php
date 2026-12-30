<?php
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('X-XSS-Protection: 1; mode=block');
header('Referrer-Policy: strict-origin-when-cross-origin');
header('Strict-Transport-Security: max-age=31536000; includeSubDomains; preload');
header('Cache-Control: no-store, no-cache, must-revalidate');
/**
 * VICIO<CODE> API — Comments + Auth
 * MySQL via Hostinger phpMyAdmin.
 *
 * SETUP:
 * 1. Hostinger hPanel → Databases → MySQL Databases
 * 2. Crie o banco, usuário e atribua permissões
 * 3. Configure as credenciais exclusivamente no .env.php privado
 * 4. Execute o SQL ao final deste arquivo no phpMyAdmin
 */

// Suprime erros PHP para não quebrar o JSON output
ini_set('display_errors', '0');
error_reporting(E_ALL);
ini_set('log_errors', '1');

function logServiceFailure(string $category, ?Throwable $error = null): string {
    $id = bin2hex(random_bytes(8));
    // Nunca registrar mensagens, SQL, URLs, credenciais ou respostas dos provedores.
    $driverCode = $error instanceof PDOException ? (int)($error->errorInfo[1] ?? 0) : 0;
    error_log(json_encode(['event' => 'vc_service_failure', 'id' => $id,
        'category' => $category, 'driver_code' => $driverCode]));
    return $id;
}
function serviceUnavailable(string $category, ?Throwable $error = null): void {
    $id = logServiceFailure($category, $error);
    http_response_code(503);
    header('Retry-After: 60');
    echo json_encode(['error' => 'Serviço temporariamente indisponível. Tente novamente mais tarde.',
        'code' => 'unavailable', 'reference' => $id]);
    exit;
}
set_exception_handler(function (Throwable $error): void { serviceUnavailable('unhandled', $error); });

header('Content-Type: application/json');
// API same-origin: não permita que sites de terceiros leiam ou alterem dados.
$requestOrigin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = ['https://viciocode.com', 'https://www.viciocode.com'];
if ($requestOrigin !== '' && in_array($requestOrigin, $allowedOrigins, true)) {
    header('Access-Control-Allow-Origin: ' . $requestOrigin);
    header('Vary: Origin');
}
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Cron-Secret');
header('Access-Control-Allow-Credentials: true');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

// ========== CHAVES DE API (Painel Social + Google OAuth + B3) ==========
// Crie/edite o arquivo /public_html/.env.php na Hostinger com o conteúdo:
//   <?php
//   $GEMINI_KEY       = 'AIza...';  // aistudio.google.com — gratuito, sem cartão
//   $GOOGLE_CLIENT_ID = 'XXXXXXX.apps.googleusercontent.com';
//   $GOOGLE_SECRET    = 'GOCSPX-...';
//   $BRAPI_TOKEN      = 'token-fornecido-pela-brapi';
$GEMINI_KEY       = '';
$GOOGLE_CLIENT_ID = '';
$GOOGLE_SECRET    = '';
$BRAPI_TOKEN      = '';
$COINGECKO_API_KEY = '';
$COINGECKO_PRO_API_KEY = '';
$_env_file = __DIR__ . '/.env.php';
if (file_exists($_env_file)) {
    include $_env_file;
}
$GOOGLE_CLIENT_ID = trim($GOOGLE_CLIENT_ID ?: (getenv('GOOGLE_CLIENT_ID') ?: ''));
$GOOGLE_SECRET = trim($GOOGLE_SECRET ?: (getenv('GOOGLE_SECRET') ?: ''));
$BRAPI_TOKEN = trim($BRAPI_TOKEN ?: (getenv('BRAPI_TOKEN') ?: ''));
$COINGECKO_API_KEY = trim($COINGECKO_API_KEY ?: (getenv('COINGECKO_API_KEY') ?: ''));
$COINGECKO_PRO_API_KEY = trim($COINGECKO_PRO_API_KEY ?: (getenv('COINGECKO_PRO_API_KEY') ?: ''));
// ======================================================================

// Credenciais obrigatoriamente externas ao código versionado.
$DB_HOST = $DB_HOST ?? getenv('DB_HOST') ?: '';
$DB_NAME = $DB_NAME ?? getenv('DB_NAME') ?: '';
$DB_USER = $DB_USER ?? getenv('DB_USER') ?: '';
$DB_PASS = $DB_PASS ?? getenv('DB_PASS') ?: '';

// URL base do site (usada no redirect_uri do OAuth)
define('SITE_URL', 'https://viciocode.com');

// Diretório para avatars (relativo à raiz pública)
define('AVATAR_DIR', __DIR__ . '/avatars/');
define('AVATAR_URL', '/avatars/');

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? '';

// ─── Sessão assinada (HMAC) + verificação de administrador ───────────────────
// Tudo roda no MySQL/PHP da Hostinger — nenhuma dependência externa de auth.
// Defina no /public_html/.env.php:
//   $AUTH_SECRET = 'string-longa-aleatoria';
//   $ADMIN_EMAIL = 'viciocode01@gmail.com';
if (!isset($AUTH_SECRET) || !$AUTH_SECRET) {
    $AUTH_SECRET = getenv('AUTH_SECRET') ?: '';
}
if (!isset($ADMIN_EMAIL) || !$ADMIN_EMAIL) {
    $ADMIN_EMAIL = getenv('ADMIN_EMAIL') ?: '';
}
define('AUTH_SECRET', $AUTH_SECRET);
define('ADMIN_EMAIL', strtolower(trim($ADMIN_EMAIL)));
define('SESSION_TTL', 60 * 60 * 24 * 30); // 30 dias

function b64u(string $s): string { return rtrim(strtr(base64_encode($s), '+/', '-_'), '='); }
function b64u_dec(string $s): string { return base64_decode(strtr($s, '-_', '+/')); }

/** Cria um token de sessão assinado (payload.assinatura). */
function issueSessionToken(string $userId, string $email): string {
    if (AUTH_SECRET === '') throw new RuntimeException('Autenticação não configurada');
    $payload = b64u(json_encode([
        'sub' => $userId,
        'email' => strtolower($email),
        'exp' => time() + SESSION_TTL,
    ]));
    $sig = b64u(hash_hmac('sha256', $payload, AUTH_SECRET, true));
    return $payload . '.' . $sig;
}

/** Valida o token e devolve os dados do usuário, ou null. */
function verifySessionToken(?string $token): ?array {
    if (AUTH_SECRET === '' || !$token || substr_count($token, '.') !== 1) return null;
    [$payload, $sig] = explode('.', $token, 2);
    $expected = b64u(hash_hmac('sha256', $payload, AUTH_SECRET, true));
    if (!hash_equals($expected, $sig)) return null;
    $data = json_decode(b64u_dec($payload), true);
    if (!is_array($data) || empty($data['sub']) || empty($data['exp'])) return null;
    if ((int)$data['exp'] < time()) return null;
    return $data;
}

/** Lê exclusivamente a sessão do cookie HttpOnly. */
function requestToken(): ?string {
    $t = $_COOKIE['vc_session'] ?? '';
    return $t ? trim($t) : null;
}

function setSessionCookie(string $token): void {
    setcookie('vc_session', $token, [
        'expires' => time() + SESSION_TTL,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Strict',
    ]);
}

function requireUser(): array {
    $claims = verifySessionToken(requestToken());
    if (!$claims) {
        http_response_code(401);
        echo json_encode(['error' => 'Autenticação obrigatória']);
        exit;
    }
    return $claims;
}

function requireCronSecret(): void {
    $expected = $GLOBALS['CRON_SECRET'] ?? getenv('CRON_SECRET') ?: '';
    $received = $_SERVER['HTTP_X_CRON_SECRET'] ?? '';
    if ($expected === '' || $received === '' || !hash_equals($expected, $received)) {
        http_response_code(403);
        echo json_encode(['error' => 'Acesso negado']);
        exit;
    }
}

function enforceRateLimit(string $scope, int $maxAttempts, int $windowSeconds): void {
    $ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
    $key = hash('sha256', $scope . '|' . $ip);
    $path = cacheDir() . '/rate_' . $key . '.json';
    $now = time();
    $fh = @fopen($path, 'c+');
    if (!$fh || !flock($fh, LOCK_EX)) {
        if ($fh) fclose($fh);
        return;
    }
    $raw = stream_get_contents($fh);
    $state = $raw ? json_decode($raw, true) : null;
    if (!is_array($state) || ($state['started'] ?? 0) + $windowSeconds <= $now) {
        $state = ['started' => $now, 'count' => 0];
    }
    $state['count']++;
    ftruncate($fh, 0);
    rewind($fh);
    fwrite($fh, json_encode($state));
    fflush($fh);
    flock($fh, LOCK_UN);
    fclose($fh);
    if ($state['count'] > $maxAttempts) {
        header('Retry-After: ' . max(1, ($state['started'] + $windowSeconds) - $now));
        http_response_code(429);
        echo json_encode(['error' => 'Muitas tentativas. Aguarde alguns minutos e tente novamente.']);
        exit;
    }
}

/**
 * Garante que quem chamou é o administrador (confere o e-mail do token contra
 * a tabela users no MySQL). Encerra a requisição em caso de falha.
 */
function requireAdmin(?PDO $pdo = null): array {
    $claims = verifySessionToken(requestToken());
    if (!$claims) {
        http_response_code(401);
        echo json_encode(['error' => 'Autenticação obrigatória']);
        exit;
    }
    $email = strtolower($claims['email'] ?? '');
    if (!$pdo instanceof PDO) {
        http_response_code(503);
        echo json_encode(['error' => 'Banco de dados indisponível']);
        exit;
    }
    $stmt = $pdo->prepare('SELECT email FROM users WHERE id = :id LIMIT 1');
    $stmt->execute([':id' => $claims['sub']]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) {
        http_response_code(401);
        echo json_encode(['error' => 'Sessão inválida']);
        exit;
    }
    $email = strtolower($row['email']);
    if ($email !== ADMIN_EMAIL) {
        http_response_code(403);
        echo json_encode(['error' => 'Acesso restrito ao administrador']);
        exit;
    }
    return ['id' => $claims['sub'], 'email' => $email];
}



// ─── Helper: fetch HTTP com curl (preferido) ou file_get_contents ─────────────
function httpGet(string $url, int $timeout = 10, array $extraHeaders = []): ?string {
    // Tenta curl primeiro (mais confiável no Hostinger)
    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        $headers = array_merge(['Accept: application/json'], $extraHeaders);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => $timeout,
            CURLOPT_FOLLOWLOCATION => true,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_USERAGENT      => 'Mozilla/5.0 (compatible; VicioCode/1.0)',
            CURLOPT_HTTPHEADER     => $headers,
        ]);
        $result = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        return $result !== false && $httpCode >= 200 && $httpCode < 300 ? $result : null;
    }
    // Fallback para file_get_contents
    if (ini_get('allow_url_fopen')) {
        $headerStr = "Accept: application/json\r\nUser-Agent: Mozilla/5.0 (compatible; VicioCode/1.0)\r\n";
        foreach ($extraHeaders as $h) { $headerStr .= $h . "\r\n"; }
        $ctx = stream_context_create(['http' => [
            'timeout'       => $timeout,
            'ignore_errors' => true,
            'header'        => $headerStr,
        ]]);
        $result = @file_get_contents($url, false, $ctx);
        $status = $http_response_header[0] ?? '';
        return $result !== false && preg_match('/\s2\d\d\s/', $status) ? $result : null;
    }
    return null;
}

// ─── Helper: diretório de cache (usa __DIR__ para maior compatibilidade) ───────
function cacheDir(): string {
    $dir = __DIR__ . '/cache';
    if (!is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
    return is_writable($dir) ? $dir : sys_get_temp_dir();
}

// ─── Helpers: cache centralizado no banco MySQL ───────────────────────────────
// Lê do banco se o cache for válido (mesmo dia + dentro do TTL em minutos)
function dbCacheGet(PDO $pdo, string $widget, int $ttlMinutes): ?array {
    try {
        $stmt = $pdo->prepare(
            'SELECT data, fetched_at, fetch_date FROM widget_cache WHERE widget = :w LIMIT 1'
        );
        $stmt->execute([':w' => $widget]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) return null;

        $today      = date('Y-m-d');
        $fetchedTs  = strtotime($row['fetched_at']);
        $ageMin     = (time() - $fetchedTs) / 60;

        // FIX: removida restricao de mesmo dia (causava falha a meia-noite)
        // Valido se: dentro do TTL (independente do dia)
        if ($ageMin < $ttlMinutes) {
            $decoded = json_decode($row['data'], true);
            if ($decoded && isset($decoded['_meta'])) {
                // Sobrescreve updatedAt e expiresAt com os valores reais do banco
                // Isso garante que TODOS os usuários vejam o mesmo timestamp e countdown
                $decoded['_meta']['updatedAt'] = date('c', $fetchedTs);
                $decoded['_meta']['expiresAt']  = date('c', $fetchedTs + $ttlMinutes * 60);
                $decoded['_meta']['from_cache'] = true;
            }
            return $decoded;
        }
        return null; // expirado
    } catch (Exception $e) {
        return null;
    }
}

// Salva no banco e incrementa o contador de requisições do dia
function dbCacheSave(PDO $pdo, string $widget, array $data): void {
    try {
        $today = date('Y-m-d');
        $json  = json_encode($data);
        $pdo->prepare(
            'INSERT INTO widget_cache (widget, data, fetch_date, req_count)
             VALUES (:w, :d, :date, 1)
             ON DUPLICATE KEY UPDATE
               data       = VALUES(data),
               fetched_at = NOW(),
               fetch_date = VALUES(fetch_date),
               req_count  = IF(fetch_date = VALUES(fetch_date), req_count + 1, 1)'
        )->execute([':w' => $widget, ':d' => $json, ':date' => $today]);
    } catch (Exception $e) {
        // falha silenciosa — continua sem cache de banco
    }
}

// ─── Helper: conexão ao banco lazy (reusada por proxies de widget) ───────────
$_pdoInstance = null;
function getPdo(): ?PDO {
    global $_pdoInstance, $DB_HOST, $DB_NAME, $DB_USER, $DB_PASS;
    if ($_pdoInstance) return $_pdoInstance;
    if ($DB_HOST === '' || $DB_NAME === '' || $DB_USER === '' || $DB_PASS === '') { logServiceFailure('database_configuration'); return null; }
    try {
        $_pdoInstance = new PDO(
            "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
            $DB_USER, $DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 3]
        );
        return $_pdoInstance;
    } catch (Exception $e) {
        logServiceFailure('database_connection', $e);
        return null; // DB indisponível — usa cache de arquivo
    }
}

// Garante que o cron encontre toda a estrutura necessária mesmo após um banco vazio.
function ensureMarketHistorySchema(PDO $db): void {
    $db->exec("CREATE TABLE IF NOT EXISTS widget_cache (
        widget VARCHAR(20) PRIMARY KEY,
        data LONGTEXT NOT NULL,
        fetched_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        fetch_date DATE NOT NULL,
        req_count INT DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $db->exec("CREATE TABLE IF NOT EXISTS price_history (
        id INT AUTO_INCREMENT PRIMARY KEY,
        asset_type VARCHAR(10) NOT NULL,
        asset_code VARCHAR(20) NOT NULL,
        price DECIMAL(20,6) NOT NULL,
        price_date DATE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY unique_asset_date (asset_type, asset_code, price_date),
        INDEX idx_type_code (asset_type, asset_code),
        INDEX idx_date (price_date)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    $db->exec("CREATE TABLE IF NOT EXISTS history_backfill_state (
        asset_type VARCHAR(10) NOT NULL,
        asset_code VARCHAR(20) NOT NULL,
        points INT NOT NULL DEFAULT 0,
        first_date DATE NULL,
        last_date DATE NULL,
        is_complete TINYINT(1) NOT NULL DEFAULT 0,
        last_attempt_at DATETIME NULL,
        last_error VARCHAR(255) NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (asset_type, asset_code)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}

// ─── GET: diagnóstico — não precisa de banco ──────────────────────────────────
if ($method === 'GET' && $action === 'ping') {
    requireAdmin(getPdo());
    $cacheDir = __DIR__ . '/cache';
    @mkdir($cacheDir, 0755, true);

    // Cria tabela widget_cache se não existir (idempotente)
    try {
        $tmpPdo = new PDO(
            "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
            $DB_USER, $DB_PASS, [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $tmpPdo->exec("CREATE TABLE IF NOT EXISTS widget_cache (
            widget      VARCHAR(20) PRIMARY KEY,
            data        LONGTEXT NOT NULL,
            fetched_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            fetch_date  DATE NOT NULL,
            req_count   INT DEFAULT 0
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
        $tmpPdo->exec("CREATE TABLE IF NOT EXISTS price_history (
            id          INT AUTO_INCREMENT PRIMARY KEY,
            asset_type  VARCHAR(10) NOT NULL,
            asset_code  VARCHAR(20) NOT NULL,
            price       DECIMAL(20,6) NOT NULL,
            price_date  DATE NOT NULL,
            created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            UNIQUE KEY unique_asset_date (asset_type, asset_code, price_date),
            INDEX idx_type_code (asset_type, asset_code),
            INDEX idx_date (price_date)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
        // FIX: adiciona indice idx_date se nao existir (para tabelas ja criadas)
        try { $tmpPdo->exec("ALTER TABLE price_history ADD INDEX idx_date (price_date)"); } catch (Exception $e2) {}
    } catch (Exception $e) {}

    // Testa conexão com banco
    $dbStatus = 'NÃO testado';
    try {
        $testPdo = new PDO(
            "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
            $DB_USER, $DB_PASS,
            [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
        );
        $testPdo->query('SELECT 1');
        $dbStatus = 'conectado ✓';
    } catch (PDOException $e) {
        $dbStatus = 'indisponível';
    }

    // Testa tabelas existentes
    $tables = [];
    try {
        if (isset($testPdo)) {
            $rows = $testPdo->query("SHOW TABLES")->fetchAll(PDO::FETCH_COLUMN);
            $tables = $rows;
        }
    } catch (Exception $e) {}

    // Status do cache de widgets no banco
    $widgetCacheStatus = [];
    try {
        if (isset($testPdo)) {
            $rows = $testPdo->query(
                "SELECT widget, fetch_date, fetched_at, req_count, LENGTH(data) as data_bytes FROM widget_cache"
            )->fetchAll(PDO::FETCH_ASSOC);
            foreach ($rows as $row) {
                $widgetCacheStatus[$row['widget']] = [
                    'fetch_date'  => $row['fetch_date'],
                    'fetched_at'  => $row['fetched_at'],
                    'req_count'   => $row['req_count'],
                    'data_kb'     => round($row['data_bytes'] / 1024, 1),
                    'age_minutes' => round((time() - strtotime($row['fetched_at'])) / 60, 1),
                ];
            }
        }
    } catch (Exception $e) {
        $widgetCacheStatus = ['error' => $e->getMessage()];
    }

    // Testa alcançabilidade das APIs externas
    $apiReach = [];
    $testUrls = [
        'fawazahmed' => 'https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/brl.min.json',
        'frankfurter'=> 'https://api.frankfurter.app/latest?from=BRL&to=USD',
        'coingecko'  => 'https://api.coingecko.com/api/v3/ping',
        'brapi'      => 'https://brapi.dev/api/quote/PETR4?fundamental=false',
    ];
    foreach ($testUrls as $name => $url) {
        if (function_exists('curl_init')) {
            $ch = curl_init($url);
            curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>5, CURLOPT_NOBODY=>false, CURLOPT_USERAGENT=>'VicioCode/1.0']);
            if ($name === 'brapi' && !empty($BRAPI_TOKEN)) {
                curl_setopt($ch, CURLOPT_HTTPHEADER, ["Authorization: Bearer {$BRAPI_TOKEN}"]);
            }
            $res  = curl_exec($ch);
            $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $err  = curl_error($ch);
            curl_close($ch);
            $apiReach[$name] = $err ? "ERRO: $err" : "HTTP $code";
        } else {
            $apiReach[$name] = 'curl indisponível';
        }
    }

    echo json_encode([
        'status'          => 'ok',
        'php'             => PHP_VERSION,
        'time'            => date('Y-m-d H:i:s'),
        'pdo_mysql'       => extension_loaded('pdo_mysql') ? 'disponível' : 'AUSENTE',
        'curl'            => function_exists('curl_init') ? 'disponível' : 'AUSENTE',
        'allow_url_fopen' => ini_get('allow_url_fopen') ? 'ativado' : 'desativado',
        'cache_dir'       => is_writable(cacheDir()) ? 'gravável' : 'SEM PERMISSÃO',
        'env_file'        => file_exists(__DIR__ . '/.env.php') ? 'encontrado' : 'NÃO encontrado',
        'google_key'      => !empty($GOOGLE_CLIENT_ID) ? 'configurado' : 'NÃO configurado',
        'gemini'          => !empty($GEMINI_KEY) ? 'configurado' : 'NÃO configurado',
        'brapi_token'     => !empty($BRAPI_TOKEN) ? 'configurado' : 'NÃO configurado',
        'database'        => $dbStatus,
        'tables'          => $tables,
        'widget_cache'    => $widgetCacheStatus,
        'api_reach'       => $apiReach,
    ]);
    exit;
}

// ─── POST: limpa cache de widgets (admin only) ───────────────────────────────
if ($method === 'POST' && $action === 'clear_widget_cache') {
    requireAdmin(getPdo());
    $widget = $_POST['widget'] ?? null; // null = clear all
    $cleared = [];
    if ($db = getPdo()) {
        if ($widget) {
            $db->prepare("DELETE FROM widget_cache WHERE widget = :w")->execute([':w' => $widget]);
            $cleared[] = $widget;
        } else {
            $db->exec("DELETE FROM widget_cache");
            $cleared = ['b3', 'rates', 'crypto'];
        }
    }
    // Also clear file caches
    foreach (['viciocode_b3_v2.json', 'viciocode_rates_v2.json', 'viciocode_crypto.json', 'viciocode_history_snapshot.json'] as $f) {
        $fp = cacheDir() . '/' . $f;
        if (file_exists($fp)) { @unlink($fp); $cleared[] = "$f deleted"; }
    }
    echo json_encode(['cleared' => $cleared, 'time' => date('c')]);
    exit;
}

// ─── GET: testa conectividade de cada widget em tempo real ───────────────────
if ($method === 'GET' && $action === 'test_widgets') {
    requireAdmin(getPdo());
    $results = [];

    // Test new rates sources
    // 1. fawazahmed via jsDelivr
    $rawFw = httpGet('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/brl.min.json', 6);
    $dataFw = $rawFw ? json_decode($rawFw, true) : null;
    $brl = $dataFw['brl'] ?? [];
    $results['rates_fawazahmed'] = [
        'reached'    => $rawFw !== null,
        'usd_in_brl' => isset($brl['usd']) && $brl['usd'] > 0 ? round(1/$brl['usd'],4) : null,
        'xau_in_brl' => isset($brl['xau']) && $brl['xau'] > 0 ? round(1/$brl['xau'],2) : null,
        'xag_in_brl' => isset($brl['xag']) && $brl['xag'] > 0 ? round(1/$brl['xag'],4) : null,
        'ars_in_brl' => isset($brl['ars']) && $brl['ars'] > 0 ? round(1/$brl['ars'],6) : null,
    ];
    // 2. frankfurter (ECB)
    $rawFr = httpGet('https://api.frankfurter.app/latest?from=BRL&to=USD,EUR', 5);
    $dataFr = $rawFr ? json_decode($rawFr, true) : null;
    $results['rates_frankfurter'] = [
        'reached'    => $rawFr !== null,
        'usd_in_brl' => isset($dataFr['rates']['USD']) ? round(1/$dataFr['rates']['USD'],4) : null,
        'eur_in_brl' => isset($dataFr['rates']['EUR']) ? round(1/$dataFr['rates']['EUR'],4) : null,
    ];


    // Test crypto (CoinGecko)
    $raw = httpGet($cgBase . '/simple/price?ids=bitcoin&vs_currencies=brl', 8);
    if ($raw) {
        $data = json_decode($raw, true);
        $results['crypto'] = [
            'status'   => isset($data['bitcoin']) ? 'ok' : 'resposta inesperada',
            'btc_brl'  => $data['bitcoin']['brl'] ?? null,
            'raw'      => substr($raw, 0, 100),
        ];
    } else {
        $results['crypto'] = ['status' => 'FALHOU'];
    }

    // Test B3 (brapi.dev)
    $token = $BRAPI_TOKEN ?? '';
    $headers = $token ? ["Authorization: Bearer {$token}", 'Accept: application/json'] : ['Accept: application/json'];
    $raw = null;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://brapi.dev/api/quote/PETR4?fundamental=false');
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 8, CURLOPT_HTTPHEADER => $headers, CURLOPT_SSL_VERIFYPEER => true]);
        $raw = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
    }
    if ($raw) {
        $data = json_decode($raw, true);
        $results['b3'] = [
            'status'     => !empty($data['results']) ? 'ok' : 'erro',
            'http_code'  => $httpCode ?? null,
            'has_token'  => !empty($token),
            'PETR4_price'=> $data['results'][0]['regularMarketPrice'] ?? null,
            'error_msg'  => $data['error'] ?? $data['message'] ?? null,
        ];
    } else {
        $results['b3'] = ['status' => 'FALHOU', 'has_token' => !empty($token)];
    }

    echo json_encode($results, JSON_PRETTY_PRINT);
    exit;
}


// ─── GET: câmbio + metais — SOMENTE leitura de cache ────────────────────────
// Os dados são atualizados EXCLUSIVAMENTE pelo cron_refresh.
// Este endpoint apenas lê do MySQL/arquivo de cache.
if ($method === 'GET' && $action === 'rates') {
    $db = getPdo();
    if ($db) {
        $cached = dbCacheGet($db, 'rates', 60); // TTL alto — serve qualquer dado recente
        if ($cached) { $cached['_meta']['from_cache'] = true; echo json_encode($cached); exit; }
    }
    // Fallback: arquivo de cache
    $CACHE_FILE = cacheDir() . '/viciocode_rates_v2.json';
    if (file_exists($CACHE_FILE)) {
        $raw = file_get_contents($CACHE_FILE);
        if ($raw) { echo $raw; exit; }
    }
    http_response_code(503);
    echo json_encode(['error' => 'Dados de câmbio indisponíveis — aguarde o cron']);
    exit;
}


// ─── GET: criptomoedas — SOMENTE leitura de cache ───────────────────────────
// Os dados são atualizados EXCLUSIVAMENTE pelo cron_refresh.
if ($method === 'GET' && $action === 'crypto') {
    $db = getPdo();
    if ($db) {
        $cached = dbCacheGet($db, 'crypto', 60);
        if ($cached) { $cached['_meta']['from_cache'] = true; echo json_encode($cached); exit; }
    }
    $CACHE_FILE = cacheDir() . '/viciocode_crypto.json';
    if (file_exists($CACHE_FILE)) {
        $raw = file_get_contents($CACHE_FILE);
        if ($raw) { echo $raw; exit; }
    }
    http_response_code(503);
    echo json_encode(['error' => 'Dados de cripto indisponíveis — aguarde o cron']);
    exit;
}

// ─── GET: B3 — SOMENTE leitura de cache ─────────────────────────────────────
// Os dados são atualizados EXCLUSIVAMENTE pelo cron_refresh.
if ($method === 'GET' && $action === 'b3') {
    $db = getPdo();
    if ($db) {
        $cached = dbCacheGet($db, 'b3', 60);
        if ($cached) { $cached['_meta']['from_cache'] = true; echo json_encode($cached); exit; }
    }
    $CACHE_FILE = cacheDir() . '/viciocode_b3_v2.json';
    if (file_exists($CACHE_FILE)) {
        $raw = file_get_contents($CACHE_FILE);
        if ($raw) { echo $raw; exit; }
    }
    http_response_code(503);
    echo json_encode(['error' => 'Dados B3 indisponíveis — aguarde o cron']);
    exit;
}


// ─── Helper: salva snapshot de preços no histórico ──────────────────────────
function saveHistorySnapshots(PDO $pdo, string $assetType, array $assets, ?string $priceDate = null): void {
    $today = $priceDate ?? date('Y-m-d');
    if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $today)) return;
    $stmt = $pdo->prepare(
        'INSERT INTO price_history (asset_type, asset_code, price, price_date)
         VALUES (:type, :code, :price, :date)
         ON DUPLICATE KEY UPDATE price = VALUES(price)'
    );
    foreach ($assets as $code => $price) {
        if ($price > 0) {
            $stmt->execute([':type' => $assetType, ':code' => $code, ':price' => $price, ':date' => $today]);
        }
    }
}

// ═══════════════════════════════════════════════════════════════════════════
// MOTOR DE PREENCHIMENTO AUTOMÁTICO DO HISTÓRICO (self-healing backfill)
// Substitui a necessidade de abrir manualmente ?action=history_bootstrap.
// Roda em fatias exclusivamente no cron_refresh protegido; visitas somente leem snapshots.
// ═══════════════════════════════════════════════════════════════════════════

const VC_BACKFILL_CRYPTO = [
    'BTC' => 'bitcoin', 'ETH' => 'ethereum', 'SOL' => 'solana', 'BNB' => 'binancecoin',
    'ADA' => 'cardano', 'XRP' => 'ripple', 'LINK' => 'chainlink', 'DOT' => 'polkadot',
];
const VC_BACKFILL_CURRENCIES = ['usd' => 'USD', 'eur' => 'EUR', 'ars' => 'ARS', 'pyg' => 'PYG'];
const VC_BACKFILL_B3 = ['PETR4','VALE3','ITUB4','BBDC4','ABEV3','WEGE3','BBAS3','RENT3','MGLU3','SUZB3'];
const VC_TARGET_B3_POINTS = 240;
const VC_TARGET_DAILY_POINTS = 360;

function historyExpectedAssets(): array {
    return [
        'b3' => VC_BACKFILL_B3,
        'crypto' => array_keys(VC_BACKFILL_CRYPTO),
        'currency' => array_values(VC_BACKFILL_CURRENCIES),
        'metal' => ['XAU', 'XAG'],
    ];
}

function refreshHistoryState(PDO $db, array $errors = []): array {
    $stats = [];
    $stmt = $db->query(
        'SELECT asset_type, asset_code, COUNT(*) points, MIN(price_date) first_date, MAX(price_date) last_date
         FROM price_history WHERE price_date >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)
         GROUP BY asset_type, asset_code'
    );
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $stats[$row['asset_type']][$row['asset_code']] = $row;
    }
    $upsert = $db->prepare(
        'INSERT INTO history_backfill_state
         (asset_type, asset_code, points, first_date, last_date, is_complete, last_attempt_at, last_error)
         VALUES (:type, :code, :points, :first_date, :last_date, :complete, NOW(), :error)
         ON DUPLICATE KEY UPDATE points=VALUES(points), first_date=VALUES(first_date),
         last_date=VALUES(last_date), is_complete=VALUES(is_complete),
         last_attempt_at=IF(VALUES(last_error) IS NULL, last_attempt_at, NOW()),
          last_error=IF(VALUES(is_complete)=1, NULL, COALESCE(VALUES(last_error), last_error))'
    );
    $state = [];
    foreach (historyExpectedAssets() as $type => $codes) {
        foreach ($codes as $code) {
            $row = $stats[$type][$code] ?? [];
            $points = (int)($row['points'] ?? 0);
            $minimum = $type === 'b3' ? 90 : 300;
            $complete = $points >= $minimum;
            $error = $errors[$type][$code]['error'] ?? (in_array($type, ['currency', 'metal'], true) ? ($errors['currency_error'] ?? null) : null);
            $upsert->execute([
                ':type' => $type, ':code' => $code, ':points' => $points,
                ':first_date' => $row['first_date'] ?? null,
                ':last_date' => $row['last_date'] ?? null,
                ':complete' => $complete ? 1 : 0, ':error' => $error,
            ]);
            $state[$type][$code] = [
                'points' => $points,
                'first_date' => $row['first_date'] ?? null,
                'last_date' => $row['last_date'] ?? null,
                'complete' => $complete,
            ];
        }
    }
    return $state;
}

// Datas de pregão confirmadas pelas séries da B3; não presumir feriados.
function missingHistoryDates(string $type, array $dates, string $today, array $tradingDates = []): array {
    $known = array_fill_keys($dates, true);
    $end = new DateTimeImmutable($today);
    $start = $end->modify('-365 days')->format('Y-m-d');
    if ($type === 'b3') {
        $expected = array_values(array_unique(array_filter($tradingDates, fn($d) => $d >= $start && $d < $today
            && (int)(new DateTimeImmutable($d))->format('N') <= 5)));
        sort($expected);
    } else {
        $expected = [];
        for ($i = 365; $i >= 1; $i--) $expected[] = $end->modify("-{$i} days")->format('Y-m-d');
    }
    return array_values(array_filter($expected, fn($d) => !isset($known[$d])));
}

function buildHistorySnapshot(PDO $db): ?array {
    $state = refreshHistoryState($db);
    $rows = $db->query(
        'SELECT asset_type, asset_code, price_date, price FROM price_history
         WHERE price_date >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)
         ORDER BY asset_type, asset_code, price_date ASC'
    )->fetchAll(PDO::FETCH_ASSOC);
    $series = ['b3' => [], 'crypto' => [], 'currency' => [], 'metal' => []];
    // Mantém preços anteriores válidos se uma nova coleta estiver incompleta.
    $old = @file_get_contents(cacheDir() . '/viciocode_history_snapshot.json');
    $previous = validHistorySnapshot($old) ? json_decode($old, true) : null;
    $start = date('Y-m-d', strtotime('-365 days'));
    foreach (historyExpectedAssets() as $type => $codes) {
        foreach ($codes as $code) {
            $series[$type][$code] = [];
            foreach ($previous['assets'][$type][$code] ?? [] as $point) {
                if ($point['date'] >= $start) $series[$type][$code][$point['date']] = $point;
            }
        }
    }
    foreach ($rows as $row) {
        $type = $row['asset_type']; $code = $row['asset_code'];
        if (!isset($series[$type][$code])) continue;
        $price = (float)$row['price'];
        if (!is_finite($price) || $price <= 0) continue;
        $series[$type][$code][$row['price_date']] = ['date' => $row['price_date'], 'price' => $price];
    }
    $tradingDates = [];
    foreach ($series['b3'] as $points) $tradingDates = array_merge($tradingDates, array_keys($points));
    $partial = false; $total = 0;
    foreach ($series as $type => &$assets) {
        foreach ($assets as $code => &$points) {
            ksort($points); $points = array_values($points); $total += count($points);
            $dates = array_column($points, 'date');
            $missing = missingHistoryDates($type, $dates, date('Y-m-d'), $tradingDates);
            $complete = !historyCoverageNeedsRepair($type, $dates, date('Y-m-d'), $tradingDates);
            $state[$type][$code] = ['points' => count($points), 'last_date' => end($dates) ?: null,
                'first_date' => $dates[0] ?? null, 'complete' => $complete, 'missing_dates' => $missing];
            if (!$complete) $partial = true;
        }
        unset($points);
    }
    unset($assets);
    if ($total === 0) return null;
    return ['version' => 2, 'generatedAt' => date('c'), 'periods' => [7,30,90,365],
        'assets' => $series, 'state' => $state, 'partial' => $partial];
}

function publishHistorySnapshot(PDO $db): array {
    $snapshot = buildHistorySnapshot($db);
    if (!$snapshot) return ['published' => false, 'reason' => 'no_data'];
    $json = json_encode($snapshot, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    if (!$json) return ['published' => false, 'reason' => 'encode_failed'];
    if (!validHistorySnapshot($json)) return ['published' => false, 'reason' => 'invalid_series'];
    $path = cacheDir() . '/viciocode_history_snapshot.json';
    $tmp = $path . '.' . bin2hex(random_bytes(4)) . '.tmp';
    if (@file_put_contents($tmp, $json, LOCK_EX) === false || !@rename($tmp, $path)) {
        @unlink($tmp);
        return ['published' => false, 'reason' => 'write_failed'];
    }
    dbCacheSave($db, 'history_snapshot', $snapshot);
    return ['published' => true, 'partial' => $snapshot['partial'], 'bytes' => strlen($json), 'generatedAt' => $snapshot['generatedAt']];
}

function validHistorySnapshot($json): bool {
    $snapshot = is_string($json) ? json_decode($json, true) : null;
    if (!is_array($snapshot) || empty($snapshot['generatedAt']) || strtotime($snapshot['generatedAt']) === false) return false;
    $total = 0;
    foreach (historyExpectedAssets() as $type => $codes) {
        foreach ($codes as $code) {
            $points = $snapshot['assets'][$type][$code] ?? null;
            if (!is_array($points)) return false;
            $total += count($points);
            $previous = '';
            foreach ($points as $point) {
                $date = $point['date'] ?? '';
                if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $date) || date('Y-m-d', strtotime($date) ?: 0) !== $date || $date <= $previous
                    || !is_numeric($point['price'] ?? null) || !is_finite((float)$point['price']) || $point['price'] <= 0) return false;
                $previous = $date;
            }
        }
    }
    return $total > 0;
}

function serveHistorySnapshot(): void {
    $path = cacheDir() . '/viciocode_history_snapshot.json';
    $json = file_exists($path) ? @file_get_contents($path) : false;
    if (!validHistorySnapshot($json)) {
        $json = false;
        $db = getPdo();
        if ($db) {
            try {
                // Somente leitura: nenhum CREATE, preenchimento ou publicação por visitantes.
                $stmt = $db->prepare('SELECT data FROM widget_cache WHERE widget = :widget LIMIT 1');
                $stmt->execute([':widget' => 'history_snapshot']);
                $stored = $stmt->fetchColumn();
                if (validHistorySnapshot($stored)) $json = $stored;
            } catch (Throwable $e) { logServiceFailure('snapshot_read', $e); }
        }
    }
    if (!$json) {
        http_response_code(503);
        header('Retry-After: 60');
        echo json_encode(['error' => 'Histórico ainda indisponível', 'code' => 'snapshot_unavailable']);
        exit;
    }
    $etag = '"' . hash('sha256', $json) . '"';
    header('Cache-Control: public, max-age=300, stale-while-revalidate=86400');
    header('ETag: ' . $etag);
    if (trim($_SERVER['HTTP_IF_NONE_MATCH'] ?? '') === $etag) {
        http_response_code(304);
        exit;
    }
    echo $json;
    exit;
}

// Trava simples baseada em arquivo: evita execuções simultâneas e respeita
// um intervalo mínimo entre tentativas do mesmo alvo.
function backfillTryLock(string $key, int $minIntervalSec): bool {
    $path = cacheDir() . '/vc_bf_' . preg_replace('/[^A-Za-z0-9_.-]/', '', $key) . '.lock';
    if (file_exists($path) && (time() - (int)@filemtime($path)) < $minIntervalSec) return false;
    $fh = @fopen($path, 'c');
    if (!$fh) return false;
    if (!flock($fh, LOCK_EX | LOCK_NB)) { fclose($fh); return false; }
    @touch($path);
    flock($fh, LOCK_UN);
    fclose($fh);
    return true;
}

function backfillCountPoints(PDO $db, string $type, string $code, int $days): int {
    $stmt = $db->prepare('SELECT COUNT(*) FROM price_history WHERE asset_type = :t AND asset_code = :c AND price_date >= DATE_SUB(CURDATE(), INTERVAL :d DAY)');
    $stmt->execute([':t' => $type, ':c' => $code, ':d' => $days]);
    return (int)$stmt->fetchColumn();
}

// A cobertura é verificada por datas, não apenas pelo total de registros antigos.
function historyCoverageNeedsRepair(string $type, array $dates, string $today, array $tradingDates = []): bool {
    $end = new DateTimeImmutable($today);
    $start = $end->modify('-365 days')->format('Y-m-d');
    $dates = array_values(array_unique(array_filter($dates, fn($d) => $d >= $start && $d < $today)));
    sort($dates);
    if ($type === 'b3') {
        // Pregões não incluem fins de semana/feriados; não inventar fechamento nesses dias.
        return !empty(missingHistoryDates($type, $dates, $today, $tradingDates)) || count($dates) < VC_TARGET_B3_POINTS || empty($dates)
            || end($dates) < $end->modify('-4 days')->format('Y-m-d');
    }
    $known = array_fill_keys($dates, true);
    for ($i = 1; $i <= 365; $i++) {
        if (!isset($known[$end->modify("-{$i} days")->format('Y-m-d')])) return true;
    }
    return false;
}

function historyDates(PDO $db, string $type, string $code): array {
    $stmt = $db->prepare('SELECT price_date FROM price_history WHERE asset_type=:t AND asset_code=:c AND price_date >= DATE_SUB(CURDATE(), INTERVAL 365 DAY) ORDER BY price_date');
    $stmt->execute([':t' => $type, ':c' => $code]);
    return $stmt->fetchAll(PDO::FETCH_COLUMN);
}

function coingeckoConfig(): array {
    $pro = (string)($GLOBALS['COINGECKO_PRO_API_KEY'] ?? '');
    $demo = (string)($GLOBALS['COINGECKO_API_KEY'] ?? '');
    return $pro !== '' ? ['https://pro-api.coingecko.com/api/v3', ["x-cg-pro-api-key: {$pro}"]]
        : ['https://api.coingecko.com/api/v3', $demo !== '' ? ["x-cg-demo-api-key: {$demo}"] : []];
}

// Uma moeda = uma resposta com o ano disponível no plano do provedor.
function normalizeMarketCoins($data): array {
    if (!is_array($data)) return [];
    $coins = [];
    foreach (VC_BACKFILL_CRYPTO as $symbol => $id) {
        foreach ($data as $coin) {
            if (is_array($coin) && ($coin['id'] ?? '') === $id && is_numeric($coin['current_price'] ?? null)
                && is_finite((float)$coin['current_price']) && $coin['current_price'] > 0) {
                $coin['symbol'] = strtolower($symbol); $coins[] = $coin; break;
            }
        }
        if (empty($data[$id]) || !is_numeric($data[$id]['brl'] ?? null) || $data[$id]['brl'] <= 0) continue;
        $coins[] = ['id' => $id, 'symbol' => strtolower($symbol), 'current_price' => (float)$data[$id]['brl'],
            'price_change_percentage_24h' => $data[$id]['brl_24h_change'] ?? null];
    }
    return $coins;
}

function backfillCrypto(PDO $db, string $sym, string $coinId, int $days = 365): array {
    [$base, $headers] = coingeckoConfig();
    $cgDays = min(max($days, 30), 365);
    $raw = httpGet("{$base}/coins/{$coinId}/market_chart?vs_currency=brl&days={$cgDays}", 15, $headers);
    $data = $raw ? json_decode($raw, true) : null;
    if (empty($data['prices'])) return ['error' => 'crypto_history_unavailable_check_plan_or_quota'];
    $byDate = [];
    foreach ($data['prices'] as $point) {
        if (!is_array($point) || !is_numeric($point[0] ?? null) || !is_numeric($point[1] ?? null)) continue;
        $price = (float)$point[1];
        if (!is_finite($price) || $price <= 0) continue;
        $date = gmdate('Y-m-d', (int)($point[0] / 1000));
        if ($date < gmdate('Y-m-d', strtotime('-365 days')) || $date > gmdate('Y-m-d')) continue;
        $byDate[$date] = round($price, 6);
    }
    ksort($byDate);
    $ins = $db->prepare('INSERT INTO price_history (asset_type, asset_code, price, price_date) VALUES ("crypto", :code, :price, :date) ON DUPLICATE KEY UPDATE price = VALUES(price)');
    $existing = array_fill_keys(historyDates($db, 'crypto', $sym), true);
    foreach ($byDate as $d => $p) if (!isset($existing[$d])) $ins->execute([':code' => $sym, ':price' => $p, ':date' => $d]);
    return ['saved' => count($byDate), 'source' => 'coingecko'];
}

// Um dia de câmbio + metais = 1 requisição fawazahmed (CDN, sem limite)
function backfillCurrencyDay(PDO $db, string $dateStr): int {
    $raw = httpGet("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@{$dateStr}/v1/currencies/brl.min.json", 8);
    $data = $raw ? json_decode($raw, true) : null;
    if (($data['date'] ?? '') !== $dateStr || count(array_intersect(['usd','eur','ars','pyg','xau','xag'], array_keys($data['brl'] ?? []))) < 6) {
        $fallback = httpGet("https://{$dateStr}.currency-api.pages.dev/v1/currencies/brl.min.json", 8);
        $alternative = $fallback ? json_decode($fallback, true) : null;
        if (($alternative['date'] ?? '') === $dateStr) $data = $alternative;
    }
    if (($data['date'] ?? '') !== $dateStr) return 0;
    $brl = $data['brl'] ?? [];
    if (empty($brl)) return 0;

    $ins = $db->prepare('INSERT INTO price_history (asset_type, asset_code, price, price_date) VALUES (:type, :code, :price, :date) ON DUPLICATE KEY UPDATE price = VALUES(price)');
    $saved = 0;
    foreach (VC_BACKFILL_CURRENCIES as $cur => $sym) {
        $rate = $brl[$cur] ?? null;
        if ($rate && $rate > 0) { $ins->execute([':type' => 'currency', ':code' => $sym, ':price' => round(1 / $rate, 6), ':date' => $dateStr]); $saved++; }
    }
    $TROY = 31.1035;
    if (!empty($brl['xau'])) { $ins->execute([':type' => 'metal', ':code' => 'XAU', ':price' => round(1 / $brl['xau'] / $TROY * 0.75, 4), ':date' => $dateStr]); $saved++; }
    if (!empty($brl['xag'])) { $ins->execute([':type' => 'metal', ':code' => 'XAG', ':price' => round(1 / $brl['xag'] / $TROY * 0.925, 4), ':date' => $dateStr]); $saved++; }
    return $saved;
}

// Converte a resposta histórica da brapi em [data => fechamento], ignorando pontos inválidos.
function parseBrapiHistory($data): array {
    $points = $data['results'][0]['historicalDataPrice'] ?? null;
    if (!is_array($points)) return [];
    $byDate = [];
    foreach ($points as $p) {
        $close = isset($p['close']) && is_numeric($p['close']) ? (float)$p['close'] : 0.0;
        $ts = isset($p['date']) && is_numeric($p['date']) ? (int)$p['date'] : 0;
        if ($close <= 0 || $ts <= 0) continue;
        $byDate[gmdate('Y-m-d', $ts)] = round($close, 2);
    }
    ksort($byDate);
    return $byDate;
}

// Uma ação B3 = 1 requisição brapi (token do .env.php, 1 ano), Alpha Vantage ou Yahoo como reserva
function backfillB3(PDO $db, string $sym, int $days, string $avKey = ''): array {
    $existing = array_fill_keys(historyDates($db, 'b3', $sym), true);
    $ins = $db->prepare('INSERT INTO price_history (asset_type, asset_code, price, price_date) VALUES ("b3", :code, :price, :date) ON DUPLICATE KEY UPDATE price = VALUES(price)');

    $brapiToken = (string)($GLOBALS['BRAPI_TOKEN'] ?? '');
    if ($brapiToken !== '') {
        $raw = httpGet("https://brapi.dev/api/quote/{$sym}?range=1y&interval=1d", 20,
            ["Authorization: Bearer {$brapiToken}", 'Accept: application/json']);
        $byDate = $raw ? parseBrapiHistory(json_decode($raw, true)) : [];
        if (count($byDate) >= 20) {
            foreach ($byDate as $d => $p) if (!isset($existing[$d])) $ins->execute([':code' => $sym, ':price' => $p, ':date' => $d]);
            return ['saved' => count($byDate), 'source' => 'brapi'];
        }
    }


    if ($avKey !== '') {
        $size = $days >= 100 ? 'full' : 'compact';
        $raw = httpGet("https://www.alphavantage.co/query?function=TIME_SERIES_DAILY&symbol={$sym}.SAO&outputsize={$size}&apikey={$avKey}", 20);
        $data = $raw ? json_decode($raw, true) : null;
        if (!empty($data['Time Series (Daily)'])) {
            $saved = 0;
            foreach ($data['Time Series (Daily)'] as $date => $ohlcv) {
                $close = (float)($ohlcv['4. close'] ?? 0);
                if ($close > 0 && !isset($existing[$date])) { $ins->execute([':code' => $sym, ':price' => round($close, 2), ':date' => $date]); $saved++; }
            }
            return ['saved' => $saved, 'source' => 'alpha-vantage'];
        }
    }

    // Fallback gratuito: Yahoo Finance chart (histórico diário retroativo)
    $range = $days > 180 ? '1y' : ($days > 60 ? '6mo' : '3mo');
    $raw = httpGet("https://query1.finance.yahoo.com/v8/finance/chart/{$sym}.SA?interval=1d&range={$range}", 12, ['User-Agent: Mozilla/5.0 (compatible; VicioCode/1.0)']);
    if (!$raw) return ['error' => 'fetch_failed'];
    $data = json_decode($raw, true);
    $res = $data['chart']['result'][0] ?? null;
    $stamps = $res['timestamp'] ?? null;
    $closes = $res['indicators']['quote'][0]['close'] ?? null;
    if (!is_array($stamps) || !is_array($closes)) return ['error' => 'no_data'];

    $saved = 0;
    foreach ($stamps as $i => $ts) {
        $close = $closes[$i] ?? null;
        if ($close === null || $close <= 0) continue;
        $date = date('Y-m-d', (int)$ts);
        if (!isset($existing[$date])) $ins->execute([':code' => $sym, ':price' => round((float)$close, 2), ':date' => $date]);
        $saved++;
    }
    return ['saved' => $saved, 'source' => 'yahoo'];
}

/**
 * Executa um passo de preenchimento dentro de um orçamento de tempo.
 * Alterna categorias e ativos entre ciclos para impedir bloqueio por um provedor.
 */
function nextBackfillGroup(int $cursor): string {
    return ['b3', 'crypto', 'currency'][$cursor % 3];
}

function historyRetryDelay(int $failures): int {
    return min(21600, 1800 * (2 ** min(4, max(0, $failures - 1))));
}

function historyRetryReady(string $key): bool {
    $path = cacheDir() . '/vc_history_retries.json';
    $state = json_decode((string)@file_get_contents($path), true) ?: [];
    return (int)($state[$key]['next'] ?? 0) <= time();
}

function recordHistoryRetry(string $key, bool $failed): void {
    $path = cacheDir() . '/vc_history_retries.json';
    $state = json_decode((string)@file_get_contents($path), true) ?: [];
    if (!$failed) unset($state[$key]);
    else {
        $failures = (int)($state[$key]['failures'] ?? 0) + 1;
        $state[$key] = ['failures' => $failures, 'next' => time() + historyRetryDelay($failures)];
    }
    @file_put_contents($path, json_encode($state), LOCK_EX);
}

function runBackfillStep(PDO $db, float $maxSeconds = 40.0, ?string $onlyType = null, ?string $onlyCode = null): array {
    $t0 = microtime(true);
    $left = fn() => $maxSeconds - (microtime(true) - $t0);
    $lock = @fopen(cacheDir() . '/vc_backfill_execution.lock', 'c');
    if (!$lock || !flock($lock, LOCK_EX | LOCK_NB)) {
        if ($lock) fclose($lock);
        return ['skipped' => 'locked'];
    }
    $cursorPath = cacheDir() . '/vc_backfill_cursor.json';
    $cursor = json_decode((string)@file_get_contents($cursorPath), true);
    if (!is_array($cursor)) $cursor = ['group' => 0, 'b3' => 0, 'crypto' => 0, 'day' => 0];
    $group = $onlyType === 'metal' ? 'currency' : ($onlyType ?? nextBackfillGroup((int)($cursor['group'] ?? 0)));
    if ($onlyType === null) $cursor['group'] = ((int)($cursor['group'] ?? 0) + 1) % 3;
    $done = ['group' => $group];
    $tradingDates = $group === 'b3' ? $db->query("SELECT DISTINCT price_date FROM price_history WHERE asset_type='b3' AND price_date >= DATE_SUB(CURDATE(), INTERVAL 365 DAY)")->fetchAll(PDO::FETCH_COLUMN) : [];
    $attempts = 0;
    try {
        if ($group === 'b3' || $group === 'crypto') {
            $codes = $group === 'b3' ? VC_BACKFILL_B3 : array_keys(VC_BACKFILL_CRYPTO);
            $count = count($codes);
            for ($n = 0; $n < $count; $n++) {
                // Orçamento suficiente para o pior timeout de uma chamada (B3: 20+12s).
                if ($left() < ($group === 'b3' ? 53 : 31) || ($group === 'crypto' && $attempts >= 2)) break;
                $index = (int)($cursor[$group] ?? 0) % $count;
                $sym = $codes[$index];
                $cursor[$group] = ($index + 1) % $count;
                if ($onlyCode && strtoupper($onlyCode) !== $sym) continue;
                // Meta de 1 ano: ~240 pregões na B3, 360 dias corridos em cripto.
                if (!historyCoverageNeedsRepair($group, historyDates($db, $group, $sym), date('Y-m-d'), $tradingDates)) continue;
                // Tenta novamente no próximo ciclo sem repetir chamadas na mesma execução.
                if (!historyRetryReady($group . '_' . $sym) || !backfillTryLock($group . '_' . $sym, 900)) continue;
                $attempts++;
                try {
                    $done[$group][$sym] = $group === 'b3'
                        ? backfillB3($db, $sym, 365, (string)($GLOBALS['ALPHA_VANTAGE_KEY'] ?? ''))
                        : backfillCrypto($db, $sym, VC_BACKFILL_CRYPTO[$sym], 365);
                } catch (Throwable $e) {
                    logServiceFailure('backfill_' . $group, $e);
                    $done[$group][$sym] = ['error' => 'storage_or_provider_failure'];
                }
                recordHistoryRetry($group . '_' . $sym, !empty($done[$group][$sym]['error']));
                // Máximo de duas consultas históricas por rodada, com pausa real.
                usleep($group === 'crypto' ? 15000000 : 800000);
            }
        } elseif ($group === 'currency') {
            for ($n = 0; $n < 365 && $left() >= 17; $n++) {
                $index = (int)($cursor['day'] ?? 0) % 365;
                $cursor['day'] = ($index + 1) % 365;
                $daysAgo = $index + 1;
                $dateStr = date('Y-m-d', strtotime("-{$daysAgo} days"));
                $stmt = $db->prepare('SELECT COUNT(*) FROM price_history WHERE ((asset_type="currency" AND asset_code IN ("USD","EUR","ARS","PYG")) OR (asset_type="metal" AND asset_code IN ("XAU","XAG"))) AND price_date = :d');
                $stmt->execute([':d' => $dateStr]);
                if ((int)$stmt->fetchColumn() >= 6) continue;
                if (!historyRetryReady('currency_' . $dateStr)) continue;
                $saved = backfillCurrencyDay($db, $dateStr);
                recordHistoryRetry('currency_' . $dateStr, $saved < 6);
                $done['currency_days'] = ($done['currency_days'] ?? 0) + ($saved === 6 ? 1 : 0);
                if ($saved < 6) $done['currency_error'] = 'incomplete_provider_day';
                usleep(120000);
            }
        }
    } finally {
        @file_put_contents($cursorPath, json_encode($cursor), LOCK_EX);
        flock($lock, LOCK_UN);
        fclose($lock);
    }
    $done['elapsed_ms'] = round((microtime(true) - $t0) * 1000);
    return $done;
}

// Recuperação na própria tarefa protegida, antes de responder (sem trabalho pós-resposta).
function runHistoryRecovery(PDO $db, float $maxSeconds = 240.0): array {
    $started = microtime(true);
    $results = [];
    // Publica primeiro os dados já disponíveis, mesmo se provedores falharem depois.
    $publication = publishHistorySnapshot($db);
    for ($i = 0; $i < 3; $i++) {
        $remaining = $maxSeconds - (microtime(true) - $started);
        if ($remaining < 17) break;
        $step = runBackfillStep($db, $remaining / (3 - $i));
        $results[] = $step;
        refreshHistoryState($db, $step);
        $next = publishHistorySnapshot($db);
        if (!empty($next['published'])) $publication = $next;
    }
    return ['steps' => $results, 'snapshot' => $publication,
        'elapsed_ms' => round((microtime(true) - $started) * 1000)];
}

// ─── GET: histórico de preços armazenados ──────────────────────────────────
if ($method === 'GET' && $action === 'history') {
    $type = $_GET['type'] ?? '';
    $code = $_GET['code'] ?? '';
    $days = min(max((int)($_GET['days'] ?? 90), 1), 400);

    if (!in_array($type, ['b3', 'crypto', 'currency', 'metal'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Tipo inválido. Use: b3, crypto, currency, metal']);
        exit;
    }
    if (!preg_match('/^[A-Za-z0-9]{2,20}$/', $code)) {
        http_response_code(400);
        echo json_encode(['error' => 'Código inválido']);
        exit;
    }

    $db = getPdo();
    if (!$db) {
        http_response_code(503);
        echo json_encode(['error' => 'Banco indisponível']);
        exit;
    }

    $stmt = $db->prepare(
        'SELECT price_date, price FROM price_history
         WHERE asset_type = :type AND asset_code = :code AND price_date >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
         ORDER BY price_date ASC'
    );
    $stmt->execute([':type' => $type, ':code' => strtoupper($code), ':days' => $days]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode([
        'type' => $type,
        'code' => strtoupper($code),
        'days' => $days,
        'points' => array_map(fn($r) => ['date' => $r['price_date'], 'price' => (float)$r['price']], $rows),
        'count' => count($rows),
        'backfilling' => false,
    ]);
    exit;
}

// Uma única leitura pública, preparada antecipadamente pelo cron.
if ($method === 'GET' && $action === 'history_snapshot') {
    serveHistorySnapshot();
}


// ─── GET: endpoint unificado — b3 + crypto + rates em 1 requisição ──────────
// Serve do cache já existente de cada widget (sem novas chamadas a APIs externas)
// TTL = menor TTL entre os três (rates = 3 min)
// ─── GET: endpoint unificado — SOMENTE leitura de cache, NUNCA chama APIs externas
// Os dados são sempre servidos do banco MySQL ou arquivo de cache.
// A atualização dos dados é feita EXCLUSIVAMENTE pelo cron_refresh (cron job).
// Isso garante: zero requisições de API por visita de usuário.
if ($method === 'GET' && $action === 'all') {
    $db = getPdo();

    // Lê do banco sem limite de TTL — serve qualquer dado válido que exista
    // (o cron garante que os dados estejam frescos; aqui só lemos o que há)
    $b3Data     = null;
    $cryptoData = null;
    $ratesData  = null;

    if ($db) {
        // Busca direto da tabela sem restrição de TTL — pega o mais recente
        foreach (['b3' => &$b3Data, 'crypto' => &$cryptoData, 'rates' => &$ratesData] as $widget => &$target) {
            try {
                $stmt = $db->prepare('SELECT data, fetched_at FROM widget_cache WHERE widget = :w LIMIT 1');
                $stmt->execute([':w' => $widget]);
                $row = $stmt->fetch(PDO::FETCH_ASSOC);
                if ($row && $row['data']) {
                    $decoded = json_decode($row['data'], true);
                    if ($decoded) {
                        $fetchedTs = strtotime($row['fetched_at']);
                        // TTL dinâmico para expiresAt: B3 usa pregão, outros usam TTL fixo
                        if ($widget === 'b3') {
                            $hourBRT = (int)date('G', time() - 3 * 3600);
                            $dayBRT  = (int)date('N', time() - 3 * 3600);
                            $mktOpen = ($dayBRT >= 1 && $dayBRT <= 5 && $hourBRT >= 9 && $hourBRT < 18);
                            $ttl = $mktOpen ? 30 * 60 : 30 * 60;
                        } elseif ($widget === 'crypto') {
                            $ttl = 30 * 60;
                        } else {
                            $ttl = 30 * 60;
                        }
                        $decoded['_meta']['from_cache'] = true;
                        $decoded['_meta']['updatedAt']  = date('c', $fetchedTs);
                        // FIX: expiresAt sempre no futuro — evita re-fetch infinito no frontend
                        $calculatedExpiry = $fetchedTs + $ttl;
                        $decoded['_meta']['expiresAt']  = date('c', max($calculatedExpiry, time() + 5 * 60));
                        $target = $decoded;
                    }
                }
            } catch (Exception $e) { /* continua */ }
        }
        unset($target);
    }

    // Fallback: lê dos arquivos de cache (sem restrição de tempo)
    $cacheDir = cacheDir();
    $cacheFiles = ['b3' => 'viciocode_b3_v2.json', 'crypto' => 'viciocode_crypto.json', 'rates' => 'viciocode_rates_v2.json'];
    foreach ([['b3', &$b3Data], ['crypto', &$cryptoData], ['rates', &$ratesData]] as [$widget, &$target]) {
        if ($target !== null) continue; // já tem do banco
        $f = $cacheDir . '/' . $cacheFiles[$widget];
        if (file_exists($f)) {
            $r = file_get_contents($f);
            if ($r) {
                $decoded = json_decode($r, true);
                if ($decoded) {
                    $decoded['_meta']['from_cache'] = true;
                    $target = $decoded;
                }
            }
        }
    }
    unset($target);

    // Calcula expiresAt global = menor entre os três
    // FIX: ignora expiresAt no passado ao calcular o global
    // (evita que dado stale da B3 fora do pregao quebre o expiresAt global)
    $expiresTs = PHP_INT_MAX;
    foreach ([$b3Data, $cryptoData, $ratesData] as $src) {
        if (!empty($src['_meta']['expiresAt'])) {
            $ts = strtotime($src['_meta']['expiresAt']);
            // So considera se for no futuro (evita que dado stale force re-fetch infinito)
            if ($ts !== false && $ts > time() && $ts < $expiresTs) $expiresTs = $ts;
        }
    }
    if ($expiresTs === PHP_INT_MAX) $expiresTs = time() + 30 * 60;

    $b3Ok     = !empty($b3Data['results']);
    $cryptoOk = !empty($cryptoData['coins']);
    $ratesOk  = isset($ratesData['USDBRL']);

    // Leituras públicas nunca consultam provedores. O cron protegido preenche o cache.

    echo json_encode([
        'b3'     => $b3Data     ?? ['results' => [], '_meta' => ['error' => 'indisponível']],
        'crypto' => $cryptoData ?? ['coins'   => [], '_meta' => ['error' => 'indisponível']],
        'rates'  => $ratesData  ?? ['_meta'   => ['error' => 'indisponível']],
        '_meta'  => [
            'action'     => 'all',
            'from_cache' => true,
            'updatedAt'  => date('c'),
            'expiresAt'  => date('c', $expiresTs),
            'b3_ok'      => $b3Ok,
            'crypto_ok'  => $cryptoOk,
            'rates_ok'   => $ratesOk,
        ],
    ]);
    exit;
}

// ─── GET: histórico múltiplo — todos os ativos de uma vez ────────────────────
// /api.php?action=history_multi&days=30
// Retorna: {"b3":{"PETR4":[{date,price},...]},"crypto":{...},"currency":{...},"metal":{...}}
// NOTA: history_crypto_proxy foi REMOVIDO — todo histórico vem do BD (populado pelo cron + bootstrap)

if ($method === 'GET' && $action === 'history_multi') {
    $days = min(max((int)($_GET['days'] ?? 30), 1), 400);
    $db   = getPdo();
    if (!$db) { http_response_code(503); echo json_encode(['error' => 'Banco indisponível']); exit; }

    $stmt = $db->prepare(
        'SELECT asset_type, asset_code, price_date, price
         FROM price_history
         WHERE price_date >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
         ORDER BY asset_type, asset_code, price_date ASC'
    );
    $stmt->execute([':days' => $days]);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $grouped = [];
    foreach ($rows as $row) {
        $grouped[$row['asset_type']][$row['asset_code']][] = [
            'date' => $row['price_date'], 'price' => (float)$row['price'],
        ];
    }

    echo json_encode([
        'days'     => $days,
        'b3'       => $grouped['b3']       ?? [],
        'crypto'   => $grouped['crypto']   ?? [],
        'currency' => $grouped['currency'] ?? [],
        'metal'    => $grouped['metal']    ?? [],
        'backfilling' => false,
        '_meta'    => ['updatedAt' => date('c'), 'total_rows' => count($rows)],
    ]);

    exit;
}


// ─── GET: cron_refresh — ÚNICO ponto de entrada para APIs externas ─────────────
// Configure no Hostinger hPanel → Cron Jobs → */30 * * * *  (a cada 30 MINUTOS)
// Envie POST para /api.php?action=cron_refresh com X-Cron-Secret.
//
// CÁLCULO DE REQUISIÇÕES MENSAIS (30 dias, ciclo 30 min):
//   CoinGecko (crypto): 1 req/30min × 24h × 30d = 1.440 req/mês = 14% de 10.000 ✅
//   brapi.dev (B3):     ~1.116 req/mês (pregão) = 8% de 15.000 ✅
//   fawazahmed (rates): sem limite (CDN jsDelivr) ✅
//
// Este endpoint é o ÚNICO que chama APIs externas. Usuários NUNCA chamam APIs.
// Fluxo: cron → api.php?action=cron_refresh → brapi/CoinGecko/fawazahmed → MySQL
// Usuário → api.php?action=all → MySQL (só leitura, zero APIs externas)
// Progresso do histórico por ativo (protegido; não expõe tokens nem chama provedores).
if ($method === 'GET' && $action === 'history_status') {
    requireCronSecret();
    $db = getPdo();
    if (!$db) { http_response_code(503); echo json_encode(['error' => 'Banco indisponível']); exit; }
    $state = refreshHistoryState($db);
    $out = [];
    foreach ($state as $type => $assets) {
        foreach ($assets as $code => $a) {
            $target = $type === 'b3' ? VC_TARGET_B3_POINTS : VC_TARGET_DAILY_POINTS;
            $out[$type][$code] = $a + ['target' => $target,
                'full_year' => !historyCoverageNeedsRepair($type, historyDates($db, $type, $code), date('Y-m-d'))];
        }
    }
    echo json_encode(['assets' => $out, 'brapi_token' => !empty($BRAPI_TOKEN) ? 'configurado' : 'ausente']);
    exit;
}

if ($method === 'POST' && in_array($action, ['cron_refresh', 'history_bootstrap'], true)) {
    requireCronSecret();
    $cronLock = @fopen(cacheDir() . '/vc_cron_execution.lock', 'c');
    if (!$cronLock || !flock($cronLock, LOCK_EX | LOCK_NB)) {
        http_response_code(409); echo json_encode(['error' => 'Atualização já em andamento']); exit;
    }
    register_shutdown_function(function () use ($cronLock): void { flock($cronLock, LOCK_UN); fclose($cronLock); });
    @set_time_limit(300);

    $t0 = microtime(true);
    $db = getPdo();
    if (!$db) {
        http_response_code(503);
        echo json_encode(['error' => 'Banco indisponível; atualização cancelada para preservar o último snapshot']);
        exit;
    }
    try {
        ensureMarketHistorySchema($db);
    } catch (Throwable $e) {
        http_response_code(503);
        echo json_encode(['error' => 'Não foi possível preparar o histórico no banco']);
        exit;
    }
    if ($action === 'history_bootstrap') {
        $history = runHistoryRecovery($db, 240.0);
        echo json_encode(['action' => $action, 'history' => $history, 'timestamp' => date('c')]);
        exit;
    }
    // Cotações atuais vêm primeiro; recuperação usa apenas o tempo restante.
    $results = [];

    // ── 1. RATES (câmbio + metais via fawazahmed) ──────────────────────────
    $ratesResult = [];
    $brl = [];
    $rawFw = httpGet('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/brl.min.json', 8);
    if ($rawFw) {
        $dataFw = json_decode($rawFw, true);
        $brl = $dataFw['brl'] ?? [];
        $toRate = function($key) use ($brl): ?array {
            $rate = $brl[$key] ?? null;
            if (!$rate || $rate <= 0) return null;
            $bid = round(1 / $rate, 6);
            return ['bid' => (string)$bid, 'pctChange' => '0.00', 'high' => (string)$bid, 'low' => (string)$bid];
        };
        if ($r = $toRate('usd')) $ratesResult['USDBRL'] = $r;
        if ($r = $toRate('eur')) $ratesResult['EURBRL'] = $r;
        if ($r = $toRate('ars')) $ratesResult['ARSBRL'] = $r;
        if ($r = $toRate('pyg')) $ratesResult['PYGBRL'] = $r;
        if ($r = $toRate('xau')) $ratesResult['XAUBRL'] = $r;
        if ($r = $toRate('xag')) $ratesResult['XAGBRL'] = $r;
    }
    // pctChange via fawazahmed histórico
    if (!empty($brl)) {
        $yesterday = date('Y-m-d', strtotime('-1 day'));
        $rawYest = httpGet("https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@{$yesterday}/v1/currencies/brl.min.json", 6);
        if ($rawYest) {
            $brlYest = json_decode($rawYest, true)['brl'] ?? [];
            foreach (['usd'=>'USDBRL','eur'=>'EURBRL','ars'=>'ARSBRL','pyg'=>'PYGBRL','xau'=>'XAUBRL','xag'=>'XAGBRL'] as $cur => $key) {
                if (!isset($ratesResult[$key], $brl[$cur], $brlYest[$cur])) continue;
                $todayBrl = $brl[$cur] > 0 ? 1/$brl[$cur] : 0;
                $yesterdayBrl = $brlYest[$cur] > 0 ? 1/$brlYest[$cur] : 0;
                if ($yesterdayBrl > 0) {
                    $pct = round((($todayBrl - $yesterdayBrl) / $yesterdayBrl) * 100, 2);
                    $spread = $todayBrl * 0.003;
                    $ratesResult[$key]['pctChange'] = (string)$pct;
                    $ratesResult[$key]['high'] = (string)round($todayBrl + $spread, 6);
                    $ratesResult[$key]['low']  = (string)round($todayBrl - $spread, 6);
                }
            }
        }
    }
    // FIX: se pctChange = 0 nos rates, calcula a partir do historico local do BD
    if (!empty($ratesResult) && $db) {
        $yesterday = date('Y-m-d', strtotime('-1 day'));
        $pctQuery = $db->prepare("SELECT asset_code, price FROM price_history WHERE asset_type = :t AND price_date = :d AND asset_code IN ('USD','EUR','ARS','PYG','XAU','XAG')");
        $pctQuery->execute([':t' => 'currency', ':d' => $yesterday]);
        $yesterdayRates = [];
        foreach ($pctQuery->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $yesterdayRates[$row['asset_code']] = (float)$row['price'];
        }
        $pctQueryM = $db->prepare("SELECT asset_code, price FROM price_history WHERE asset_type = :t AND price_date = :d AND asset_code IN ('XAU','XAG')");
        $pctQueryM->execute([':t' => 'metal', ':d' => $yesterday]);
        foreach ($pctQueryM->fetchAll(PDO::FETCH_ASSOC) as $row) {
            $yesterdayRates[$row['asset_code']] = (float)$row['price'];
        }
        $curMap = ['USDBRL'=>'USD','EURBRL'=>'EUR','ARSBRL'=>'ARS','PYGBRL'=>'PYG','XAUBRL'=>'XAU','XAGBRL'=>'XAG'];
        foreach ($curMap as $key => $code) {
            if (!isset($ratesResult[$key]) || !isset($yesterdayRates[$code])) continue;
            if ((float)$ratesResult[$key]['pctChange'] == 0.0 && $yesterdayRates[$code] > 0) {
                $todayPrice  = (float)$ratesResult[$key]['bid'];
                $yesterPrice = $yesterdayRates[$code];
                $pct = round((($todayPrice - $yesterPrice) / $yesterPrice) * 100, 2);
                $ratesResult[$key]['pctChange'] = (string)$pct;
                $spread = $todayPrice * 0.003;
                $ratesResult[$key]['high'] = (string)round($todayPrice + $spread, 6);
                $ratesResult[$key]['low']  = (string)round($todayPrice - $spread, 6);
            }
        }
    }

    if (!empty($ratesResult)) {
        $TTL_RATES = 30 * 60;
        $ratesResult['_meta'] = ['source' => 'fawazahmed', 'from_cache' => false, 'updatedAt' => date('c'), 'expiresAt' => date('c', time() + $TTL_RATES)];
        if ($db) {
            dbCacheSave($db, 'rates', $ratesResult);
            $TROY = 31.1035;
            $histC = []; $histM = [];
            foreach (['USDBRL'=>'USD','EURBRL'=>'EUR','ARSBRL'=>'ARS','PYGBRL'=>'PYG'] as $k=>$c)
                if (isset($ratesResult[$k]['bid'])) $histC[$c] = (float)$ratesResult[$k]['bid'];
            // Salva com pureza aplicada: ouro 18k (×0.75) e prata 925 (×0.925)
            // Consistente com PreciousMetalsWidget, CalculadorasFinanceiras e HistoricoCotacoesPage
            if (isset($ratesResult['XAUBRL']['bid'])) $histM['XAU'] = round((float)$ratesResult['XAUBRL']['bid'] / $TROY * 0.75, 4);
            if (isset($ratesResult['XAGBRL']['bid'])) $histM['XAG'] = round((float)$ratesResult['XAGBRL']['bid'] / $TROY * 0.925, 4);
            if (!empty($histC) && !empty($dataFw['date'])) saveHistorySnapshots($db, 'currency', $histC, $dataFw['date']);
            if (!empty($histM) && !empty($dataFw['date'])) saveHistorySnapshots($db, 'metal', $histM, $dataFw['date']);
        }
        @file_put_contents(cacheDir() . '/viciocode_rates_v2.json', json_encode($ratesResult));
        $results['rates'] = ['ok' => true, 'source' => 'fawazahmed', 'ms' => round((microtime(true) - $t0) * 1000)];
    } else {
        $results['rates'] = ['ok' => false, 'source' => 'none', 'ms' => round((microtime(true) - $t0) * 1000)];
    }
    usleep(500000);

    // ── 2. CRYPTO (CoinGecko) ─────────────────────────────────────────────
    $TTL_CRYPTO = 30 * 60;
    [$cgBase, $cgHeaders] = coingeckoConfig();
    $rawCg = httpGet($cgBase . '/coins/markets?vs_currency=brl&ids=bitcoin,ethereum,solana,binancecoin,cardano,ripple,chainlink,polkadot&order=market_cap_desc&sparkline=false', 10, $cgHeaders);
    if (!$rawCg) $rawCg = httpGet('https://api.coingecko.com/api/v3/simple/price?ids=bitcoin,ethereum,solana,binancecoin,cardano,ripple,chainlink,polkadot&vs_currencies=brl&include_24hr_change=true', 8, $cgHeaders);
    $cgData = normalizeMarketCoins($rawCg ? json_decode($rawCg, true) : null);
    if (!empty($cgData) && is_array($cgData) && count($cgData) > 0) {
        $cryptoResult = ['coins' => $cgData, '_meta' => ['source' => 'coingecko', 'from_cache' => false, 'updatedAt' => date('c'), 'expiresAt' => date('c', time() + $TTL_CRYPTO)]];
        if ($db) {
            dbCacheSave($db, 'crypto', $cryptoResult);
            $histCrypto = [];
            foreach ($cgData as $coin) {
                if (isset($coin['id'], $coin['current_price']) && $coin['current_price'] > 0) {
                    $sym = strtoupper($coin['symbol'] ?? $coin['id']);
                    $histCrypto[$sym] = (float)$coin['current_price'];
                }
            }
            if (!empty($histCrypto)) saveHistorySnapshots($db, 'crypto', $histCrypto);
        }
        @file_put_contents(cacheDir() . '/viciocode_crypto.json', json_encode($cryptoResult));
        $results['crypto'] = ['ok' => true, 'source' => 'coingecko', 'coins' => count($cgData), 'ms' => round((microtime(true) - $t0) * 1000)];
    } else {
        $results['crypto'] = ['ok' => false, 'source' => 'none', 'ms' => round((microtime(true) - $t0) * 1000)];
    }
    usleep(500000);

    // ── 3. B3 (brapi.dev + Yahoo Finance fallback) ────────────────────────
    $hourBRT = (int)date('G', time() - 3 * 3600);
    $dayBRT  = (int)date('N', time() - 3 * 3600);
    $isMarketOpen = ($dayBRT >= 1 && $dayBRT <= 5 && $hourBRT >= 9 && $hourBRT < 18);
    $TTL_B3 = 30 * 60; // 30 min — alinhado com ciclo do cron

    $tickers = !empty($BRAPI_TOKEN) ? 'PETR4,VALE3,ITUB4,BBDC4,ABEV3,WEGE3,BBAS3,RENT3,MGLU3,SUZB3' : 'PETR4,VALE3,ITUB4,BBDC4,ABEV3,WEGE3,BBAS3,MGLU3';
    $brapiUrl = "https://brapi.dev/api/quote/{$tickers}?fundamental=false";
    $brapiHeaders = !empty($BRAPI_TOKEN) ? ["Authorization: Bearer {$BRAPI_TOKEN}", 'Accept: application/json'] : ['Accept: application/json'];
    $brapiRaw = null;
    if (function_exists('curl_init')) {
        $ch = curl_init($brapiUrl);
        curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_TIMEOUT=>12, CURLOPT_FOLLOWLOCATION=>true, CURLOPT_SSL_VERIFYPEER=>true, CURLOPT_USERAGENT=>'VicioCode/1.0', CURLOPT_HTTPHEADER=>$brapiHeaders]);
        $brapiRaw = curl_exec($ch); curl_close($ch);
    } elseif (ini_get('allow_url_fopen')) {
        $ctx = stream_context_create(['http' => ['timeout'=>12, 'ignore_errors'=>true, 'header'=>implode("
", $brapiHeaders)."
"]]);
        $brapiRaw = @file_get_contents($brapiUrl, false, $ctx);
    }
    $brapiData = $brapiRaw ? json_decode($brapiRaw, true) : null;

    if (!empty($brapiData['results']) && count($brapiData['results']) > 0) {
        $b3Result = ['results' => $brapiData['results'], '_meta' => ['source' => 'brapi', 'withToken' => !empty($BRAPI_TOKEN), 'from_cache' => false, 'updatedAt' => date('c'), 'expiresAt' => date('c', time() + $TTL_B3)]];
        if ($db) {
            dbCacheSave($db, 'b3', $b3Result);
            $histB3 = [];
            foreach ($brapiData['results'] as $s) if (isset($s['symbol'], $s['regularMarketPrice']) && $s['regularMarketPrice'] > 0) $histB3[$s['symbol']] = (float)$s['regularMarketPrice'];
            foreach ($brapiData['results'] as $s) {
                if (!empty($s['regularMarketTime']) && isset($histB3[$s['symbol']])) {
                    $ts = is_numeric($s['regularMarketTime']) ? (int)$s['regularMarketTime'] : strtotime($s['regularMarketTime']);
                    if ($ts) saveHistorySnapshots($db, 'b3', [$s['symbol'] => $histB3[$s['symbol']]], date('Y-m-d', $ts));
                }
            }
        }
        @file_put_contents(cacheDir() . '/viciocode_b3_v2.json', json_encode($b3Result));
        $results['b3'] = ['ok' => true, 'source' => 'brapi', 'tickers' => count($brapiData['results']), 'ms' => round((microtime(true) - $t0) * 1000)];
    } else {
        // Fallback: Yahoo Finance (gratuito, sem token)
        // FIX: adicionado RENT3 e SUZB3 para ter os 10 tickers mesmo sem brapi token
        $yfTickers = ['PETR4.SA','VALE3.SA','ITUB4.SA','BBDC4.SA','ABEV3.SA','WEGE3.SA','BBAS3.SA','MGLU3.SA','RENT3.SA','SUZB3.SA'];
        $yfResults = [];
        foreach ($yfTickers as $ticker) {
            $yfRaw = httpGet("https://query1.finance.yahoo.com/v8/finance/chart/{$ticker}?interval=1d&range=1d", 6, ['User-Agent: Mozilla/5.0 (compatible; VicioCode/1.0)']);
            if ($yfRaw) {
                $yfData = json_decode($yfRaw, true);
                $meta = $yfData['chart']['result'][0]['meta'] ?? null;
                if ($meta && isset($meta['regularMarketPrice'])) {
                    $prev = $meta['chartPreviousClose'] ?? $meta['regularMarketPrice'];
                    $price = $meta['regularMarketPrice'];
                    $pct = $prev > 0 ? round((($price - $prev) / $prev) * 100, 2) : 0;
                    $yfResults[] = ['symbol' => str_replace('.SA', '', $ticker), 'shortName' => $meta['shortName'] ?? str_replace('.SA', '', $ticker), 'regularMarketPrice' => $price, 'regularMarketChangePercent' => $pct, 'regularMarketTime' => $meta['regularMarketTime'] ?? null];
                }
            }
            usleep(200000);
        }
        if (!empty($yfResults)) {
            $b3Result = ['results' => $yfResults, '_meta' => ['source' => 'yahoo', 'from_cache' => false, 'updatedAt' => date('c'), 'expiresAt' => date('c', time() + $TTL_B3)]];
            if ($db) {
                dbCacheSave($db, 'b3', $b3Result);
                $histB3 = [];
                foreach ($yfResults as $s) if (isset($s['symbol'], $s['regularMarketPrice']) && $s['regularMarketPrice'] > 0) $histB3[$s['symbol']] = (float)$s['regularMarketPrice'];
                foreach ($yfResults as $s) if (!empty($s['regularMarketTime'])) saveHistorySnapshots($db, 'b3', [$s['symbol'] => $histB3[$s['symbol']]], date('Y-m-d', (int)$s['regularMarketTime']));
            }
            @file_put_contents(cacheDir() . '/viciocode_b3_v2.json', json_encode($b3Result));
            $results['b3'] = ['ok' => true, 'source' => 'yahoo', 'tickers' => count($yfResults), 'ms' => round((microtime(true) - $t0) * 1000)];
        } else {
            $results['b3'] = ['ok' => false, 'source' => 'none', 'brapi_preview' => $brapiRaw ? substr($brapiRaw, 0, 200) : null, 'ms' => round((microtime(true) - $t0) * 1000)];
        }
    }

    $remaining = max(0.0, min(240.0, 260.0 - (microtime(true) - $t0)));
    $results['history'] = runHistoryRecovery($db, $remaining);

    echo json_encode([
        'action'      => 'cron_refresh',
        'timestamp'   => date('c'),
        'elapsed_ms'  => round((microtime(true) - $t0) * 1000),
        'market_open' => $isMarketOpen,
        'results'     => $results,
    ], JSON_PRETTY_PRINT);

    // Atualiza o snapshot com os valores recém-persistidos antes de concluir o cron.
    publishHistorySnapshot($db);
    exit;
}

// O endpoint legado protegido usa o mesmo motor do cron; não há preenchimento público.
if ($method === 'GET' && $action === 'history_assets') {
    $db = getPdo();
    if (!$db) {
        http_response_code(503);
        echo json_encode(['error' => 'Banco indisponível']);
        exit;
    }

    $stmt = $db->query(
        'SELECT asset_type, asset_code, COUNT(*) as points, MIN(price_date) as first_date, MAX(price_date) as last_date
         FROM price_history GROUP BY asset_type, asset_code ORDER BY asset_type, asset_code'
    );
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode(['assets' => $rows]);
    exit;
}

// ─── GET: testa conexão com Gemini ───────────────────────────────────────────
if ($method === 'GET' && $action === 'test_gemini') {
    requireAdmin(getPdo());
    if (!$GEMINI_KEY) {
        echo json_encode(['error' => 'GEMINI_KEY não configurada']);
        exit;
    }

    $payload = json_encode([
        'contents' => [['parts' => [['text' => 'Responda apenas com o JSON: {"ok":true,"msg":"funcionando"}']]]],
        'generationConfig' => ['maxOutputTokens' => 50, 'responseMimeType' => 'application/json'],
    ]);

    $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$GEMINI_KEY}";
    $raw = null; $curlErr = '';

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST => true, CURLOPT_POSTFIELDS => $payload,
            CURLOPT_RETURNTRANSFER => true, CURLOPT_TIMEOUT => 15,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER => ['Content-Type: application/json'],
        ]);
        $raw = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $curlErr = curl_error($ch);
        curl_close($ch);
    }

    $resp = $raw ? json_decode($raw, true) : null;
    echo json_encode([
        'key_set'     => !empty($GEMINI_KEY),
        'http_code'   => $httpCode ?? null,
        'curl_error'  => $curlErr ?: null,
        'api_error'   => $resp['error'] ?? null,
        'text'        => $resp['candidates'][0]['content']['parts'][0]['text'] ?? null,
        'raw_preview' => $raw ? substr($raw, 0, 300) : null,
    ]);
    exit;
}

// ─── GET: verifica se a sessão atual é do administrador ──────────────────────
if ($action === 'admin_check') {
    $claims = verifySessionToken(requestToken());
    $email = '';
    $pdoAuth = getPdo();
    if ($claims && $pdoAuth) {
        $stmt = $pdoAuth->prepare('SELECT email FROM users WHERE id = :id LIMIT 1');
        $stmt->execute([':id' => $claims['sub']]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        $email = $row ? strtolower($row['email']) : '';
    }
    echo json_encode(['admin' => $email !== '' && $email === ADMIN_EMAIL, 'email' => $email]);
    exit;
}

if ($method === 'POST' && $action === 'generate_social') {

    requireAdmin(getPdo()); // somente o administrador gasta quota de IA


    if (!$GEMINI_KEY) {
        http_response_code(503);
        echo json_encode(['error' => 'Chave do Gemini não configurada. Adicione $GEMINI_KEY no .env.php.']);
        exit;
    }

    $body     = json_decode(file_get_contents('php://input'), true);
    $title    = trim($body['title']    ?? '');
    $excerpt  = trim($body['excerpt']  ?? '');
    $category = trim($body['category'] ?? '');
    $platform = trim($body['platform'] ?? 'both'); // 'instagram', 'tiktok' ou 'both'

    if (!$title || !$excerpt) {
        http_response_code(400);
        echo json_encode(['error' => 'title e excerpt são obrigatórios']);
        exit;
    }

    // Gera IG + TikTok em UMA única chamada para economizar quota
    if ($platform === 'both') {
        $prompt = "Você é especialista em marketing digital brasileiro. Escreva tudo em português do Brasil.\n\n"
                . "Artigo: \"{$title}\" (categoria: {$category})\n"
                . "Resumo: {$excerpt}\n\n"
                . "Gere conteúdo para DUAS plataformas em um único JSON:\n\n"
                . "INSTAGRAM: legenda 150-300 chars, tom inspirador, emojis moderados, até 15 hashtags, formato 1:1 ou 4:5\n"
                . "TIKTOK: legenda 80-150 chars, tom jovem e direto, emojis expressivos, até 10 hashtags, formato 9:16\n\n"
                . "Campos obrigatórios para CADA plataforma:\n"
                . "- hookLine: gancho impactante (máx 120 chars)\n"
                . "- caption: legenda seguindo regras da plataforma\n"
                . "- cta: chamada para ação direta\n"
                . "- hashtags: array das melhores hashtags\n"
                . "- musicSuggestion: 1 música popular adequada, formato \"Artista - Título (gênero)\"\n"
                . "- imagePrompt: prompt detalhado em INGLÊS para IA de imagem (Midjourney/DALL-E/Flux), mín 50 palavras, sem texto na imagem\n\n"
                . "RETORNE APENAS O JSON SEM MARKDOWN:\n"
                . "{\"instagram\":{\"hookLine\":\"...\",\"caption\":\"...\",\"cta\":\"...\",\"hashtags\":[],\"musicSuggestion\":\"...\",\"imagePrompt\":\"...\"},"
                . "\"tiktok\":{\"hookLine\":\"...\",\"caption\":\"...\",\"cta\":\"...\",\"hashtags\":[],\"musicSuggestion\":\"...\",\"imagePrompt\":\"...\"}}";
    } else {
        // Chamada individual (compatibilidade)
        $platformRules = $platform === 'instagram'
            ? "Instagram: legenda 150-300 chars, tom inspirador e visual, emojis moderados, até 15 hashtags, formato quadrado 1:1."
            : "TikTok: legenda 80-150 chars, tom jovem e direto, emojis expressivos, até 10 hashtags, formato vertical 9:16.";

        $prompt = "Você é especialista em marketing digital brasileiro. Escreva em português do Brasil.\n\n"
                . "Plataforma: {$platform}\n"
                . "Artigo: \"{$title}\" (categoria: {$category})\n"
                . "Resumo: {$excerpt}\n"
                . "Regras: {$platformRules}\n\n"
                . "RETORNE APENAS O JSON SEM MARKDOWN:\n"
                . "{\"hookLine\":\"...\",\"caption\":\"...\",\"cta\":\"...\",\"hashtags\":[],\"musicSuggestion\":\"Artista - Título (gênero)\",\"imagePrompt\":\"prompt em inglês mín 50 palavras\"}";
    }

    $payload = json_encode([
        'contents'         => [['parts' => [['text' => $prompt]]]],
        'generationConfig' => [
            'maxOutputTokens'  => 2500,
            'temperature'      => 0.8,
            'responseMimeType' => 'application/json',
        ],
    ]);

    $url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key={$GEMINI_KEY}";
    $raw = null;

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $payload,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 45,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/json'],
        ]);
        $raw = curl_exec($ch);
        $curlError = curl_error($ch);
        curl_close($ch);
    } elseif (ini_get('allow_url_fopen')) {
        $ctx = stream_context_create(['http' => [
            'method'  => 'POST',
            'header'  => "Content-Type: application/json\r\n",
            'content' => $payload,
            'timeout' => 45,
            'ignore_errors' => true,
        ]]);
        $raw = @file_get_contents($url, false, $ctx);
    }

    if (!$raw) {
        http_response_code(503);
        echo json_encode([
            'error'      => 'Falha ao conectar com o Gemini.',
            'detail'     => $curlError ?? '',
            'curl_avail' => function_exists('curl_init'),
            'fopen_avail'=> (bool)ini_get('allow_url_fopen'),
        ]);
        exit;
    }

    $resp = json_decode($raw, true);

    if (!empty($resp['error'])) {
        $errMsg    = $resp['error']['message'] ?? 'Erro na API Gemini';
        $errStatus = $resp['error']['status']  ?? '';
        if ($errStatus === 'RESOURCE_EXHAUSTED' || str_contains($errMsg, 'quota') || str_contains($errMsg, 'Quota')) {
            preg_match('/retry in ([\d.]+)s/i', $errMsg, $m);
            $waitSec = isset($m[1]) ? (int)ceil((float)$m[1]) : 60;
            http_response_code(429);
            echo json_encode(['error' => "Limite de quota atingido. Aguarde {$waitSec}s.", 'retryIn' => $waitSec]);
            exit;
        }
        http_response_code(502);
        echo json_encode(['error' => $errMsg, 'status' => $errStatus, 'raw_preview' => substr($raw, 0, 300)]);
        exit;
    }

    if (empty($resp['candidates'])) {
        $blockReason = $resp['promptFeedback']['blockReason'] ?? 'desconhecido';
        http_response_code(502);
        echo json_encode(['error' => "Gemini bloqueou a resposta. Motivo: {$blockReason}", 'raw_preview' => substr($raw, 0, 300)]);
        exit;
    }

    $text = $resp['candidates'][0]['content']['parts'][0]['text'] ?? '';
    $text = preg_replace('/^```(?:json)?\s*/m', '', $text);
    $text = preg_replace('/\s*```\s*$/m', '', $text);
    $text = trim($text);
    if (!str_starts_with($text, '{')) {
        preg_match('/{.*}/s', $text, $matches);
        $text = $matches[0] ?? $text;
    }

    $parsed = json_decode($text, true);
    if (!$parsed) {
        http_response_code(502);
        echo json_encode(['error' => 'O Gemini não retornou JSON válido. Tente novamente.', 'raw' => substr($text, 0, 200)]);
        exit;
    }

    echo json_encode($parsed);
    exit;
}



// ─── Instagram editorial: somente chamadas protegidas; TikTok permanece manual ───
function socialSlot(DateTimeImmutable $now): ?string {
    $local = $now->setTimezone(new DateTimeZone('America/Sao_Paulo'));
    $hour = (int)$local->format('H');
    return in_array($hour, [12, 19], true) ? $local->format('Y-m-d') . '-' . $hour : null;
}
function socialChoose(array $rows, ?string $slot): ?array {
    // Retomar contêineres; novidades não consomem o horário reservado ao acervo.
    foreach ($rows as $row) if ($row['status'] === 'processing') return $row;
    foreach ($rows as $row) if ($row['status'] === 'pending' && !empty($row['is_new'])) return $row;
    foreach ($rows as $row) if ($slot && ($row['slot_key'] ?? null) === $slot) return $row['status'] === 'pending' ? $row : null;
    if ($slot) foreach ($rows as $row) if ($row['status'] === 'pending' && empty($row['is_new'])) return $row;
    return null;
}
function socialSchema(PDO $db): void {
    $db->exec("CREATE TABLE IF NOT EXISTS social_settings (
        id TINYINT PRIMARY KEY, enabled TINYINT NOT NULL DEFAULT 0, initialized TINYINT NOT NULL DEFAULT 0,
        api_host VARCHAR(40) NULL, validated_at DATETIME NULL, tested TINYINT NOT NULL DEFAULT 0
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
    $db->exec("INSERT IGNORE INTO social_settings (id) VALUES (1)");
    if (!$db->query("SHOW COLUMNS FROM social_settings LIKE 'reel_tested'")->fetch()) $db->exec("ALTER TABLE social_settings ADD COLUMN reel_tested TINYINT NOT NULL DEFAULT 0");
    $db->exec("CREATE TABLE IF NOT EXISTS social_posts (
        slug VARCHAR(190) PRIMARY KEY, title TEXT NOT NULL, caption TEXT NOT NULL, article_date DATE NOT NULL,
        sort_order INT NOT NULL, artwork VARCHAR(255) NOT NULL, is_new TINYINT NOT NULL DEFAULT 0,
        status VARCHAR(24) NOT NULL DEFAULT 'pending', container_id VARCHAR(80) NULL, media_id VARCHAR(80) NULL,
        slot_key VARCHAR(24) NULL UNIQUE, error_code VARCHAR(120) NULL, updated_at DATETIME NOT NULL,
        published_at DATETIME NULL, INDEX social_order (status, is_new, article_date, sort_order)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4");
}
function socialReadyArticle(array $post, string $root): bool {
    $slug = $post['slug'] ?? '';
    if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) return false;
    if (($post['url'] ?? '') !== 'https://viciocode.com/post/' . $slug ||
        ($post['instagram']['artwork'] ?? '') !== '/assets/social/' . $slug . '-instagram.jpg') return false;
    $htmlFile = $root . '/post/' . $slug . '.html';
    $imageFile = $root . $post['instagram']['artwork'];
    if (!is_file($htmlFile) || !is_file($imageFile)) return false;
    $html = file_get_contents($htmlFile);
    if (!preg_match('~<link\b[^>]*rel=["\']canonical["\'][^>]*href=["\']https://viciocode\.com/post/' . preg_quote($slug, '~') . '["\']~i', $html)) return false;
    $info = @getimagesize($imageFile);
    return $info && $info[0] === 1080 && $info[1] === 1350 && $info[2] === IMAGETYPE_JPEG && filesize($imageFile) <= 5 * 1024 * 1024;
}
function socialReadyReel(string $slug, string $root): bool {
    if (!preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug)) return false;
    $file = $root . '/assets/social/reels/' . $slug . '.mp4';
    $metaFile = $file . '.json';
    if (!is_file($file) || !is_file($metaFile)) return false;
    $meta = json_decode(file_get_contents($metaFile), true);
    $cover = @getimagesize($root . '/assets/social/' . $slug . '-tiktok.jpg');
    if (!$cover || $cover[0] !== 1080 || $cover[1] !== 1920 || $cover[2] !== IMAGETYPE_JPEG) return false;
    return is_array($meta) && ($meta['slug'] ?? '') === $slug && ($meta['width'] ?? 0) === 1080 && ($meta['height'] ?? 0) === 1920
        && ($meta['seconds'] ?? 0) === 8 && ($meta['videoCodec'] ?? '') === 'h264' && ($meta['audioCodec'] ?? '') === 'aac'
        && ($meta['audio'] ?? '') === 'viciocode-original-v1' && filesize($file) > 16 && filesize($file) <= 64 * 1024 * 1024
        && ($meta['bytes'] ?? 0) === filesize($file) && hash_equals(hash_file('sha256', $file), (string)($meta['sha256'] ?? ''));
}
function socialSync(PDO $db): void {
    $file = __DIR__ . '/assets/social/queue.json';
    $manifest = is_file($file) ? json_decode(file_get_contents($file), true) : null;
    if (!is_array($manifest) || ($manifest['version'] ?? 0) !== 1 || empty($manifest['posts'])) throw new RuntimeException('Fila pública ausente ou inválida; publique as páginas e artes primeiro.');
    $settings = $db->query('SELECT * FROM social_settings WHERE id=1')->fetch(PDO::FETCH_ASSOC);
    $seen = [];
    foreach ($manifest['posts'] as $post) {
        $slug = $post['slug'] ?? '';
        if (isset($seen[$slug]) || !preg_match('/^[a-z0-9]+(?:-[a-z0-9]+)*$/D', $slug) ||
            !preg_match('/^\d{4}-\d{2}-\d{2}$/D', $post['date'] ?? '') || empty($post['title']) || empty($post['caption']) || preg_match_all('/./us', $post['caption']) > 2200 || (int)($post['order'] ?? 0) < 1) throw new RuntimeException('Manifesto social inválido.');
        $seen[$slug] = true;
    }
    // Primeira importação é o acervo; imports posteriores são novidades, sem reabrir entregas.
    $insert = $db->prepare('INSERT IGNORE INTO social_posts (slug,title,caption,article_date,sort_order,artwork,is_new,status,updated_at) VALUES (?,?,?,?,?,?,?,\'pending\',UTC_TIMESTAMP())');
    $db->beginTransaction();
    try {
        foreach ($manifest['posts'] as $post) if (socialReadyArticle($post, __DIR__)) {
            $insert->execute([$post['slug'], $post['title'], $post['caption'], $post['date'], $post['order'], $post['instagram']['artwork'], (int)$settings['initialized']]);
        }
        // Só estabelece o acervo quando todos os arquivos desse primeiro release chegaram.
        $count = (int)$db->query('SELECT COUNT(*) FROM social_posts')->fetchColumn();
        if (!$settings['initialized'] && $count >= count($manifest['posts'])) $db->exec('UPDATE social_settings SET initialized=1 WHERE id=1');
        $db->commit();
    } catch (Throwable $e) { $db->rollBack(); throw $e; }
}
function socialGraph(string $host, string $path, array $params = [], bool $write = false): array {
    if (!in_array($host, ['graph.facebook.com','graph.instagram.com'], true) || !preg_match('~^[0-9]+(?:/(?:media|media_publish))?$~D', $path)) throw new RuntimeException('Configuração do Instagram inválida.');
    $token = $GLOBALS['IG_ACCESS_TOKEN'] ?? '';
    if (!is_string($token) || trim($token) === '' || !function_exists('curl_init')) throw new RuntimeException('Token do Instagram ausente ou cURL indisponível.');
    $url = 'https://' . $host . '/v24.0/' . $path;
    if (!$write && $params) $url .= '?' . http_build_query($params);
    $ch = curl_init($url);
    curl_setopt_array($ch, [CURLOPT_RETURNTRANSFER=>true, CURLOPT_CONNECTTIMEOUT=>10, CURLOPT_TIMEOUT=>30,
        CURLOPT_HTTPHEADER=>['Authorization: Bearer ' . trim($token)], CURLOPT_FOLLOWLOCATION=>false]);
    if ($write) curl_setopt_array($ch, [CURLOPT_POST=>true, CURLOPT_POSTFIELDS=>http_build_query($params)]);
    $raw = curl_exec($ch); $http = curl_getinfo($ch, CURLINFO_HTTP_CODE); curl_close($ch);
    $data = is_string($raw) ? json_decode($raw, true) : null;
    // Nunca repassar mensagens da Meta: podem conter URLs, identidade ou credenciais.
    if ($http < 200 || $http >= 300 || !is_array($data) || isset($data['error'])) throw new RuntimeException('Instagram: HTTP ' . (int)$http . ', código ' . (int)($data['error']['code'] ?? 0) . ', detalhe ' . (int)($data['error']['error_subcode'] ?? 0));
    return $data;
}
function socialValidate(PDO $db): void {
    $id = (string)($GLOBALS['IG_USER_ID'] ?? '');
    if (!preg_match('/^[0-9]+$/D', $id)) throw new RuntimeException('IG_USER_ID ausente ou inválido no .env.php.');
    $error = null;
    // O painel Meta pode emitir token de login unificado (Facebook) ou Instagram.
    foreach (['graph.facebook.com','graph.instagram.com'] as $host) {
        try {
            $account = socialGraph($host, $id, ['fields'=>'id,username']);
            if (($account['username'] ?? '') !== 'viciocode') throw new RuntimeException('As credenciais não pertencem à conta @viciocode.');
            $stmt = $db->prepare('UPDATE social_settings SET api_host=?,validated_at=UTC_TIMESTAMP() WHERE id=1'); $stmt->execute([$host]); return;
        } catch (RuntimeException $e) { $error = $e; }
    }
    throw $error ?? new RuntimeException('Não foi possível validar o Instagram.');
}
function socialUpdate(PDO $db, string $slug, string $status, ?string $error = null): void {
    $stmt = $db->prepare('UPDATE social_posts SET status=?,error_code=?,updated_at=UTC_TIMESTAMP() WHERE slug=?'); $stmt->execute([$status,$error,$slug]);
}
function socialDeliver(PDO $db, array $row, string $host): array {
    $slug = $row['slug'];
    $post = ['slug'=>$slug, 'url'=>'https://viciocode.com/post/'.$slug, 'instagram'=>['artwork'=>$row['artwork']]];
    if (!socialReadyArticle($post, __DIR__)) throw new RuntimeException('Artigo ou arte ainda não está disponível em produção.');
    if (!$row['container_id'] && !socialReadyReel($slug, __DIR__)) throw new RuntimeException('Vídeo de oito segundos com trilha ainda não está disponível ou validado. Aguarde a entrega do lote.');
    $id = (string)($GLOBALS['IG_USER_ID'] ?? '');
    if (!preg_match('/^[0-9]+$/D', $id)) throw new RuntimeException('IG_USER_ID inválido.');
    $container = $row['container_id'];
    if (!$container) {
        // Um crash após criar o contêiner não publica nada: criação pode ser repetida.
        $data = socialGraph($host, $id . '/media', ['media_type'=>'REELS', 'video_url'=>'https://viciocode.com/assets/social/reels/'.$slug.'.mp4', 'cover_url'=>'https://viciocode.com/assets/social/'.$slug.'-tiktok.jpg', 'share_to_feed'=>'true', 'caption'=>$row['caption']], true);
        $container = $data['id'] ?? null;
        if (!$container || !preg_match('/^[0-9]+$/D', (string)$container)) throw new RuntimeException('Instagram não confirmou o contêiner.');
        $stmt=$db->prepare("UPDATE social_posts SET container_id=?,status='processing',error_code=NULL,updated_at=UTC_TIMESTAMP() WHERE slug=?"); $stmt->execute([$container,$slug]);
    }
    $state = socialGraph($host, (string)$container, ['fields'=>'status_code']);
    if (($state['status_code'] ?? '') === 'IN_PROGRESS') return ['status'=>'processing','slug'=>$slug];
    if (($state['status_code'] ?? '') !== 'FINISHED') { socialUpdate($db,$slug,'review','container_not_ready'); return ['status'=>'review','slug'=>$slug]; }
    // Antes de chamar media_publish, persistir estado irrepetível: resposta perdida exige revisão, nunca reenviar.
    socialUpdate($db,$slug,'publishing');
    try { $data = socialGraph($host,$id.'/media_publish',['creation_id'=>$container],true); }
    catch (RuntimeException $e) { socialUpdate($db,$slug,'review',$e->getMessage()); throw $e; }
    $media = $data['id'] ?? null;
    if (!$media || !preg_match('/^[0-9]+$/D',(string)$media)) { socialUpdate($db,$slug,'review','publish_unconfirmed'); throw new RuntimeException('Publicação sem confirmação; confira o Instagram antes de qualquer ação.'); }
    $stmt=$db->prepare("UPDATE social_posts SET status='published',media_id=?,published_at=UTC_TIMESTAMP(),updated_at=UTC_TIMESTAMP(),error_code=NULL WHERE slug=?"); $stmt->execute([$media,$slug]);
    if ($row['slot_key'] === 'test') $db->exec('UPDATE social_settings SET tested=1 WHERE id=1');
    if ($row['slot_key'] === 'reel-test') $db->exec('UPDATE social_settings SET tested=1,reel_tested=1 WHERE id=1');
    return ['status'=>'published','slug'=>$slug];
}
function socialRun(PDO $db, bool $test = false): array {
    $settings = $db->query('SELECT * FROM social_settings WHERE id=1')->fetch(PDO::FETCH_ASSOC);
    if (!$settings['initialized']) throw new RuntimeException('Aguarde a entrega completa das páginas e artes e sincronize a fila.');
    if (!$test && (!$settings['enabled'] || empty($settings['reel_tested']))) return ['status'=>'paused'];
    if (!$settings['api_host'] || !$settings['validated_at']) throw new RuntimeException('Valide a conta do Instagram no painel primeiro.');
    // Crash em media_publish é ambíguo; bloquear a campanha, em vez de duplicar uma postagem.
    $db->exec("UPDATE social_posts SET status='review',error_code='publish_interrupted' WHERE status='publishing'");
    $rows = $db->query('SELECT * FROM social_posts ORDER BY article_date,sort_order,slug')->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as $row) if ($row['status'] === 'review') throw new RuntimeException('Uma publicação exige conferência no Instagram. A campanha está bloqueada por segurança.');
    $slot = socialSlot(new DateTimeImmutable('now',new DateTimeZone('UTC')));
    if ($test) {
        if (!empty($settings['reel_tested'])) throw new RuntimeException('O teste de Reel já foi publicado.');
        $row = null;
        foreach ($rows as $candidate) if ($candidate['slot_key'] === 'reel-test') $row=$candidate;
        if (!$row) foreach ($rows as $candidate) if ($candidate['status'] === 'pending') { $row=$candidate; break; }
        $slot='reel-test';
    } else $row = socialChoose($rows,$slot);
    if (!$row) return ['status'=>'idle'];
    if (in_array($row['status'],['published','review','publishing'],true)) return ['status'=>$row['status']];
    if (!$test && empty($row['is_new'])) {
        $today=(new DateTimeImmutable('now',new DateTimeZone('America/Sao_Paulo')))->format('Y-m-d');
        $deliveredToday=0;
        foreach ($rows as $sent) if ($sent['status']==='published' && empty($sent['is_new']) && $sent['slot_key']!=='test' && $sent['slot_key']!=='reel-test' && $sent['published_at']) {
            $date=(new DateTimeImmutable($sent['published_at'],new DateTimeZone('UTC')))->setTimezone(new DateTimeZone('America/Sao_Paulo'))->format('Y-m-d');
            if ($date===$today) $deliveredToday++;
        }
        if ($deliveredToday>=2) return ['status'=>'idle'];
    }
    // Novidades não consomem um dos dois horários reservados ao acervo.
    if (!$row['slot_key'] && ($test || empty($row['is_new']))) {
        $stmt=$db->prepare('UPDATE social_posts SET slot_key=? WHERE slug=?');$stmt->execute([$slot,$row['slug']]);$row['slot_key']=$slot;
    }
    return socialDeliver($db,$row,$settings['api_host']);
}
if (in_array($action, ['social_status','social_control','social_refresh','social_batch'], true)) {
    if (in_array($action, ['social_refresh','social_batch'], true)) { if ($method !== 'POST') { http_response_code(405); exit; } requireCronSecret(); }
    else {
        if ($action==='social_control' && $requestOrigin!=='' && !in_array($requestOrigin,$allowedOrigins,true)) { http_response_code(403);echo json_encode(['error'=>'Origem não autorizada.']);exit; }
        requireAdmin(getPdo()); if (($action==='social_control' && $method!=='POST') || ($action==='social_status' && $method!=='GET')) { http_response_code(405);exit; }
    }
    $db=getPdo(); if (!$db) serviceUnavailable('database_unavailable');
    $lock=@fopen(cacheDir().'/vc_social_execution.lock','c');
    if (!$lock || !flock($lock,LOCK_EX|LOCK_NB)) { http_response_code(409);echo json_encode(['error'=>'Outra tarefa social já está em andamento.']);exit; }
    try {
        socialSchema($db);
        if ($action==='social_batch') {
            echo json_encode(['posts'=>$db->query('SELECT slug,status,is_new FROM social_posts ORDER BY article_date,sort_order,slug')->fetchAll(PDO::FETCH_ASSOC)]);exit;
        }
        if ($action==='social_status') {
            $settings=$db->query('SELECT enabled,initialized,validated_at,tested,reel_tested,api_host FROM social_settings WHERE id=1')->fetch(PDO::FETCH_ASSOC);
            $posts=$db->query('SELECT slug,status,is_new,slot_key,error_code,published_at,media_id FROM social_posts ORDER BY article_date,sort_order,slug')->fetchAll(PDO::FETCH_ASSOC);
            foreach ($posts as &$post) $post['reel_ready']=socialReadyReel($post['slug'], __DIR__); unset($post);
            echo json_encode(['settings'=>$settings,'posts'=>$posts]);exit;
        }
        $body=json_decode(file_get_contents('php://input'),true) ?: [];
        $op=$action==='social_refresh' ? 'run' : ($body['operation'] ?? '');
        if (!in_array($op,['sync','validate','test','activate','pause','resolve_published','retry_processing','run'],true) || ($action==='social_control' && $op==='run')) throw new RuntimeException('Ação social inválida.');
        if (in_array($op,['sync','test','activate','run'],true)) socialSync($db);
        if ($op==='validate') socialValidate($db);
        if ($op==='test') { if (($body['confirmation'] ?? '') !== 'PUBLICAR') throw new RuntimeException('Confirme a publicação real do primeiro artigo.'); echo json_encode(socialRun($db,true));exit; }
        if ($op==='activate') {
            $s=$db->query('SELECT * FROM social_settings WHERE id=1')->fetch(PDO::FETCH_ASSOC);
            if (empty($s['reel_tested']) || !$s['initialized']) throw new RuntimeException('Publique o teste de Reel com trilha antes de ativar.');
            socialValidate($db);$db->exec('UPDATE social_settings SET enabled=1 WHERE id=1');
        }
        if ($op==='pause') $db->exec('UPDATE social_settings SET enabled=0 WHERE id=1');
        if (in_array($op,['resolve_published','retry_processing'],true)) {
            $stmt=$db->prepare('SELECT * FROM social_posts WHERE slug=?');$stmt->execute([$body['slug'] ?? '']);$row=$stmt->fetch(PDO::FETCH_ASSOC);
            if (!$row || $row['status']!=='review') throw new RuntimeException('Artigo não está em revisão.');
            if ($op==='resolve_published') {
                $media=(string)($body['media_id'] ?? ''); if (!preg_match('/^[0-9]+$/D',$media)) throw new RuntimeException('Informe o ID real da publicação.');
                $s=$db->query('SELECT * FROM social_settings WHERE id=1')->fetch(PDO::FETCH_ASSOC);
                $remote=socialGraph($s['api_host'],$media,['fields'=>'id,caption']);
                if (strpos($remote['caption'] ?? '', 'https://viciocode.com/post/'.$row['slug'])===false) throw new RuntimeException('Publicação não corresponde ao artigo.');
                if ($row['slot_key']==='reel-test') {
                    $remote=socialGraph($s['api_host'],$media,['fields'=>'id,media_product_type']);
                    if (($remote['media_product_type'] ?? '') !== 'REELS') throw new RuntimeException('A publicação confirmada não é um Reel.');
                }
                $stmt=$db->prepare("UPDATE social_posts SET status='published',media_id=?,error_code=NULL,published_at=UTC_TIMESTAMP() WHERE slug=?");$stmt->execute([$media,$row['slug']]);
                if ($row['slot_key']==='test') $db->exec('UPDATE social_settings SET tested=1 WHERE id=1');
                if ($row['slot_key']==='reel-test') $db->exec('UPDATE social_settings SET tested=1,reel_tested=1 WHERE id=1');
            } else {
                // Apenas erros de processamento, nunca um publish de resultado incerto.
                if ($row['error_code']!=='container_not_ready') throw new RuntimeException('Não é seguro reenviar: confirme o resultado real no Instagram.');
                $stmt=$db->prepare("UPDATE social_posts SET status='pending',container_id=NULL,error_code=NULL WHERE slug=?");$stmt->execute([$row['slug']]);
            }
        }
        echo json_encode($op==='run' ? socialRun($db) : ['status'=>'ok','operation'=>$op]);
    } catch (PDOException $e) { serviceUnavailable('social_database', $e); }
    catch (RuntimeException $e) { http_response_code(422);echo json_encode(['error'=>$e->getMessage()]); }
    exit;
}
// ─── Fim do Instagram editorial ───

// Diagnóstico público mínimo: nenhuma configuração ou tabela é exposta.
if ($method === 'GET' && $action === 'health') {
    $connected = getPdo() !== null;
    http_response_code($connected ? 200 : 503);
    echo json_encode(['status' => $connected ? 'ok' : 'unavailable', 'version' => '2026-12-30.1']);
    exit;
}

if (in_array($action, ['google_auth_url', 'google_exchange'], true)
    && (!$GOOGLE_CLIENT_ID || !$GOOGLE_SECRET || AUTH_SECRET === '' || !function_exists('curl_init'))) {
    http_response_code(503);
    logServiceFailure('google_configuration');
    echo json_encode(['error' => 'O login com Google ainda não está disponível neste site.', 'code' => 'not_configured']);
    exit;
}

// Iniciar OAuth não consulta o MySQL nem executa manutenção de comentários.
// A conexão só é necessária no retorno para localizar a conta e emitir a sessão.
if ($method === 'GET' && $action === 'google_auth_url') {
    $redirect_uri = SITE_URL . '/auth/google';
    $state = bin2hex(random_bytes(32));
    setcookie('vc_oauth_state', $state, [
        'expires' => time() + 600,
        'path' => '/',
        'secure' => true,
        'httponly' => true,
        'samesite' => 'Lax',
    ]);
    $params = http_build_query([
        'client_id' => $GOOGLE_CLIENT_ID,
        'redirect_uri' => $redirect_uri,
        'response_type' => 'code',
        'scope' => 'openid email profile',
        'access_type' => 'online',
        'prompt' => 'select_account',
        'state' => $state,
    ]);
    echo json_encode(['url' => 'https://accounts.google.com/o/oauth2/v2/auth?' . $params]);
    exit;
}

// Reutiliza a conexão, com prazo limitado e erro público sem valores privados.
$pdo = getPdo();
if (!$pdo) serviceUnavailable('database_unavailable');

function ensurePostViewsSchema(PDO $db): void {
    try { $db->query('SELECT 1 FROM post_views LIMIT 1'); return; }
    catch (PDOException $e) { if ((int)($e->errorInfo[1] ?? 0) !== 1146) throw $e; }
    $db->exec("CREATE TABLE IF NOT EXISTS post_views (
        id BIGINT AUTO_INCREMENT PRIMARY KEY, slug VARCHAR(191) NOT NULL,
        title VARCHAR(255) DEFAULT '', category VARCHAR(40) DEFAULT '',
        ip_hash CHAR(64) DEFAULT '', viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_slug_time (slug, viewed_at), INDEX idx_time (viewed_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
}
if (in_array($action, ['track_view', 'top_posts'], true)) ensurePostViewsSchema($pdo);

if ($method === 'GET' && $action === 'session') {
    $claims = requireUser();
    $stmt = $pdo->prepare('SELECT u.id, u.email, p.name, p.nickname, p.avatar_url, p.notifications_site, p.notifications_app FROM users u LEFT JOIN profiles p ON p.id = u.id WHERE u.id = :id LIMIT 1');
    $stmt->execute([':id' => $claims['sub']]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$row) { http_response_code(401); echo json_encode(['error' => 'Sessão inválida']); exit; }
    echo json_encode([
        'user' => ['id' => $row['id'], 'email' => $row['email']],
        'profile' => [
            'id' => $row['id'], 'name' => $row['name'] ?? '', 'nickname' => $row['nickname'] ?? '',
            'avatar_url' => $row['avatar_url'] ?? null,
            'notifications_site' => (bool)($row['notifications_site'] ?? false),
            'notifications_app' => (bool)($row['notifications_app'] ?? false),
        ],
    ]);
    exit;
}

if ($method === 'POST' && $action === 'logout') {
    setcookie('vc_session', '', ['expires' => time() - 3600, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Strict']);
    echo json_encode(['success' => true]);
    exit;
}

// ─── Bootstrap idempotente: garante coluna parent_id e tabela comment_likes ──
// Roda silenciosamente em toda requisição que precisa do banco (custo desprezível).
try {
    // Adiciona coluna parent_id em comments se ainda não existir (MySQL 5.7+)
    $colCheck = $pdo->query(
        "SELECT COUNT(*) FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'comments' AND COLUMN_NAME = 'parent_id'"
    );
    if ($colCheck && intval($colCheck->fetchColumn()) === 0) {
        $pdo->exec("ALTER TABLE comments ADD COLUMN parent_id VARCHAR(36) NULL, ADD INDEX idx_parent (parent_id)");
    }
    // Cria tabela comment_likes se ainda não existir
    $pdo->exec(
        "CREATE TABLE IF NOT EXISTS comment_likes (
            comment_id VARCHAR(36) NOT NULL,
            user_id VARCHAR(255) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (comment_id, user_id),
            INDEX idx_comment (comment_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci"
    );
} catch (PDOException $e) {
    // Migração silenciosa — falhas não bloqueiam a API
}

// ─── GET: buscar comentários (com like_count e liked_by_me opcionais) ────────
if ($method === 'GET' && $action === 'comments') {
    $postId = $_GET['post_id'] ?? '';
    if (!$postId) { http_response_code(400); echo json_encode(['error' => 'post_id obrigatório']); exit; }
    $limit  = max(1, min(200, isset($_GET['limit']) ? intval($_GET['limit']) : 200));
    $viewer = verifySessionToken(requestToken());
    $userId = $viewer['sub'] ?? '';

    if ($userId !== '') {
        $stmt = $pdo->prepare(
            'SELECT c.*,
                    (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS like_count,
                    (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id AND cl.user_id = :uid) AS liked_by_me
             FROM comments c
             WHERE c.post_id = :post_id
             ORDER BY c.created_at DESC LIMIT :lim'
        );
        $stmt->bindValue(':uid', $userId, PDO::PARAM_STR);
    } else {
        $stmt = $pdo->prepare(
            'SELECT c.*,
                    (SELECT COUNT(*) FROM comment_likes cl WHERE cl.comment_id = c.id) AS like_count,
                    0 AS liked_by_me
             FROM comments c
             WHERE c.post_id = :post_id
             ORDER BY c.created_at DESC LIMIT :lim'
        );
    }
    $stmt->bindValue(':post_id', $postId, PDO::PARAM_STR);
    $stmt->bindValue(':lim', $limit, PDO::PARAM_INT);
    $stmt->execute();
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($rows as &$r) {
        $r['like_count']   = intval($r['like_count']);
        $r['liked_by_me']  = intval($r['liked_by_me']) > 0;
    }
    echo json_encode($rows);
    exit;
}

// ─── POST: criar comentário (suporta parent_id para respostas) ───────────────
if ($method === 'POST' && $action === 'comments') {
    $claims = requireUser();
    $body = json_decode(file_get_contents('php://input'), true);
    $postId     = $body['post_id']     ?? '';
    $userId     = (string)$claims['sub'];
    $profileName = $pdo->prepare('SELECT COALESCE(NULLIF(nickname, ""), NULLIF(name, ""), "Usuário") FROM profiles WHERE id = :id');
    $profileName->execute([':id' => $userId]);
    $authorName = (string)($profileName->fetchColumn() ?: 'Usuário');
    $content    = $body['content']     ?? '';
    $parentId   = $body['parent_id']   ?? null;

    if (!$postId || !$userId || !$authorName || !$content) {
        http_response_code(400); echo json_encode(['error' => 'Campos obrigatórios faltando']); exit;
    }

    $content    = htmlspecialchars(strip_tags(trim($content)), ENT_QUOTES, 'UTF-8');
    $authorName = htmlspecialchars(strip_tags(trim($authorName)), ENT_QUOTES, 'UTF-8');

    if (strlen($content) > 1000) { http_response_code(400); echo json_encode(['error' => 'Comentário muito longo']); exit; }
    if (strlen($authorName) < 2) { http_response_code(400); echo json_encode(['error' => 'Nome muito curto']); exit; }

    // Valida parent_id (deve existir e pertencer ao mesmo post)
    if ($parentId) {
        $chk = $pdo->prepare('SELECT post_id, parent_id FROM comments WHERE id = :id');
        $chk->execute([':id' => $parentId]);
        $parent = $chk->fetch(PDO::FETCH_ASSOC);
        if (!$parent || $parent['post_id'] !== $postId) {
            http_response_code(400); echo json_encode(['error' => 'Comentário pai inválido']); exit;
        }
        // Limita a profundidade a 1 nível: se o parent já tem parent, anexa ao avô
        if (!empty($parent['parent_id'])) {
            $parentId = $parent['parent_id'];
        }
    }

    $id = bin2hex(random_bytes(16));
    $stmt = $pdo->prepare('INSERT INTO comments (id, post_id, user_id, author_name, content, parent_id) VALUES (:id, :post_id, :user_id, :author_name, :content, :parent_id)');
    $stmt->execute([
        ':id' => $id,
        ':post_id' => $postId,
        ':user_id' => $userId,
        ':author_name' => $authorName,
        ':content' => $content,
        ':parent_id' => $parentId,
    ]);
    echo json_encode(['id' => $id, 'parent_id' => $parentId, 'success' => true]);
    exit;
}

// ─── DELETE: excluir comentário ──────────────────────────────────────────────
if ($method === 'DELETE' && $action === 'comments') {
    $claims = requireUser();
    $id     = $_GET['id']      ?? '';
    $userId = (string)$claims['sub'];
    if (!$id || !$userId) { http_response_code(400); echo json_encode(['error' => 'id e user_id obrigatórios']); exit; }
    $owner = $pdo->prepare('SELECT id FROM comments WHERE id = :id AND user_id = :user_id');
    $owner->execute([':id' => $id, ':user_id' => $userId]);
    if (!$owner->fetchColumn()) { http_response_code(403); echo json_encode(['error' => 'Sem permissão']); exit; }
    $pdo->beginTransaction();
    try {
        $pdo->prepare('DELETE FROM comment_likes WHERE comment_id = :id OR comment_id IN (SELECT id FROM comments WHERE parent_id = :id)')->execute([':id' => $id]);
        $pdo->prepare('DELETE FROM comments WHERE parent_id = :id')->execute([':id' => $id]);
        $pdo->prepare('DELETE FROM comments WHERE id = :id AND user_id = :user_id')->execute([':id' => $id, ':user_id' => $userId]);
        $pdo->commit();
        echo json_encode(['success' => true]);
    } catch (Throwable $e) {
        $pdo->rollBack();
        http_response_code(500); echo json_encode(['error' => 'Falha ao excluir comentário']);
    }
    exit;
}

// ─── POST: curtir comentário (idempotente via PK) ────────────────────────────
if ($method === 'POST' && $action === 'comment-like') {
    $claims = requireUser();
    $body = json_decode(file_get_contents('php://input'), true);
    $commentId = $body['comment_id'] ?? '';
    $userId    = (string)$claims['sub'];
    if (!$commentId || !$userId) { http_response_code(400); echo json_encode(['error' => 'comment_id e user_id obrigatórios']); exit; }
    try {
        $stmt = $pdo->prepare('INSERT IGNORE INTO comment_likes (comment_id, user_id) VALUES (:c, :u)');
        $stmt->execute([':c' => $commentId, ':u' => $userId]);
        $cnt = $pdo->prepare('SELECT COUNT(*) FROM comment_likes WHERE comment_id = :c');
        $cnt->execute([':c' => $commentId]);
        echo json_encode(['success' => true, 'like_count' => intval($cnt->fetchColumn()), 'liked_by_me' => true]);
    } catch (PDOException $e) {
        http_response_code(500); echo json_encode(['error' => 'Falha ao curtir']);
    }
    exit;
}

// ─── DELETE: descurtir comentário ────────────────────────────────────────────
if ($method === 'DELETE' && $action === 'comment-like') {
    $claims = requireUser();
    $commentId = $_GET['comment_id'] ?? '';
    $userId    = (string)$claims['sub'];
    if (!$commentId || !$userId) { http_response_code(400); echo json_encode(['error' => 'comment_id e user_id obrigatórios']); exit; }
    $pdo->prepare('DELETE FROM comment_likes WHERE comment_id = :c AND user_id = :u')
        ->execute([':c' => $commentId, ':u' => $userId]);
    $cnt = $pdo->prepare('SELECT COUNT(*) FROM comment_likes WHERE comment_id = :c');
    $cnt->execute([':c' => $commentId]);
    echo json_encode(['success' => true, 'like_count' => intval($cnt->fetchColumn()), 'liked_by_me' => false]);
    exit;
}

// ─── POST: registro de usuário ───────────────────────────────────────────────
if ($method === 'POST' && $action === 'register') {
    $body     = json_decode(file_get_contents('php://input'), true);
    $name     = trim($body['name']     ?? '');
    $nickname = trim($body['nickname'] ?? '');
    $email    = trim($body['email']    ?? '');
    $password = $body['password']      ?? '';
    enforceRateLimit('register', 5, 3600);

    if (!$name || !$nickname || !$email || !$password) {
        http_response_code(400); echo json_encode(['error' => 'Todos os campos são obrigatórios']); exit;
    }
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400); echo json_encode(['error' => 'Email inválido']); exit;
    }
    if (strlen($password) < 10) {
        http_response_code(400); echo json_encode(['error' => 'Senha deve ter pelo menos 10 caracteres']); exit;
    }
    if (ADMIN_EMAIL !== '' && strtolower($email) === ADMIN_EMAIL) {
        http_response_code(403); echo json_encode(['error' => 'Este endereço não pode ser cadastrado por este formulário']); exit;
    }

    // Checar email duplicado
    $check = $pdo->prepare('SELECT id FROM users WHERE email = :email');
    $check->execute([':email' => $email]);
    if ($check->fetch()) {
        http_response_code(409); echo json_encode(['error' => 'Email já cadastrado']); exit;
    }

    $id           = bin2hex(random_bytes(16));
    $passwordHash = password_hash($password, PASSWORD_BCRYPT);

    $pdo->beginTransaction();
    try {
        $pdo->prepare('INSERT INTO users (id, email, password_hash) VALUES (:id, :email, :hash)')
            ->execute([':id' => $id, ':email' => $email, ':hash' => $passwordHash]);
        $pdo->prepare('INSERT INTO profiles (id, name, nickname) VALUES (:id, :name, :nickname)')
            ->execute([':id' => $id, ':name' => $name, ':nickname' => $nickname]);
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) $pdo->rollBack();
        throw $e;
    }

    $profile = ['id' => $id, 'name' => $name, 'nickname' => $nickname, 'avatar_url' => null, 'notifications_site' => false, 'notifications_app' => false, 'created_at' => date('Y-m-d H:i:s')];
    $sessionToken = issueSessionToken($id, $email);
    setSessionCookie($sessionToken);
    echo json_encode([
        'user' => ['id' => $id, 'email' => $email],
        'profile' => $profile,
        'is_admin' => strtolower($email) === ADMIN_EMAIL,
    ]);
    exit;
}

// ─── POST: login ─────────────────────────────────────────────────────────────
if ($method === 'POST' && $action === 'login') {
    $body     = json_decode(file_get_contents('php://input'), true);
    $email    = trim($body['email']    ?? '');
    $password = $body['password']      ?? '';
    enforceRateLimit('login|' . strtolower($email), 10, 900);

    if (!$email || !$password) {
        http_response_code(400); echo json_encode(['error' => 'Email e senha obrigatórios']); exit;
    }

    $stmt = $pdo->prepare('SELECT id, email, password_hash FROM users WHERE email = :email');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$user) {
        http_response_code(401); echo json_encode(['error' => 'Email ou senha incorretos']); exit;
    }
    // Conta criada via Google (sem senha) — orientar a usar o Google
    if (empty($user['password_hash'])) {
        http_response_code(401); echo json_encode(['error' => 'Email ou senha incorretos']); exit;
    }
    if (!password_verify($password, $user['password_hash'])) {
        http_response_code(401); echo json_encode(['error' => 'Email ou senha incorretos']); exit;
    }

    $profileStmt = $pdo->prepare('SELECT * FROM profiles WHERE id = :id');
    $profileStmt->execute([':id' => $user['id']]);
    $profile = $profileStmt->fetch(PDO::FETCH_ASSOC) ?: [];

    if (!$profile) {
        $profile = ['id' => $user['id'], 'name' => '', 'nickname' => '', 'avatar_url' => null, 'notifications_site' => false, 'notifications_app' => false];
    }
    $profile['notifications_site'] = (bool)$profile['notifications_site'];
    $profile['notifications_app']  = (bool)$profile['notifications_app'];

    $sessionToken = issueSessionToken($user['id'], $user['email']);
    setSessionCookie($sessionToken);
    echo json_encode([
        'user' => ['id' => $user['id'], 'email' => $user['email']],
        'profile' => $profile,
        'is_admin' => strtolower($user['email']) === ADMIN_EMAIL,
    ]);
    exit;
}

// ─── GET: buscar perfil público ───────────────────────────────────────────────
if ($method === 'GET' && $action === 'profile') {
    $userId = $_GET['user_id'] ?? '';
    if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id obrigatório']); exit; }

    $stmt = $pdo->prepare('SELECT p.id, p.name, p.nickname, p.avatar_url, u.created_at FROM profiles p JOIN users u ON p.id = u.id WHERE p.id = :id');
    $stmt->execute([':id' => $userId]);
    $profile = $stmt->fetch(PDO::FETCH_ASSOC);

    if (!$profile) { http_response_code(404); echo json_encode(['error' => 'Perfil não encontrado']); exit; }

    echo json_encode($profile);
    exit;
}

// ─── PUT: atualizar perfil ────────────────────────────────────────────────────
if ($method === 'PUT' && $action === 'profile') {
    $claims = requireUser();
    $body   = json_decode(file_get_contents('php://input'), true);
    $userId = (string)$claims['sub'];
    if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id obrigatório']); exit; }

    $allowed = ['name', 'nickname', 'notifications_site', 'notifications_app'];
    $sets    = [];
    $params  = [':id' => $userId];

    foreach ($allowed as $field) {
        if (isset($body[$field])) {
            $sets[]          = "$field = :$field";
            $params[":$field"] = $body[$field];
        }
    }

    if (empty($sets)) { http_response_code(400); echo json_encode(['error' => 'Nenhum campo para atualizar']); exit; }

    $pdo->prepare('UPDATE profiles SET ' . implode(', ', $sets) . ' WHERE id = :id')->execute($params);
    echo json_encode(['success' => true]);
    exit;
}

// ─── POST: upload de avatar ───────────────────────────────────────────────────
if ($method === 'POST' && $action === 'upload_avatar') {
    $claims = requireUser();
    $userId = (string)$claims['sub'];
    if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id obrigatório']); exit; }

    if (!isset($_FILES['avatar']) || $_FILES['avatar']['error'] !== UPLOAD_ERR_OK) {
        http_response_code(400); echo json_encode(['error' => 'Arquivo inválido']); exit;
    }

    $file     = $_FILES['avatar'];
    $allowed  = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    $finfo    = new finfo(FILEINFO_MIME_TYPE);
    $mimeType = $finfo->file($file['tmp_name']);

    if (!in_array($mimeType, $allowed)) {
        http_response_code(400); echo json_encode(['error' => 'Tipo de arquivo não permitido']); exit;
    }
    if ($file['size'] > 2 * 1024 * 1024) {
        http_response_code(400); echo json_encode(['error' => 'Imagem deve ter no máximo 2MB']); exit;
    }

    if (!is_dir(AVATAR_DIR)) mkdir(AVATAR_DIR, 0755, true);

    $ext      = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp', 'image/gif' => 'gif'][$mimeType];
    $filename = $userId . '.' . $ext;
    $dest     = AVATAR_DIR . $filename;

    // Remove old avatars for this user (any extension)
    foreach (glob(AVATAR_DIR . $userId . '.*') as $old) { unlink($old); }

    if (!move_uploaded_file($file['tmp_name'], $dest)) {
        http_response_code(500); echo json_encode(['error' => 'Falha ao salvar imagem']); exit;
    }

    $avatarUrl = AVATAR_URL . $filename . '?t=' . time();
    $pdo->prepare('UPDATE profiles SET avatar_url = :url WHERE id = :id')
        ->execute([':url' => $avatarUrl, ':id' => $userId]);

    echo json_encode(['success' => true, 'avatar_url' => $avatarUrl]);
    exit;
}
// ─── POST: troca code Google por sessão (chamado pelo React após redirect) ──────
if ($method === 'POST' && $action === 'google_exchange') {
    if (!$GOOGLE_CLIENT_ID || !$GOOGLE_SECRET) {
        http_response_code(503);
        echo json_encode(['error' => 'Google OAuth não configurado.']);
        exit;
    }

    $body         = json_decode(file_get_contents('php://input'), true);
    $code         = trim($body['code'] ?? '');
    $state        = trim($body['state'] ?? '');
    $redirect_uri = trim($body['redirect_uri'] ?? SITE_URL . '/auth/google');

    if (!$code) {
        http_response_code(400);
        echo json_encode(['error' => 'code obrigatório']);
        exit;
    }
    if ($redirect_uri !== SITE_URL . '/auth/google') {
        http_response_code(400); echo json_encode(['error' => 'redirect_uri inválido']); exit;
    }
    $expectedState = $_COOKIE['vc_oauth_state'] ?? '';
    setcookie('vc_oauth_state', '', ['expires' => time() - 3600, 'path' => '/', 'secure' => true, 'httponly' => true, 'samesite' => 'Lax']);
    if ($state === '' || $expectedState === '' || !hash_equals($expectedState, $state)) {
        http_response_code(403); echo json_encode(['error' => 'Tentativa de login inválida ou expirada', 'code' => 'invalid_state']); exit;
    }

    // 1. Trocar code por access_token
    $tokenPostData = http_build_query([
        'code'          => $code,
        'client_id'     => $GOOGLE_CLIENT_ID,
        'client_secret' => $GOOGLE_SECRET,
        'redirect_uri'  => $redirect_uri,
        'grant_type'    => 'authorization_code',
    ]);

    $tokenRaw = null;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://oauth2.googleapis.com/token');
        curl_setopt_array($ch, [
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => $tokenPostData,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 15,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER     => ['Content-Type: application/x-www-form-urlencoded'],
        ]);
        $tokenRaw = curl_exec($ch);
        curl_close($ch);
    }

    $tokenData = $tokenRaw ? json_decode($tokenRaw, true) : null;
    if (!$tokenData || empty($tokenData['access_token'])) {
        http_response_code(502);
        echo json_encode(['error' => 'Falha ao obter token do Google. Tente novamente.', 'code' => 'token_failed']);
        exit;
    }

    // 2. Buscar informações do usuário
    $userInfoRaw = null;
    if (function_exists('curl_init')) {
        $ch = curl_init('https://www.googleapis.com/oauth2/v3/userinfo');
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_TIMEOUT        => 10,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_HTTPHEADER     => ['Authorization: Bearer ' . $tokenData['access_token']],
        ]);
        $userInfoRaw = curl_exec($ch);
        curl_close($ch);
    }

    $googleUser = $userInfoRaw ? json_decode($userInfoRaw, true) : null;
    if (!$googleUser || empty($googleUser['email']) || empty($googleUser['email_verified'])) {
        http_response_code(502);
        echo json_encode(['error' => 'Não foi possível obter dados do Google.', 'code' => 'userinfo_failed']);
        exit;
    }

    $googleId  = $googleUser['sub'];
    $email     = $googleUser['email'];
    $name      = $googleUser['name'] ?? explode('@', $email)[0];
    $avatarUrl = $googleUser['picture'] ?? null;

    // 3. Criar ou encontrar usuário no banco
    $stmt = $pdo->prepare('SELECT id, email FROM users WHERE google_id = :gid OR email = :email LIMIT 1');
    $stmt->execute([':gid' => $googleId, ':email' => $email]);
    $existing = $stmt->fetch(PDO::FETCH_ASSOC);

    if ($existing) {
        $userId = $existing['id'];
        $pdo->prepare('UPDATE users SET google_id = :gid WHERE id = :id AND google_id IS NULL')
            ->execute([':gid' => $googleId, ':id' => $userId]);
    } else {
        $userId   = bin2hex(random_bytes(16));
        $nickname = strtolower(preg_replace('/[^a-zA-Z0-9]/', '', explode(' ', $name)[0]));
        $nickname = $nickname ?: 'usuario' . substr($userId, 0, 6);
        $pdo->prepare('INSERT INTO users (id, email, password_hash, google_id) VALUES (:id, :email, :hash, :gid)')
            ->execute([':id' => $userId, ':email' => $email, ':hash' => '', ':gid' => $googleId]);
        $pdo->prepare('INSERT INTO profiles (id, name, nickname, avatar_url) VALUES (:id, :name, :nick, :avatar)')
            ->execute([':id' => $userId, ':name' => $name, ':nick' => $nickname, ':avatar' => $avatarUrl]);
    }

    $profileStmt = $pdo->prepare('SELECT * FROM profiles WHERE id = :id');
    $profileStmt->execute([':id' => $userId]);
    $profile = $profileStmt->fetch(PDO::FETCH_ASSOC) ?: [];
    $profile['notifications_site'] = (bool)($profile['notifications_site'] ?? false);
    $profile['notifications_app']  = (bool)($profile['notifications_app']  ?? false);

    $sessionToken = issueSessionToken($userId, $email);
    setSessionCookie($sessionToken);
    echo json_encode([
        'user'     => ['id' => $userId, 'email' => $email],
        'profile'  => $profile,
        'is_admin' => strtolower($email) === ADMIN_EMAIL,
    ]);
    exit;
}

// ─── Favorite Assets CRUD ────────────────────────────────────────────────────
if ($action === 'favorite_assets') {
    $claims = requireUser();
    $authenticatedUserId = (string)$claims['sub'];
    if ($method === 'GET') {
        $userId = $authenticatedUserId;
        if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id obrigatório']); exit; }
        $stmt = $pdo->prepare('SELECT * FROM user_favorite_assets WHERE user_id = :uid ORDER BY created_at DESC');
        $stmt->execute([':uid' => $userId]);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }
    if ($method === 'POST') {
        $body = json_decode(file_get_contents('php://input'), true);
        $uid   = $authenticatedUserId;
        $key   = $body['asset_key'] ?? '';
        $label = $body['asset_label'] ?? '';
        $cat   = $body['asset_category'] ?? '';
        $icon  = $body['asset_icon'] ?? '';
        if (!$uid || !$key || !$label || !$cat) { http_response_code(400); echo json_encode(['error' => 'Dados obrigatórios faltando']); exit; }
        $id = bin2hex(random_bytes(16));
        $stmt = $pdo->prepare('INSERT IGNORE INTO user_favorite_assets (id, user_id, asset_key, asset_label, asset_category, asset_icon) VALUES (:id, :uid, :key, :label, :cat, :icon)');
        $stmt->execute([':id' => $id, ':uid' => $uid, ':key' => $key, ':label' => $label, ':cat' => $cat, ':icon' => $icon]);
        echo json_encode(['id' => $id, 'user_id' => $uid, 'asset_key' => $key, 'asset_label' => $label, 'asset_category' => $cat, 'asset_icon' => $icon, 'created_at' => date('c')]);
        exit;
    }
    if ($method === 'DELETE') {
        $body = json_decode(file_get_contents('php://input'), true);
        $uid = $authenticatedUserId;
        $key = $body['asset_key'] ?? '';
        if (!$uid || !$key) { http_response_code(400); echo json_encode(['error' => 'user_id e asset_key obrigatórios']); exit; }
        $stmt = $pdo->prepare('DELETE FROM user_favorite_assets WHERE user_id = :uid AND asset_key = :key');
        $stmt->execute([':uid' => $uid, ':key' => $key]);
        echo json_encode(['ok' => true]);
        exit;
    }
}

// ─── User Price Alerts CRUD ──────────────────────────────────────────────────
if ($action === 'price_alerts') {
    $claims = requireUser();
    $authenticatedUserId = (string)$claims['sub'];
    if ($method === 'GET') {
        $userId = $authenticatedUserId;
        if (!$userId) { http_response_code(400); echo json_encode(['error' => 'user_id obrigatório']); exit; }
        $stmt = $pdo->prepare('SELECT * FROM user_price_alerts WHERE user_id = :uid ORDER BY created_at DESC');
        $stmt->execute([':uid' => $userId]);
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }
    if ($method === 'POST') {
        $body = json_decode(file_get_contents('php://input'), true);
        $uid   = $authenticatedUserId;
        $key   = $body['asset_key'] ?? '';
        $label = $body['asset_label'] ?? '';
        $dir   = $body['direction'] ?? '';
        $thresh = $body['threshold'] ?? 0;
        if (!$uid || !$key || !$label || !in_array($dir, ['above','below']) || $thresh <= 0) {
            http_response_code(400); echo json_encode(['error' => 'Dados inválidos']); exit;
        }
        $id = bin2hex(random_bytes(16));
        $stmt = $pdo->prepare('INSERT INTO user_price_alerts (id, user_id, asset_key, asset_label, direction, threshold) VALUES (:id, :uid, :key, :label, :dir, :thresh)');
        $stmt->execute([':id' => $id, ':uid' => $uid, ':key' => $key, ':label' => $label, ':dir' => $dir, ':thresh' => $thresh]);
        echo json_encode(['id' => $id, 'user_id' => $uid, 'asset_key' => $key, 'asset_label' => $label, 'direction' => $dir, 'threshold' => (float)$thresh, 'enabled' => true]);
        exit;
    }
    if ($method === 'PUT') {
        $body = json_decode(file_get_contents('php://input'), true);
        $id  = $body['id'] ?? '';
        $uid = $authenticatedUserId;
        $enabled = isset($body['enabled']) ? ($body['enabled'] ? 1 : 0) : null;
        if (!$id || !$uid) { http_response_code(400); echo json_encode(['error' => 'id e user_id obrigatórios']); exit; }
        if ($enabled !== null) {
            $stmt = $pdo->prepare('UPDATE user_price_alerts SET enabled = :en WHERE id = :id AND user_id = :uid');
            $stmt->execute([':en' => $enabled, ':id' => $id, ':uid' => $uid]);
        }
        echo json_encode(['ok' => true]);
        exit;
    }
    if ($method === 'DELETE') {
        $body = json_decode(file_get_contents('php://input'), true);
        $id  = $body['id'] ?? '';
        $uid = $authenticatedUserId;
        if (!$id || !$uid) { http_response_code(400); echo json_encode(['error' => 'id e user_id obrigatórios']); exit; }
        $stmt = $pdo->prepare('DELETE FROM user_price_alerts WHERE id = :id AND user_id = :uid');
        $stmt->execute([':id' => $id, ':uid' => $uid]);
        echo json_encode(['ok' => true]);
        exit;
    }
}

// ─── Newsletter: inscrever ────────────────────────────────────────────────────
if ($method === 'POST' && $action === 'newsletter_subscribe') {
    enforceRateLimit('newsletter_subscribe', 5, 3600);
    $body  = json_decode(file_get_contents('php://input'), true) ?? [];
    $email = strtolower(trim($body['email'] ?? ''));
    $cats  = implode(',', array_filter(array_map('trim', (array)($body['categories'] ?? []))));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400); echo json_encode(['error' => 'Email inválido']); exit;
    }
    // Uma inscrição pública nunca altera categorias nem reativa uma inscrição existente.
    $stmt = $pdo->prepare(
        "INSERT IGNORE INTO newsletter_subscribers (email, categories, is_active) VALUES (?, ?, 1)"
    );
    $stmt->execute([$email, $cats]);
    echo json_encode(['success' => true]); exit;
}

// ─── Newsletter: buscar inscrito + histórico ──────────────────────────────────
if ($method === 'GET' && $action === 'newsletter_get') {
    $claims = requireUser();
    $email = strtolower(trim((string)($claims['email'] ?? '')));
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        echo json_encode(['subscriber' => null, 'history' => []]); exit;
    }
    $stmt = $pdo->prepare(
        "SELECT id, email, categories, is_active, created_at, updated_at
         FROM newsletter_subscribers WHERE email = ?"
    );
    $stmt->execute([$email]);
    $sub = $stmt->fetch(PDO::FETCH_ASSOC) ?: null;
    $hist = [];
    if ($sub) {
        $stmt2 = $pdo->prepare(
            "SELECT id, subject, categories, status, sent_at
             FROM newsletter_sends WHERE subscriber_email = ?
             ORDER BY sent_at DESC LIMIT 20"
        );
        $stmt2->execute([$email]);
        $hist = $stmt2->fetchAll(PDO::FETCH_ASSOC);
    }
    echo json_encode(['subscriber' => $sub, 'history' => $hist]); exit;
}

// ─── Newsletter: pausar / reativar / atualizar categorias ────────────────────
if ($method === 'POST' && $action === 'newsletter_update') {
    $claims = requireUser();
    $body      = json_decode(file_get_contents('php://input'), true) ?? [];
    $email     = strtolower(trim((string)($claims['email'] ?? '')));
    $is_active = isset($body['is_active']) ? (int)$body['is_active'] : null;
    $cats      = isset($body['categories'])
                   ? implode(',', array_filter(array_map('trim', (array)$body['categories'])))
                   : null;
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400); echo json_encode(['error' => 'Email inválido']); exit;
    }
    $sets = []; $params = [];
    if ($is_active !== null) { $sets[] = 'is_active=?';  $params[] = $is_active; }
    if ($cats     !== null) { $sets[] = 'categories=?'; $params[] = $cats; }
    if (!empty($sets)) {
        $sets[]    = 'updated_at=NOW()';
        $params[]  = $email;
        $pdo->prepare("UPDATE newsletter_subscribers SET " . implode(', ', $sets) . " WHERE email=?")
            ->execute($params);
    }
    echo json_encode(['success' => true, 'is_active' => $is_active]); exit;
}

// ─── Newsletter: worker de envio (CRON ou painel admin) ──────────────────────
// Cron sugerido Hostinger: 0 9 * * 1  →  toda segunda-feira às 9h
// Chamada: POST api.php?action=newsletter_send  body: {secret, subject, body, categories[]}
if ($method === 'POST' && $action === 'newsletter_send') {
    requireAdmin($pdo);
    $body     = json_decode(file_get_contents('php://input'), true) ?? [];
    $subject   = trim($body['subject'] ?? 'Newsletter VicioCode — Novidades da Semana');
    $html_body = trim($body['body']    ?? '');
    $send_cats = array_filter(array_map('trim', (array)($body['categories'] ?? [])));
    if (empty($subject) || empty($html_body)) {
        http_response_code(400); echo json_encode(['error' => 'subject e body obrigatórios']); exit;
    }
    // Busca inscritos ativos
    $stmt = $pdo->prepare("SELECT email, categories FROM newsletter_subscribers WHERE is_active = 1");
    $stmt->execute();
    $all = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $sent = 0; $skipped = 0;
    foreach ($all as $row) {
        // Filtra por categoria se especificado
        if (!empty($send_cats)) {
            $sub_cats = array_filter(array_map('trim', explode(',', $row['categories'] ?? '')));
            if (empty(array_intersect($send_cats, $sub_cats))) { $skipped++; continue; }
        }
        $email = $row['email'];
        $unsubscribe_link = 'https://viciocode.com/configuracoes';
        $full_html = '<!DOCTYPE html><html lang="pt-BR"><body style="margin:0;padding:0;background:#09090b">'
            . '<table width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;margin:0 auto;background:#18181b;border-radius:12px;padding:32px">'
            . '<tr><td><h2 style="color:#a78bfa;font-family:sans-serif;margin:0 0 16px">VicioCode</h2></td></tr>'
            . '<tr><td style="color:#e4e4e7;font-family:sans-serif;font-size:15px;line-height:1.7">'
            . $html_body
            . '</td></tr>'
            . '<tr><td style="padding-top:32px;border-top:1px solid #3f3f46;font-family:sans-serif;font-size:12px;color:#71717a">'
            . 'Você recebe este email pois se inscreveu em <a href="https://viciocode.com" style="color:#a78bfa">viciocode.com</a>. '
            . '<a href="' . $unsubscribe_link . '" style="color:#a78bfa">Cancelar inscrição</a>'
            . '</td></tr></table></body></html>';

        $headers = implode("\r\n", [
            'From: VicioCode <noreply@viciocode.com>',
            'Reply-To: contato@viciocode.com',
            'MIME-Version: 1.0',
            'Content-Type: text/html; charset=UTF-8',
            'X-Mailer: VicioCode-Newsletter/1.0',
        ]);
        $ok = @mail($email, '=?UTF-8?B?' . base64_encode($subject) . '?=', $full_html, $headers);

        $pdo->prepare(
            "INSERT INTO newsletter_sends (subscriber_email, subject, categories, status)
             VALUES (?, ?, ?, ?)"
        )->execute([$email, $subject, implode(',', $send_cats), $ok ? 'sent' : 'failed']);

        $ok ? $sent++ : $skipped++;
    }
    echo json_encode(['success' => true, 'sent' => $sent, 'skipped' => $skipped, 'total' => count($all)]);
    exit;
}

// ─── Post Views: tracking de leitura (rate-limit 30 min por IP+slug) ─────────
if ($method === 'POST' && $action === 'track_view') {
    $body     = json_decode(file_get_contents('php://input'), true) ?? [];
    $slug     = trim($body['slug'] ?? '');
    $title    = trim($body['title'] ?? '');
    $category = trim($body['category'] ?? '');
    if ($slug === '' || strlen($slug) > 191) {
        http_response_code(400); echo json_encode(['error' => 'slug inválido']); exit;
    }
    $ip       = $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    $ip       = explode(',', $ip)[0];
    $ip_hash  = hash('sha256', $ip . '|vc-views-2026');

    // Rate-limit: mesmo ip+slug não conta de novo dentro de 30 min
    $stmt = $pdo->prepare(
        "SELECT id FROM post_views
         WHERE slug = ? AND ip_hash = ? AND viewed_at >= (NOW() - INTERVAL 30 MINUTE)
         LIMIT 1"
    );
    $stmt->execute([$slug, $ip_hash]);
    if ($stmt->fetch()) { echo json_encode(['success' => true, 'throttled' => true]); exit; }

    $pdo->prepare(
        "INSERT INTO post_views (slug, title, category, ip_hash) VALUES (?, ?, ?, ?)"
    )->execute([$slug, mb_substr($title, 0, 255), mb_substr($category, 0, 40), $ip_hash]);
    echo json_encode(['success' => true]); exit;
}

// ─── Post Views: top posts por período (week/month/all) ──────────────────────
if ($method === 'GET' && $action === 'top_posts') {
    $period = $_GET['period'] ?? 'week';
    $limit  = max(1, min(20, (int)($_GET['limit'] ?? 5)));
    $where  = match ($period) {
        'month' => 'WHERE viewed_at >= (NOW() - INTERVAL 30 DAY)',
        'all'   => '',
        default => 'WHERE viewed_at >= (NOW() - INTERVAL 7 DAY)',
    };
    $stmt = $pdo->prepare(
        "SELECT slug, MAX(title) AS title, MAX(category) AS category, COUNT(*) AS views
         FROM post_views $where
         GROUP BY slug ORDER BY views DESC LIMIT $limit"
    );
    $stmt->execute();
    echo json_encode(['posts' => $stmt->fetchAll(PDO::FETCH_ASSOC)]); exit;
}

http_response_code(404);
echo json_encode(['error' => 'Endpoint não encontrado']);

/*
════════════════════════════════════════════════════
SQL para executar no phpMyAdmin (criar todas as tabelas):
════════════════════════════════════════════════════

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL DEFAULT '',
    google_id VARCHAR(64) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_google_id (google_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Se a tabela já existe, adicione a coluna google_id:
-- ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(64) DEFAULT NULL;
-- ALTER TABLE users ADD INDEX IF NOT EXISTS idx_google_id (google_id);
-- ALTER TABLE users MODIFY COLUMN password_hash VARCHAR(255) NOT NULL DEFAULT '';

CREATE TABLE IF NOT EXISTS profiles (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL DEFAULT '',
    nickname VARCHAR(30) NOT NULL DEFAULT '',
    avatar_url VARCHAR(500) DEFAULT NULL,
    notifications_site TINYINT(1) DEFAULT 0,
    notifications_app TINYINT(1) DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS widget_cache (
    widget      VARCHAR(20) PRIMARY KEY,   -- 'b3', 'rates', 'crypto'
    data        LONGTEXT NOT NULL,         -- JSON payload
    fetched_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    fetch_date  DATE NOT NULL,             -- data da última busca real
    req_count   INT DEFAULT 0             -- total de requisições feitas hoje
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS price_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    asset_type VARCHAR(10) NOT NULL,
    asset_code VARCHAR(20) NOT NULL,
    price DECIMAL(20,6) NOT NULL,
    price_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_asset_date (asset_type, asset_code, price_date),
    INDEX idx_type_code (asset_type, asset_code),
    INDEX idx_date (price_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS history_backfill_state (
    asset_type VARCHAR(10) NOT NULL,
    asset_code VARCHAR(20) NOT NULL,
    points INT NOT NULL DEFAULT 0,
    first_date DATE NULL,
    last_date DATE NULL,
    is_complete TINYINT(1) NOT NULL DEFAULT 0,
    last_attempt_at DATETIME NULL,
    last_error VARCHAR(255) NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (asset_type, asset_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comments (
    id VARCHAR(36) PRIMARY KEY,
    post_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    author_name VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    parent_id VARCHAR(36) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_post_id (post_id),
    INDEX idx_user_id (user_id),
    INDEX idx_parent (parent_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS comment_likes (
    comment_id VARCHAR(36) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (comment_id, user_id),
    INDEX idx_comment (comment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_price_alerts (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    asset_key VARCHAR(50) NOT NULL,
    asset_label VARCHAR(100) NOT NULL,
    direction ENUM('above','below') NOT NULL,
    threshold DECIMAL(18,4) NOT NULL,
    enabled TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_user_alerts (user_id),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS user_favorite_assets (
    id VARCHAR(36) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    asset_key VARCHAR(50) NOT NULL,
    asset_label VARCHAR(100) NOT NULL,
    asset_category VARCHAR(30) NOT NULL,
    asset_icon VARCHAR(10) DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uk_user_asset (user_id, asset_key),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS post_views (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    slug VARCHAR(191) NOT NULL,
    title VARCHAR(255) DEFAULT '',
    category VARCHAR(40) DEFAULT '',
    ip_hash CHAR(64) DEFAULT '',
    viewed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_slug_time (slug, viewed_at),
    INDEX idx_time (viewed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(191) NOT NULL UNIQUE,
    categories VARCHAR(255) DEFAULT '',
    is_active TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_sends (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    subscriber_email VARCHAR(191) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    categories VARCHAR(255) DEFAULT '',
    status ENUM('sent','failed','pending') DEFAULT 'pending',
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email_time (subscriber_email, sent_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

*/

// Já foi adicionado acima — esse bloco é reservado para append via script
