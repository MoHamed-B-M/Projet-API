<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreProductRequest;
use App\Http\Requests\UpdateProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

class ProductController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $perPage = (int) (request('per_page') ?? 10);
        $perPage = min($perPage, 50);

        $products = Product::active()
            ->with('category', 'vendor')
            ->when(request('category'), fn (Builder $query, string $slug) => $query->whereRelation('category', 'slug', $slug))
            ->when(request('search'), fn (Builder $query, string $search) => $query->where('name', 'like', "%{$search}%"))
            ->latest()
            ->paginate($perPage)
            ->withQueryString();

        return ProductResource::collection($products);
    }

    public function store(StoreProductRequest $request): JsonResponse
    {
        $product = $request->user()->products()->create($request->validated());

        return (new ProductResource($product->load('category', 'vendor')))
            ->response()
            ->setStatusCode(201);
    }

    public function show(Product $product): ProductResource
    {
        Gate::authorize('view', $product);

        return new ProductResource($product->load('category', 'vendor'));
    }

    public function update(UpdateProductRequest $request, Product $product): ProductResource
    {
        $product->update($request->validated());

        return new ProductResource($product->load('category', 'vendor'));
    }

    public function destroy(Product $product): JsonResponse
    {
        Gate::authorize('delete', $product);

        // Prevent deletion if product has order items
        if ($product->orderItems()->exists()) {
            return response()->json(['message' => 'Cannot delete product with existing orders'], 422);
        }

        $product->delete();

        return response()->json(null, 204);
    }
}