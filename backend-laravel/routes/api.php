<?php

use App\Http\Controllers\Api\CookingScheduleController;
use App\Http\Controllers\Api\ExpenseController;
use App\Http\Controllers\Api\FoodStockController;
use App\Http\Controllers\Api\KitchenTaskController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'success' => true,
        'message' => 'DapurKita Laravel API aktif.',
    ]);
});

Route::apiResource('food-stock', FoodStockController::class);
Route::apiResource('schedules', CookingScheduleController::class);
Route::apiResource('tasks', KitchenTaskController::class);
Route::apiResource('expenses', ExpenseController::class)->only(['index', 'show', 'store', 'destroy']);
