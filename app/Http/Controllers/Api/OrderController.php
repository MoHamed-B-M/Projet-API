<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreOrderRequest;
use App\Http\Resources\OrderResource;
use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class OrderController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $perPage = (int) (request('per_page') ?? 10);
        $perPage = min($perPage, 50);

        $orders = Order::with('items.product')
            ->where('customer_id', auth()->id())
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        return OrderResource::collection($orders);
    }

    public function store(StoreOrderRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $items = $validated['items'];

        return DB::transaction(function () use ($validated, $items) {
            $subtotal = 0;

            foreach ($items as $item) {
                $product = Product::findOrFail($item['product_id']);
                if ($product->stock < $item['quantity']) {
                    return response()->json([
                        'message' => "Stock insuffisant pour {$product->name}. Disponible: {$product->stock}",
                    ], 422);
                }
                $subtotal += $product->price * $item['quantity'];
            }

            $tax = round($subtotal * 0.2, 2);
            $shipping = $subtotal > 100 ? 0 : 5.99;
            $total = $subtotal + $tax + $shipping;

            $order = Order::create([
                'number' => 'ORD-' . strtoupper(uniqid()),
                'customer_id' => auth()->id(),
                'status' => 'pending',
                'subtotal' => $subtotal,
                'tax' => $tax,
                'shipping' => $shipping,
                'total' => $total,
                'shipping_address' => $validated['shipping_address'],
                'billing_address' => $validated['billing_address'] ?? $validated['shipping_address'],
                'notes' => $validated['notes'] ?? null,
            ]);

            foreach ($items as $item) {
                $product = Product::findOrFail($item['product_id']);
                $quantity = $item['quantity'];

                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $product->id,
                    'product_name' => $product->name,
                    'unit_price' => $product->price,
                    'quantity' => $quantity,
                    'total' => $product->price * $quantity,
                    'product_snapshot' => [
                        'name' => $product->name,
                        'slug' => $product->slug,
                        'price' => $product->price,
                        'sku' => $product->sku,
                    ],
                ]);

                $product->decrement('stock', $quantity);
            }

            return (new OrderResource($order->load('items.product')))
                ->response()
                ->setStatusCode(201);
        });
    }

    public function show(Order $order): OrderResource
    {
        Gate::authorize('view', $order);

        return new OrderResource($order->load(['items.product', 'customer']));
    }
}