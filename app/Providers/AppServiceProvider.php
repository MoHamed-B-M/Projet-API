<?php

namespace App\Providers;

use App\Models\Order;
use App\Models\Product;
use App\Policies\OrderPolicy;
use App\Policies\ProductPolicy;
use Illuminate\Foundation\DevCommands;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        Gate::policy(Order::class, OrderPolicy::class);
        Gate::policy(Product::class, ProductPolicy::class);

        $this->registerDevCommands();
    }

    /**
     * Run the React storefront alongside the API in `php artisan dev`.
     */
    protected function registerDevCommands(): void
    {
        if (! $this->app->runningInConsole() || ! class_exists(DevCommands::class)) {
            return;
        }

        // The API is headless; the Laravel welcome-page Vite app is not used.
        DevCommands::except('vite');

        // Serve the API on 8001 so it does not collide with other local Laravel apps.
        DevCommands::artisan('serve --host=127.0.0.1 --port=8001', 'server');

        if (is_dir(base_path('frontend'))) {
            DevCommands::register('npm --prefix frontend run dev', 'frontend');
        }
    }
}