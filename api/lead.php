<?php
/**
 * Saytdagi murojaat formasini qabul qiladi va Telegramga yuboradi.
 * Sozlash: shu papkadagi config.sample.php ni config.php deb nusxalang
 * va ichiga bot tokeni hamda chat ID ni yozing.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

function respond(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body, JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, ['ok' => false, 'error' => 'method_not_allowed']);
}

$configFile = __DIR__ . '/config.php';
if (!is_file($configFile)) {
    respond(500, ['ok' => false, 'error' => 'not_configured']);
}
$config = require $configFile;
if (empty($config['bot_token']) || empty($config['chat_id'])) {
    respond(500, ['ok' => false, 'error' => 'not_configured']);
}

$raw = file_get_contents('php://input', false, null, 0, 20000);
$data = json_decode($raw ?: '', true);
if (!is_array($data)) {
    $data = $_POST;
}

function field(array $data, string $key, int $max): string
{
    $value = isset($data[$key]) && is_string($data[$key]) ? $data[$key] : '';
    $value = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/u', '', $value) ?? '');
    return mb_substr($value, 0, $max);
}

// Botlarga qarshi yashirin maydon: toʻldirilgan boʻlsa, jimgina "qabul qilindi" deymiz
if (field($data, 'website', 200) !== '') {
    respond(200, ['ok' => true]);
}

$name    = field($data, 'name', 80);
$phone   = preg_replace('/\D/', '', field($data, 'phone', 30)) ?? '';
$service = field($data, 'service', 120);
$message = field($data, 'message', 1500);
$lang    = field($data, 'lang', 2) === 'ru' ? 'ruscha' : 'oʻzbekcha';

if (mb_strlen($name) < 2 || strlen($phone) < 9 || strlen($phone) > 15) {
    respond(422, ['ok' => false, 'error' => 'invalid']);
}

// Bitta IP dan daqiqasiga koʻpi bilan 5 ta murojaat
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$rateFile = sys_get_temp_dir() . '/taxaccount_lead_' . md5($ip);
$now = time();
$hits = [];
if (is_file($rateFile)) {
    $hits = array_filter(
        array_map('intval', explode(',', (string) file_get_contents($rateFile))),
        static fn (int $t): bool => $t > $now - 60
    );
}
if (count($hits) >= 5) {
    respond(429, ['ok' => false, 'error' => 'too_many_requests']);
}
$hits[] = $now;
@file_put_contents($rateFile, implode(',', $hits), LOCK_EX);

$esc = static fn (string $s): string => htmlspecialchars($s, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

$text = "<b>Saytdan yangi murojaat</b>\n\n"
    . "<b>Ism:</b> " . $esc($name) . "\n"
    . "<b>Telefon:</b> +" . $esc($phone) . "\n"
    . "<b>Xizmat:</b> " . ($service !== '' ? $esc($service) : 'koʻrsatilmagan') . "\n"
    . ($message !== '' ? "<b>Murojaat:</b>\n" . $esc($message) . "\n" : '')
    . "<b>Sayt tili:</b> " . $lang . "\n"
    . "\n" . date('d.m.Y H:i') . ' · taxaccount.uz';

$ch = curl_init('https://api.telegram.org/bot' . $config['bot_token'] . '/sendMessage');
curl_setopt_array($ch, [
    CURLOPT_POST           => true,
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT        => 10,
    CURLOPT_POSTFIELDS     => [
        'chat_id'                  => $config['chat_id'],
        'text'                     => $text,
        'parse_mode'               => 'HTML',
        'disable_web_page_preview' => 'true',
    ],
]);
$result = curl_exec($ch);
$status = (int) curl_getinfo($ch, CURLINFO_HTTP_CODE);
curl_close($ch);

if ($result === false || $status !== 200) {
    respond(502, ['ok' => false, 'error' => 'delivery_failed']);
}

respond(200, ['ok' => true]);
