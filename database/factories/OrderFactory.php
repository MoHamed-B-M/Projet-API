<?php

namespace Database\Factories;

use App\Models\Order;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

class OrderFactory extends Factory
{
    protected $model = Order::class;

    public function definition(): array
    {
        $subtotal = fake()->randomFloat(2, 20, 500);
        $tax = round($subtotal * 0.2, 2);
        $shipping = $subtotal > 100 ? 0 : 5.99;
        $discount = fake()->boolean(20) ? fake()->randomFloat(2, 5, 50) : 0;
        $total = $subtotal + $tax + $shipping - $discount;

        return [
            'number' => 'ORD-' . strtoupper(fake()->unique()->bothify('??####')),
            'customer_id' => User::where('role', 'customer')->inRandomOrder()->first()?->id ?? User::factory()->customer(),
            'status' => fake()->randomElement(['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']),
            'subtotal' => $subtotal,
            'tax' => $tax,
            'shipping' => $shipping,
            'discount' => $discount,
            'total' => $total,
            'shipping_address' => [
                'name' => fake()->name(),
                'street' => fake()->streetAddress(),
                'city' => fake()->city(),
                'postal_code' => fake()->postcode(),
                'country' => fake()->countryCode(),
            ],
            'billing_address' => [
                'name' => fake()->name(),
                'street' => fake()->streetAddress(),
                'city' => fake()->city(),
                'postal_code' => fake()->postcode(),
                'country' => fake()->countryCode(),
            ],
            'notes' => fake()->optional()->sentence(),
            'confirmed_at' => fake()->optional(0.7)->dateTimeThisMonth(),
            'shipped_at' => fake()->optional(0.4)->dateTimeThisMonth(),
            'delivered_at' => fake()->optional(0.2)->dateTimeThisMonth(),
        ];
    }
}