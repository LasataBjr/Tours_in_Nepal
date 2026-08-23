<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class CategoryController extends Controller
{
    /**
     * Display a paginated listing of all categories for the admin grid view.
     * Accessible via: GET /api/v1/admin/categories
     */
    public function index(Request $request): JsonResponse
    {
        $query = Category::query();

        // 1. Fuzzy Search Filter matching by name or slug keywords
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // 2. Direct status visibility filter
        if ($request->has('status')) {
            $query->where('status', filter_var($request->query('status'), FILTER_VALIDATE_BOOLEAN));
        }

        // 3. Sorting constraints
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedColumns = ['created_at', 'name', 'status'];
        if (!in_array($sortBy, $allowedColumns)) { $sortBy = 'created_at'; }
        if (!in_array($sortOrder, ['asc', 'desc'])) { $sortOrder = 'desc'; }

        $query->orderBy($sortBy, $sortOrder);

        // 4. Execute pagination limits (Capped at 50 max for security)
        $perPage = min((int) $request->query('per_page', 10), 50);
        $categories = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $categories->items(),
            'meta' => [
                'current_page' => $categories->currentPage(),
                'last_page' => $categories->lastPage(),
                'per_page' => $categories->perPage(),
                'total' => $categories->total(),
            ]
        ], 200);
    }

    /**
     * Display the administrative details of a single category with its child packages.
     * Accessible via: GET /api/v1/admin/categories/{id}
     */
    public function show(int $id): JsonResponse
    {
        $category = Category::with(['packages:id,category_id,title,slug,status'])->find($id);

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Tour category not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'status' => (bool) $category->status,
                'packages' => $category->packages, // List of nested packages for admin audit views
                'created_at' => $category->created_at,
                'updated_at' => $category->updated_at,
            ]
        ], 200);
    }

    /**
     * Create and record a new tour category row entry.
     * Accessible via: POST /api/v1/admin/categories
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug',
            'description' => 'nullable|string',
            'status' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Category creation inputs validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $category = Category::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Tour category created successfully.',
            'data' => $category
        ], 201);
    }

    /**
     * Update an existing tour category record row using Route Model Binding.
     * Accessible via: PUT/PATCH /api/v1/admin/categories/{category}
     */
    public function update(Request $request, Category $category): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:categories,slug,' . $category->id, // Ignores current row ID
            'description' => 'nullable|string',
            'status' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Category configurations update failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $category->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Tour category updated successfully.',
            'data' => $category
        ], 200);
    }

    /**
     * Safely soft-deactivate a category profile instead of executing a destructive row deletion.
     * Accessible via: DELETE /api/v1/admin/categories/{category}
     */
    public function destroy(Category $category): JsonResponse
    {
        // Business Rule Guard: Deactivating avoids breaking active child package relationships
        if (!$category->status) {
            return response()->json([
                'success' => false,
                'message' => 'This category profile is already deactivated.'
            ], 400);
        }

        $category->update(['status' => false]);
        Log::info("Administrative staff soft-deactivated Category ID [{$category->id}] - Name: [{$category->name}].");

        return response()->json([
            'success' => true,
            'message' => 'Category profile deactivated successfully and hidden from storefront views.'
        ], 200);
    }
}
