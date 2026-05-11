<?php

use App\Http\Controllers\Api\v1\AuthController;
use App\Http\Controllers\Api\v1\FormController;
use App\Http\Controllers\Api\v1\QuestionController;
use App\Http\Controllers\Api\v1\ResponseController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
   Route::post('/auth/login', [AuthController::class, 'login']);
   Route::middleware('auth:sanctum')->group(function () {
      Route::post('/auth/logout', [AuthController::class, 'logout']);

      Route::post('/forms', [FormController::class, 'store']);
      Route::get('/forms', [FormController::class, 'index']);
      Route::get('/forms/{slug}', [FormController::class, 'show']);

      Route::post('/forms/{slug}/questions', [QuestionController::class, 'store']);
      Route::delete('/forms/{slug}/questions/{id}', [QuestionController::class, 'destroy']);

      Route::post('/forms/{slug}/responses', [ResponseController::class, 'store']);
      Route::get('/forms/{slug}/responses', [ResponseController::class, 'index']);


   });
});
