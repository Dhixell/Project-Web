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

    Route::get('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'view',
    ]);

    Route::delete('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'delete',
    ]);
});

// Admin: seluruh CRUD
Route::middleware(['auth:sanctum', 'role:Admin'])->group(function () {
    Route::apiResource('food-stock', FoodStockController::class);
    Route::apiResource('schedules', CookingScheduleController::class);
    Route::apiResource('tasks', KitchenTaskController::class);

    Route::apiResource('expenses', ExpenseController::class)
        ->only(['index', 'show', 'store', 'destroy']);

    Route::post('/expenses/{expense}/proof', [
        ExpenseProofController::class,
        'upload',
    ]);
});

// Penghuni: hanya melihat data
Route::middleware(['auth:sanctum', 'role:Penghuni'])->group(function () {
    Route::get('/food-stock', [FoodStockController::class, 'index']);
    Route::get('/schedules', [CookingScheduleController::class, 'index']);
    Route::get('/tasks', [KitchenTaskController::class, 'index']);
    Route::get('/expenses', [ExpenseController::class, 'index']);
});
