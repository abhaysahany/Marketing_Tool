<?php

use App\Http\Controllers\Api\ShortUrlController;
use App\Http\Controllers\Api\SsoController;
use App\Http\Controllers\ShareController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::get('/sso-test-redirect', [SsoController::class, 'testRedirect']);
Route::get('/share/template/{savedContent}', [ShareController::class, 'showTemplate']);
Route::get('/share/video/{content}', [ShareController::class, 'showVideo']);
Route::get('/s/{code}', [ShortUrlController::class, 'redirect']);
