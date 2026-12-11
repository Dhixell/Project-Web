<?php

declare(strict_types=1);

use App\Database\Database;

// Header CORS agar frontend (Live Server / Apache / localhost) dapat mengakses API
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$autoloadPath = __DIR__ . '/../vendor/autoload.php';
if (!file_exists($autoloadPath)) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Autoload Composer belum dibuat. Jalankan "composer dump-autoload" di folder backend.',
    ], JSON_UNESCAPED_UNICODE);
    exit;
}

require_once $autoloadPath;

try {
    $config = require __DIR__ . '/../config/database.php';
    $database = new Database($config);
    $pdo = $database->getConnection();

    $method = strtoupper($_SERVER['REQUEST_METHOD'] ?? 'GET');
    $uriPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

    $dispatch = require __DIR__ . '/../routes/api.php';
    $dispatch($pdo, $method, $uriPath);
} catch (Throwable $e) {
    http_response_code(500);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Terjadi kesalahan pada server: ' . $e->getMessage(),
    ], JSON_UNESCAPED_UNICODE);
}
