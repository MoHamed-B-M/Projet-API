<?php

namespace Database\Factories;

use App\Models\Product;
use App\Models\User;
use App\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

class ProductFactory extends Factory
{
    protected $model = Product::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);

        return [
            'name' => ucfirst($name),
            'slug' => Str::slug($name) . '-' . fake()->unique()->numberBetween(1, 1000),
            'description' => fake()->optional()->paragraphs(2, true),
            'image' => null,
            'price' => fake()->randomFloat(2, 10, 500),
            'compare_at_price' => fake()->optional(0.3)->randomFloat(2, 50, 600),
            'stock' => fake()->numberBetween(0, 100),
            'sku' => 'SKU-' . strtoupper(fake()->unique()->bothify('???-####')),
            'is_active' => true,
            'category_id' => Category::inRandomOrder()->first()?->id ?? Category::factory(),
            'vendor_id' => User::where('role', 'vendor')->inRandomOrder()->first()?->id ?? User::factory()->vendor(),
            'attributes' => null,
        ];
    }
}