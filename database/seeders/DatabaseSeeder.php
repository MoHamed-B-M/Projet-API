<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    public function run(): void
    {
        // Admin
        User::factory()->admin()->create([
            'name' => 'Admin',
            'email' => 'admin@admin.com',
        ]);

        // Vendors
        $vendor1 = User::factory()->vendor()->create([
            'name' => 'Vendor One',
            'email' => 'vendor1@example.com',
        ]);

        $vendor2 = User::factory()->vendor()->create([
            'name' => 'Vendor Two',
            'email' => 'vendor2@example.com',
        ]);

        // Manager
        User::factory()->manager()->create([
            'name' => 'Manager',
            'email' => 'manager@example.com',
        ]);

        // Customers
        $customers = User::factory()->customer()->count(5)->create();

        // Categories
        $electronics = Category::factory()->create([
            'name' => 'Électronique',
            'slug' => 'electronique',
            'description' => 'Appareils électroniques et gadgets',
        ]);

        $clothing = Category::factory()->create([
            'name' => 'Vêtements',
            'slug' => 'vetements',
            'description' => 'Mode et accessoires',
        ]);

        $home = Category::factory()->create([
            'name' => 'Maison & Jardin',
            'slug' => 'maison-jardin',
            'description' => 'Articles pour la maison',
        ]);

        // Subcategories
        Category::factory()->create([
            'name' => 'Smartphones',
            'slug' => 'smartphones',
            'parent_id' => $electronics->id,
        ]);

        Category::factory()->create([
            'name' => 'Ordinateurs',
            'slug' => 'ordinateurs',
            'parent_id' => $electronics->id,
        ]);

        Category::factory()->create([
            'name' => 'Hommes',
            'slug' => 'hommes',
            'parent_id' => $clothing->id,
        ]);

        Category::factory()->create([
            'name' => 'Femmes',
            'slug' => 'femmes',
            'parent_id' => $clothing->id,
        ]);

        // Products
        Product::factory()->count(20)->create([
            'vendor_id' => fn () => User::where('role', 'vendor')->inRandomOrder()->first()->id,
        ]);

        // Orders with items
        $customers->each(function ($customer) {
            Order::factory()->count(fake()->numberBetween(1, 3))->create([
                'customer_id' => $customer->id,
            ])->each(function ($order) {
                $order->items()->saveMany(
                    OrderItem::factory()->count(fake()->numberBetween(1, 4))->make([
                        'order_id' => $order->id,
                    ])
                );
            });
        });
    }
}