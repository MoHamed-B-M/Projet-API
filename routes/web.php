<?php

use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    $storefront = config('app.frontend_url');

    if (app()->environment('local') && $storefront) {
        return redirect()->away($storefront);
    }

    return response()->json([
        'name' => config('app.name'),
        'status' => 'ok',
        'docs' => 'See README.md for the API overview.',
    ]);
});
