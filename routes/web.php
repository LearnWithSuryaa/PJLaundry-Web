<?php

use App\Http\Controllers\LaundryController;
use Illuminate\Support\Facades\Route;

Route::get('/', [LaundryController::class, 'index'])->name('home');

Route::get('/assets/pj-laundry-logo', function () {
    return response()->file(storage_path('app/public/logo copy.png'));
})->name('assets.pj-laundry-logo');
