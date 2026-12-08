<?php

namespace Tests\Feature\Api;

use App\Models\Category;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CategoryApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed();
    }

    public function test_can_list_categories(): void
    {
        $response = $this->getJson('/api/categories');

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => [
                    '*' => ['id', 'name', 'slug', 'description', 'products_count'],
                ],
            ]);
    }

    public function test_can_show_category(): void
    {
        $category = Category::first();
        $response = $this->getJson('/api/categories/' . $category->id);

        $response->assertStatus(200)
            ->assertJsonStructure([
                'data' => ['id', 'name', 'slug', 'description', 'parent_id', 'is_active',
                    'children_count', 'products_count',
                ],
            ]);
    }

    public function test_admin_can_create_category(): void
    {
        $admin = User::where('role', 'admin')->first();

        $response = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/categories', [
                'name' => 'Nouvelle Catégorie',
                'slug' => 'nouvelle-categorie',
                'description' => 'Description',
            ]);

        $response->assertStatus(201)
            ->assertJsonStructure(['data' => ['id', 'name', 'slug']]);
        $this->assertDatabaseHas('categories', ['slug' => 'nouvelle-categorie']);
    }

    public function test_vendor_cannot_create_category(): void
    {
        $vendor = User::where('role', 'vendor')->first();

        $response = $this->actingAs($vendor, 'sanctum')
            ->postJson('/api/categories', [
                'name' => 'Catégorie Interdite',
                'slug' => 'categorie-interdite',
            ]);

        $response->assertStatus(403);
    }

    public function test_customer_cannot_create_category(): void
    {
        $customer = User::where('role', 'customer')->first();

        $response = $this->actingAs($customer, 'sanctum')
            ->postJson('/api/categories', [
                'name' => 'Catégorie',
                'slug' => 'categorie',
            ]);

        $response->assertStatus(403);
    }

    public function test_admin_can_update_category(): void
    {
        $admin = User::where('role', 'admin')->first();
        $category = Category::first();

        $response = $this->actingAs($admin, 'sanctum')
            ->putJson('/api/categories/' . $category->id, [
                'name' => 'Catégorie Modifiée',
            ]);

        $response->assertStatus(200);
        $this->assertDatabaseHas('categories', ['name' => 'Catégorie Modifiée']);
    }

    public function test_admin_can_delete_category(): void
    {
        $admin = User::where('role', 'admin')->first();
        $category = Category::first();

        $response = $this->actingAs($admin, 'sanctum')
            ->deleteJson('/api/categories/' . $category->id);

        $response->assertStatus(204);
        $this->assertDatabaseMissing('categories', ['id' => $category->id]);
    }

    public function test_unique_slug_enforced(): void
    {
        $admin = User::where('role', 'admin')->first();
        $existing = Category::first();

        $response = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/categories', [
                'name' => 'Catégorie',
                'slug' => $existing->slug,
            ]);

        $response->assertStatus(422)
            ->assertJsonValidationErrors(['slug']);
    }
}