<?php

use App\Http\Controllers\Api\SolicitudController;
use Illuminate\Support\Facades\Route;

Route::get('/solicitudes', SolicitudController::class);
