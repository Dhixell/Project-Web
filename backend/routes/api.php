<?php

declare(strict_types=1);

use App\Controllers\CookingScheduleController;
use App\Controllers\ExpenseController;
use App\Controllers\FoodStockController;
use App\Controllers\KitchenTaskController;
use App\Models\CookingSchedule;
use App\Models\Expense;
use App\Models\FoodStock;
use App\Models\KitchenTask;

/**
 * Dispatcher rute REST API DapurKita.
 */
return static function (PDO $db, string $method, string $path): void {
    $foodStockController = new FoodStockController(new FoodStock($db));
    $scheduleController = new CookingScheduleController(new CookingSchedule($db));
    $taskController = new KitchenTaskController(new KitchenTask($db));
    $expenseController = new ExpenseController(new Expense($db));

    // Normalisasi path agar tetap bekerja baik lewat php -S maupun subfolder XAMPP
    $apiPos = strpos($path, '/api/');
    $normalizedPath = $apiPos !== false ? substr($path, $apiPos) : $path;
    $normalizedPath = rtrim($normalizedPath, '/') ?: '/';

    // Health check endpoint
    if ($method === 'GET' && ($normalizedPath === '/api' || $normalizedPath === '/api/health')) {
        http_response_code(200);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => true, 'message' => 'DapurKita API aktif.'], JSON_UNESCAPED_UNICODE);
        return;
    }

    // Food Stock: /api/food-stock dan /api/food-stock/{id}
    if ($normalizedPath === '/api/food-stock') {
        match ($method) {
            'GET' => $foodStockController->index(),
            'POST' => $foodStockController->store(),
            default => methodNotAllowed(),
        };
        return;
    }
    if (preg_match('#^/api/food-stock/(\d+)$#', $normalizedPath, $matches)) {
        $id = (int) $matches[1];
        match ($method) {
            'PUT' => $foodStockController->update($id),
            'DELETE' => $foodStockController->destroy($id),
            default => methodNotAllowed(),
        };
        return;
    }

    // Cooking Schedules: /api/schedules dan /api/schedules/{id}
    if ($normalizedPath === '/api/schedules') {
        match ($method) {
            'GET' => $scheduleController->index(),
            'POST' => $scheduleController->store(),
            default => methodNotAllowed(),
        };
        return;
    }
    if (preg_match('#^/api/schedules/(\d+)$#', $normalizedPath, $matches)) {
        $id = (int) $matches[1];
        match ($method) {
            'PUT' => $scheduleController->update($id),
            'DELETE' => $scheduleController->destroy($id),
            default => methodNotAllowed(),
        };
        return;
    }

    // Kitchen Tasks: /api/tasks dan /api/tasks/{id}
    if ($normalizedPath === '/api/tasks') {
        match ($method) {
            'GET' => $taskController->index(),
            'POST' => $taskController->store(),
            default => methodNotAllowed(),
        };
        return;
    }
    if (preg_match('#^/api/tasks/(\d+)$#', $normalizedPath, $matches)) {
        $id = (int) $matches[1];
        match ($method) {
            'PUT' => $taskController->update($id),
            'DELETE' => $taskController->destroy($id),
            default => methodNotAllowed(),
        };
        return;
    }

    // Expenses (Pooling): /api/expenses dan /api/expenses/{id}
    if ($normalizedPath === '/api/expenses') {
        match ($method) {
            'GET' => $expenseController->index(),
            'POST' => $expenseController->store(),
            default => methodNotAllowed(),
        };
        return;
    }
    if (preg_match('#^/api/expenses/(\d+)$#', $normalizedPath, $matches)) {
        $id = (int) $matches[1];
        match ($method) {
            'DELETE' => $expenseController->destroy($id),
            default => methodNotAllowed(),
        };
        return;
    }

    http_response_code(404);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Endpoint API tidak ditemukan.',
    ], JSON_UNESCAPED_UNICODE);
};

function methodNotAllowed(): void
{
    http_response_code(405);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode([
        'success' => false,
        'message' => 'Metode HTTP tidak diizinkan untuk endpoint ini.',
    ], JSON_UNESCAPED_UNICODE);
}
