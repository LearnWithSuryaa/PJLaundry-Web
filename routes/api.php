<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\OrderController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    // Autentikasi (publik)
    Route::post('auth/login', [AuthController::class, 'login'])
        ->middleware('throttle:5,1')
        ->name('api.auth.login');
    Route::post('auth/register', [AuthController::class, 'register'])
        ->middleware('throttle:5,1')
        ->name('api.auth.register');

    // Endpoint yang memerlukan JWT
    Route::middleware('auth:api')->group(function () {
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('api.auth.logout');
        Route::post('auth/refresh', [AuthController::class, 'refresh'])->name('api.auth.refresh');
        Route::get('auth/me', [AuthController::class, 'me'])->name('api.auth.me');

        Route::apiResource('orders', OrderController::class)->only(['index', 'store', 'show', 'update']);
    });
});
