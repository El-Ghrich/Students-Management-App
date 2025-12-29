<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\StudentController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    
    // 1. Logout
    Route::post('/logout', [AuthController::class, 'logout']);

    // 2. Get the currently logged-in Admin info
    Route::get('/user', function (Request $request) {
        return $request->user();
    });

    // 3. Student Management (CRUD)
    // We will uncomment this once we create the StudentController
    Route::apiResource('students', StudentController::class);
});