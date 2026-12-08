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

        // A fixed demo customer so the storefront checkout can be exercised end to end.
        $customers->push(User::factory()->customer()->create([
            'name' => 'Demo Customer',
            'email' => 'customer@forma.shop',
        ]));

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
        $smartphones = Category::factory()->create([
            'name' => 'Smartphones',
            'slug' => 'smartphones',
            'parent_id' => $electronics->id,
        ]);

        $computers = Category::factory()->create([
            'name' => 'Ordinateurs',
            'slug' => 'ordinateurs',
            'parent_id' => $electronics->id,
        ]);

        $men = Category::factory()->create([
            'name' => 'Hommes',
            'slug' => 'hommes',
            'parent_id' => $clothing->id,
        ]);

        $women = Category::factory()->create([
            'name' => 'Femmes',
            'slug' => 'femmes',
            'parent_id' => $clothing->id,
        ]);

        // A small editorial catalogue so the storefront has real content to show.
        $products = [
            [
                'name' => 'Aero Wireless Headphones',
                'slug' => 'aero-wireless-headphones',
                'description' => 'Over-ear wireless headphones with adaptive noise cancelling, memory-foam cushions and 40 hours of battery life. Built for long days and longer playlists.',
                'image' => 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
                'price' => 189.00,
                'compare_at_price' => 229.00,
                'stock' => 24,
                'sku' => 'AUD-1001',
                'category_id' => $electronics->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Arc Mechanical Keyboard',
                'slug' => 'arc-mechanical-keyboard',
                'description' => 'A compact 75% mechanical keyboard with hot-swappable switches, a machined aluminium frame and warm backlighting that is easy on late-night eyes.',
                'image' => 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=1200&q=80',
                'price' => 129.00,
                'compare_at_price' => null,
                'stock' => 18,
                'sku' => 'COM-1002',
                'category_id' => $computers->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Studio Field Camera',
                'slug' => 'studio-field-camera',
                'description' => 'A travel-ready camera with a bright fixed lens, tactile dials and film-inspired colour profiles. Small enough for a jacket pocket, serious enough for a campaign.',
                'image' => 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=1200&q=80',
                'price' => 349.00,
                'compare_at_price' => 399.00,
                'stock' => 7,
                'sku' => 'CAM-1003',
                'category_id' => $electronics->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Pulse Smartwatch',
                'slug' => 'pulse-smartwatch',
                'description' => 'A quiet smartwatch with a sapphire face, seven-day battery and health tracking that stays out of the way until you ask for it.',
                'image' => 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=80',
                'price' => 159.00,
                'compare_at_price' => null,
                'stock' => 32,
                'sku' => 'MOB-1004',
                'category_id' => $smartphones->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Nomad Fast Charger',
                'slug' => 'nomad-fast-charger',
                'description' => 'A pocketable 65W charger with two USB-C ports and a braided cable. One brick for the laptop, the phone and the camera.',
                'image' => 'https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=1200&q=80',
                'price' => 39.00,
                'compare_at_price' => null,
                'stock' => 64,
                'sku' => 'AUD-1005',
                'category_id' => $electronics->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Everyday Cotton Tee',
                'slug' => 'everyday-cotton-tee',
                'description' => 'A heavyweight organic cotton tee with a relaxed shoulder and a collar that keeps its shape. The one you reach for first.',
                'image' => 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80',
                'price' => 39.00,
                'compare_at_price' => null,
                'stock' => 80,
                'sku' => 'TEE-2001',
                'category_id' => $men->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Court Low Sneakers',
                'slug' => 'court-low-sneakers',
                'description' => 'A low-profile court sneaker in full-grain leather with a cushioned insole and a gum sole. Clean enough for dinner, comfortable enough for the walk there.',
                'image' => 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=1200&q=80',
                'price' => 119.00,
                'compare_at_price' => 145.00,
                'stock' => 26,
                'sku' => 'SNK-2002',
                'category_id' => $men->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Weekender Canvas Tote',
                'slug' => 'weekender-canvas-tote',
                'description' => 'A structured canvas tote with leather handles and an interior pocket. Big enough for a laptop, a market run or an overnight bag.',
                'image' => 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=1200&q=80',
                'price' => 89.00,
                'compare_at_price' => null,
                'stock' => 41,
                'sku' => 'BAG-2003',
                'category_id' => $women->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Noire Sunglasses',
                'slug' => 'noire-sunglasses',
                'description' => 'Hand-finished acetate frames with polarised lenses and a slightly oversized silhouette. Comes with a felt sleeve.',
                'image' => 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=1200&q=80',
                'price' => 69.00,
                'compare_at_price' => 85.00,
                'stock' => 15,
                'sku' => 'SUN-2004',
                'category_id' => $women->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Atelier Wool Overshirt',
                'slug' => 'atelier-wool-overshirt',
                'description' => 'A brushed wool overshirt that works as a light jacket. Two chest pockets, horn buttons and a straight cut that layers well.',
                'image' => 'https://images.unsplash.com/photo-1489987707025-afc232f7ea0f?auto=format&fit=crop&w=1200&q=80',
                'price' => 149.00,
                'compare_at_price' => null,
                'stock' => 12,
                'sku' => 'OVS-2005',
                'category_id' => $men->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Form Lounge Chair',
                'slug' => 'form-lounge-chair',
                'description' => 'A low lounge chair with an oak frame and a woven seat. Designed to read in, with a gentle recline and a wide armrest.',
                'image' => 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=1200&q=80',
                'price' => 420.00,
                'compare_at_price' => null,
                'stock' => 5,
                'sku' => 'HOM-3001',
                'category_id' => $home->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Terra Ceramic Vase',
                'slug' => 'terra-ceramic-vase',
                'description' => 'A hand-thrown stoneware vase with a matte clay glaze. Each piece varies slightly in tone and texture.',
                'image' => 'https://images.unsplash.com/photo-1610701596007-11502861dcfa?auto=format&fit=crop&w=1200&q=80',
                'price' => 64.00,
                'compare_at_price' => null,
                'stock' => 22,
                'sku' => 'HOM-3002',
                'category_id' => $home->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Sage Ceramic Planter',
                'slug' => 'sage-ceramic-planter',
                'description' => 'A softly glazed planter with a drainage tray. Sized for herbs on a windowsill or a small fern on a desk.',
                'image' => 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=80',
                'price' => 38.00,
                'compare_at_price' => null,
                'stock' => 48,
                'sku' => 'HOM-3003',
                'category_id' => $home->id,
                'vendor_id' => $vendor1->id,
            ],
            [
                'name' => 'Linen Throw Blanket',
                'slug' => 'linen-throw-blanket',
                'description' => 'A stonewashed linen throw with a hand-knotted fringe. Breathable in summer, layer-friendly in winter.',
                'image' => 'https://images.unsplash.com/photo-1600369671236-e74521d4b6ad?auto=format&fit=crop&w=1200&q=80',
                'price' => 79.00,
                'compare_at_price' => 95.00,
                'stock' => 0,
                'sku' => 'HOM-3004',
                'category_id' => $home->id,
                'vendor_id' => $vendor2->id,
            ],
            [
                'name' => 'Mira Table Lamp',
                'slug' => 'mira-table-lamp',
                'description' => 'A compact table lamp with a linen shade and a warm dimmable bulb. The kind of light that makes a corner feel finished.',
                'image' => 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=1200&q=80',
                'price' => 139.00,
                'compare_at_price' => null,
                'stock' => 19,
                'sku' => 'HOM-3005',
                'category_id' => $home->id,
                'vendor_id' => $vendor1->id,
            ],
        ];

        foreach ($products as $product) {
            Product::create([
                ...$product,
                'is_active' => true,
                'attributes' => null,
            ]);
        }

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
