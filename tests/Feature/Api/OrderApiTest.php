<?php

namespace Tests\Feature\Api;

use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_customer_can_list_own_orders(): void
    {
        $customer = User::where('role', 'customer')->first();

        $response = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/orders');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'number', 'status', 'total', 'items'],
                ],
                'links', 'meta',
            ]);
    }

    public function test_customer_can_create_order(): void
    {
        $customer = User::where('role', 'customer')->first();
        $product = Product::first();

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 2],
                ],
                'shipping_address' => [
                    'name' => 'John Doe',
                    'street' => '123 Main St',
                    'city' => 'Paris',
                    'postal_code' => '75001',
                    'country' => 'FR',
                ],
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure([
                'data' => ['id', 'number', 'status', 'total', 'items', 'shipping_address', 'billing_address'],
            ]);
        $this->assertDatabaseHas('orders', ['customer_id' => $customer->id]);
    }

    public function test_order_rejects_insufficient_stock(): void
    {
        $customer = User::where('role', 'customer')->first();
        $product = Product::first();
        $product->update(['stock' => 1]);

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 5],
                ],
                'shipping_address' => [
                    'name' => 'John Doe',
                    'street' => '123 Main St',
                    'city' => 'Paris',
                    'postal_code' => '75001',
                    'country' => 'FR',
                ],
            ]);

        $response->assertStatus(422)
            ->assertJson(fn ($json) => $json->where('message', fn ($msg) => str_starts_with($msg, 'Stock insuffisant pour'))->etc());
    }

    public function test_customer_can_view_own_order(): void
    {
        $customer = User::where('role', 'customer')->first();
        $order = Order::where('customer_id', $customer->id)->first();

        $response = $this->actingAs($customer, 'sanctum')
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['id', 'number', 'status', 'total', 'items', 'customer'],
            ]);
    }

    public function test_customer_cannot_view_other_order(): void
    {
        $customer1 = User::where('role', 'customer')->first();
        $customer2 = User::where('role', 'customer')->skip(1)->first();
        $order = Order::where('customer_id', $customer2->id)->first();

        $response = $this->actingAs($customer1, 'sanctum')
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(403);
    }

    public function test_admin_can_view_any_order(): void
    {
        $admin = User::where('role', 'admin')->first();
        $order = Order::first();

        $response = $this->actingAs($admin, 'sanctum')
            ->getJson('/api/orders/' . $order->id);

        $response->assertStatus(200);
    }

    public function test_order_calculates_totals_correctly(): void
    {
        $customer = User::where('role', 'customer')->first();
        $product = Product::first();

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/orders', [
                'items' => [
                    ['product_id' => $product->id, 'quantity' => 2],
                ],
                'shipping_address' => [
                    'name' => 'John',
                    'street' => '1 Rue Test',
                    'city' => 'Lyon',
                    'postal_code' => '69000',
                    'country' => 'FR',
                ],
            ]);

        $response->assertStatus(201);
        $data = $response->json('data');
        $expectedTotal = round($product->price * 2 + ($product->price * 2 * 0.2) + ($product->price * 2 > 100 ? 0 : 5.99), 2);
        $this->assertEquals($expectedTotal, $data['total']);
    }
}