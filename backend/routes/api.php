<?php

use App\Http\Controllers\Api\ContentController;
use App\Http\Controllers\Api\FormController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Public API for the Natural Wunderz website
|--------------------------------------------------------------------------
| Read endpoints return { data: ... } in the website's own shapes (see
| App\Http\Resources\Transformers). Form endpoints are rate-limited per IP.
*/

Route::prefix('v1')->group(function () {
    Route::get('/site', [ContentController::class, 'site']);
    Route::get('/sitemap', [ContentController::class, 'sitemap']);
    Route::get('/robots', [ContentController::class, 'robots']);
    Route::get('/redirects', [ContentController::class, 'redirects']);
    Route::get('/scripts', [ContentController::class, 'scripts']);
    Route::get('/instagram', [ContentController::class, 'instagram']);

    Route::get('/pages', [ContentController::class, 'pages']);
    Route::get('/pages/{slug}', [ContentController::class, 'page']);

    Route::get('/brands', [ContentController::class, 'brands']);
    Route::get('/brands/{slug}', [ContentController::class, 'brand']);
    Route::get('/categories', [ContentController::class, 'categories']);
    Route::get('/categories/{slug}', [ContentController::class, 'category']);
    Route::get('/products', [ContentController::class, 'products']);
    Route::get('/testimonials', [ContentController::class, 'testimonials']);

    Route::middleware('throttle:forms')->group(function () {
        Route::post('/contact', [FormController::class, 'contact']);
    });
});
