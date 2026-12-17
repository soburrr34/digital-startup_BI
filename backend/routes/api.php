<?php

use App\Http\Controllers\Api\MovieController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\CreatorController;
use Illuminate\Support\Facades\Route;

// Public read-only endpoints used by the DulsFilm React frontend.
Route::get('/movies', [MovieController::class, 'index']);
Route::get('/movies/{movie}', [MovieController::class, 'show']);
Route::get('/movies/{movie}/reviews', [MovieController::class, 'reviews']);
Route::post('/movies/{movie}/reviews', [MovieController::class, 'storeReview']);
Route::delete('/reviews/{review}', [MovieController::class, 'destroyReview']);
Route::get('/genres', [MovieController::class, 'genres']);

// Admin Management (Laravel Sanctum + Admin Role)
Route::middleware(['auth:sanctum', 'admin'])->prefix('admin')->group(function () {
    Route::post('/movies', [MovieController::class, 'store']);
    Route::put('/movies/{movie}', [MovieController::class, 'update']);
    Route::patch('/movies/{movie}', [MovieController::class, 'update']);
    Route::delete('/movies/{movie}', [MovieController::class, 'destroy']);
    Route::get('/downloads', [MovieController::class, 'adminDownloads']);
    
    // Persetujuan film kreator
    Route::get('/submissions', [MovieController::class, 'adminSubmissions']);
    Route::post('/submissions/{movie}/approve', [MovieController::class, 'approveSubmission']);
    Route::post('/submissions/{movie}/reject', [MovieController::class, 'rejectSubmission']);
});

Route::post('/auth/login', [AuthController::class, 'login']);
Route::post('/auth/register', [AuthController::class, 'register']);
Route::post('/downloads', [MovieController::class, 'recordDownload']);
Route::post('/upload/video', [MovieController::class, 'uploadVideo']);
Route::get('/videos/{path}', [MovieController::class, 'streamVideo'])->where('path', '.*');

// Authenticated User & Creator Endpoints
Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);

    // Creator Studio Endpoints
    Route::get('/creator/movies', [CreatorController::class, 'movies']);
    Route::post('/creator/movies', [CreatorController::class, 'store']);
    Route::put('/creator/movies/{movie}', [CreatorController::class, 'update']);
    Route::delete('/creator/movies/{movie}', [CreatorController::class, 'destroy']);
    Route::post('/creator/movies/{movie}/pay', [CreatorController::class, 'pay']);
    Route::post('/creator/profile', [CreatorController::class, 'profile']);
});
