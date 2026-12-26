<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CookingScheduleController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\ExpenseProofController;
use App\Http\Controllers\Api\FoodStockController;
use App\Http\Controllers\Api\KitchenTaskController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Health Check
Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'DapurKita Laravel API aktif.',
    ]);
});

// Authentication
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);

    Route::get('/me', function (Request $request) {
        return response()->json([
            'user' => $request->user(),
        ]);
    });

    // Admin & Penghuni: melihat data & bukti pembayaran
    Route::get('/food-stock', [FoodStockController::class, 'index']);
    Route::get('/schedules', [CookingScheduleController::class, 'index']);
    Route::get('/tasks', [KitchenTaskController::class, 'index']);
    Route::get('/expenses', [ExpenseController::class, 'index']);
    Route::get('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'view',
    ]);
});

// Admin: kelola CRUD penuh & upload/hapus bukti pembayaran
Route::middleware(['auth:sanctum', 'role:Admin'])->group(function () {
    Route::apiResource('food-stock', FoodStockController::class)
        ->only(['show', 'store', 'update', 'destroy']);
    Route::apiResource('schedules', CookingScheduleController::class)
        ->only(['show', 'store', 'update', 'destroy']);
    Route::apiResource('tasks', KitchenTaskController::class)
        ->only(['show', 'store', 'update', 'destroy']);
    Route::apiResource('expenses', ExpenseController::class)
        ->only(['show', 'store', 'destroy']);

    Route::post('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'upload',
    ]);
    Route::delete('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'delete',
    ]);
});
