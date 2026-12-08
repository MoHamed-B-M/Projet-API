<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_can_list_products(): void
    {
        $response = $this->getJson('/api/products');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'price', 'category', 'vendor'],
                ],
                'links', 'meta',
            ]);
    }

    public function test_can_filter_products_by_category(): void
    {
        $electronics = Category::where('slug', 'electronique')->first();
        $response = $this->getJson('/api/products?category=' . $electronics->slug);

        $response->assertStatus(200);
        foreach ($response->json('data') as $product) {
            $this->assertEquals($electronics->id, $product['category']['id']);
        }
    }

    public function test_can_search_products(): void
    {
        $response = $this->getJson('/api/products?search=Earum');

        $response->assertStatus(200);
        foreach ($response->json('data') as $product) {
            $this->assertStringContainsStringIgnoringCase('earum', $product['name']);
        }
    }

    public function test_can_show_product(): void
    {
        $product = Product::first();
        $response = $this->getJson('/api/products/' . $product->id);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['id', 'name', 'slug', 'description', 'price', 'stock', 'category', 'vendor'],
            ]);
    }

    public function test_vendor_can_create_product(): void
    {
        $vendor = User::where('role', 'vendor')->first();
        $category = Category::first();

        $response = $this->actingAs($vendor, 'sanctum')
            ->postJson('/api/products', [
                'name' => 'Nouveau Produit',
                'slug' => 'nouveau-produit',
                'description' => 'Description du produit',
                'price' => 99.99,
                'stock' => 10,
                'category_id' => $category->id,
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['data' => ['id', 'name', 'slug', 'price', 'vendor']]);
        $this->assertDatabaseHas('products', ['slug' => 'nouveau-produit']);
    }

    public function test_customer_cannot_create_product(): void
    {
        $customer = User::where('role', 'customer')->first();
        $category = Category::first();

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/products', [
                'name' => 'Produit Interdit',
                'slug' => 'produit-interdit',
                'price' => 10,
                'category_id' => $category->id,
            ]);

        $response->assertStatus(403);
    }

    public function test_vendor_can_update_own_product(): void
    {
        $vendor = User::where('role', 'vendor')->first();
        $product = Product::where('vendor_id', $vendor->id)->first();

        $response = $this->actingAs($vendor, 'sanctum')
            ->putJson('/api/products/' . $product->id, [
                'name' => 'Produit Modifié',
                'price' => 199.99,
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('products', ['name' => 'Produit Modifié']);
    }

    public function test_vendor_cannot_update_other_vendor_product(): void
    {
        $vendor1 = User::where('role', 'vendor')->first();
        $vendor2 = User::where('role', 'vendor')->skip(1)->first();
        $product = Product::where('vendor_id', $vendor2->id)->first();

        $response = $this->actingAs($vendor1, 'sanctum')
            ->putJson('/api/products/' . $product->id, ['name' => 'Hack']);

        $response->assertStatus(403);
    }

    public function test_admin_can_update_any_product(): void
    {
        $admin = User::where('role', 'admin')->first();
        $product = Product::first();

        $response = $this->actingAs($admin, 'sanctum')
            ->putJson('/api/products/' . $product->id, ['name' => 'Admin Modifié']);

        $response->assertStatus(200);
    }

    public function test_invalid_price_rejected(): void
    {
        $vendor = User::where('role', 'vendor')->first();
        $category = Category::first();

        $response = $this->actingAs($vendor, 'sanctum')
            ->postJson('/api/products', [
                'name' => 'Prix Invalide',
                'slug' => 'prix-invalide',
                'price' => -10,
                'category_id' => $category->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['price']);
    }

    public function test_unique_slug_enforced(): void
    {
        $vendor = User::where('role', 'vendor')->first();
        $category = Category::first();
        $existing = Product::first();

        $response = $this->actingAs($vendor, 'sanctum')
            ->postJson('/api/products', [
                'name' => 'Produit',
                'slug' => $existing->slug,
                'price' => 10,
                'category_id' => $category->id,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['slug']);
    }

    public function test_vendor_can_delete_own_product(): void
    {
        $vendor = User::where('role', 'vendor')->first();
        $category = Category::first();

        // Create a product without order items for deletion test
        $product = Product::factory()->create([
            'vendor_id' => $vendor->id,
            'category_id' => $category->id,
        ]);

        $response = $this->actingAs($vendor, 'sanctum')
            ->deleteJson('/api/products/' . $product->id);

        $response->assertStatus(204);
        $this->assertDatabaseMissing('products', ['id' => $product->id]);
    }
}