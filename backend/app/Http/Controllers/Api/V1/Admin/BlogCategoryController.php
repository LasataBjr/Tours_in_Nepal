<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BlogCategoryController extends Controller
{
    /**
     * Display all blog categories.
     * GET /api/v1/admin/blog-categories
     */
    public function index(Request $request): JsonResponse
    {
        $query = BlogCategory::query();

        // Fuzzy Keyword Search
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // Active / Inactive Filter
        if ($request->has('is_active')) {
            $query->where('is_active', filter_var($request->query('is_active'), FILTER_VALIDATE_BOOLEAN));
        }

        $categories = $query->orderBy('sort_order', 'asc')
            ->orderBy('name', 'asc')
            ->withCount('posts')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $categories,
        ], 200);
    }

    /**
     * Create a new blog category with pre-validated normalization.
     * POST /api/v1/admin/blog-categories
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->all();

        // RECONCILED FIX 1: Normalize slug formats BEFORE running validator uniqueness checks
        $slugSource = $data['slug'] ?? $data['name'] ?? '';
        $data['slug'] = Str::slug($slugSource);

        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:blog_categories,slug',
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Blog category validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $category = BlogCategory::create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Blog category created successfully.',
            'data' => $category,
        ], 201);
    }

    /**
     * Display a single blog category.
     * GET /api/v1/admin/blog-categories/{id}
     */
    public function show(int $id): JsonResponse
    {
        $category = BlogCategory::with([
            'posts' => function ($query) {
                // Selecting specific fields from the relationship
                $query->orderByDesc('blog_posts.published_at');
            },
        ])
        ->withCount('posts')
        ->find($id);

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Blog category not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $category,
        ], 200);
    }

    /**
     * Update an existing blog category.
     * PUT/PATCH /api/v1/admin/blog-categories/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $category = BlogCategory::find($id);

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Blog category not found.',
            ], 404);
        }

        $data = $request->all();
        
        // Normalize slug formats BEFORE running validator uniqueness checks on update
        $slugSource = $data['slug'] ?? $data['name'] ?? $category->name;
        $data['slug'] = Str::slug($slugSource);

        $validator = Validator::make($data, [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:blog_categories,slug,' . $category->id,
            'description' => 'nullable|string',
            'is_active' => 'sometimes|boolean',
            'sort_order' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Blog category update validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $category->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Blog category updated successfully.',
            'data' => $category->fresh(),
        ], 200);
    }

    /**
     * Delete a blog category.
     * DELETE /api/v1/admin/blog-categories/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $category = BlogCategory::find($id);

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Blog category not found.',
            ], 404);
        }

        // Detach pivot mappings cleanly
        $category->posts()->detach();
        $category->delete();

        return response()->json([
            'success' => true,
            'message' => 'Blog category deleted successfully.',
        ], 200);
    }
}
