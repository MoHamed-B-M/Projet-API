<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CategoryController;
use App\Http\Controllers\Api\OrderController;
use App\Http\Controllers\Api\ProductController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::name('api.')->group(function () {
    Route::post('/register', [AuthController::class, 'register'])->name('register');
    Route::post('/login', [AuthController::class, 'login'])->name('login');

    // Public read-only endpoints
    Route::apiResource('categories', CategoryController::class)->only(['index', 'show']);
    Route::apiResource('products', ProductController::class)->only(['index', 'show']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/logout', [AuthController::class, 'logout'])->name('logout');

        // Orders (customer only)
        Route::apiResource('orders', OrderController::class)->only(['index', 'store', 'show']);

        // Vendor routes (create/update/delete products)
        Route::middleware('role:vendor,admin')->group(function () {
            Route::apiResource('products', ProductController::class)->except(['index', 'show']);
        });

        // Admin routes (create/update/delete categories)
        Route::middleware('role:admin')->group(function () {
            Route::apiResource('categories', CategoryController::class)->except(['index', 'show']);
        });
    });
});