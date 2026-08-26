<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BlogPostController extends Controller
{
    /**
     * Display all blog posts with paginated filters.
     * GET /api/v1/admin/blog-posts
     */
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::query()
            ->with([
                'author:id,name',
                'featuredMedia:id,file_name,file_path,disk,mime_type,alt_text,url',
                'categories:id,name,slug',
            ]);

        // Search Filter
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%")
                  ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        // Status Filter
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // Author Filter
        if ($request->filled('author_id')) {
            $query->where('author_id', $request->query('author_id'));
        }

        // Category Filter
        if ($request->filled('category_id')) {
            $categoryId = $request->query('category_id');
            $query->whereHas('categories', function ($q) use ($categoryId) {
                $q->where('blog_categories.id', $categoryId);
            });
        }

        $posts = $query->orderByDesc('created_at')
            ->paginate(min((int) $request->query('per_page', 15), 100));

        return response()->json([
            'success' => true,
            'data' => $posts->items(),
            'meta' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'per_page' => $posts->perPage(),
                'total' => $posts->total(),
            ]
        ], 200);
    }

    /**
     * Display a single blog post.
     * GET /api/v1/admin/blog-posts/{id}
     */
    public function show(int $id): JsonResponse
    {
        $post = BlogPost::with([
            'author:id,name',
            'featuredMedia',
            'categories:id,name,slug',
            'mediaAttachments.media',
            'customFieldValues.definition',
        ])->find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'Blog post not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $post,
        ], 200);
    }

    /**
     * Create a new blog post.
     * POST /api/v1/admin/blog-posts
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->all();

        // FIX: Pre-normalize the slug text BEFORE handing it to the validator uniqueness check
        $slugSource = $data['slug'] ?? $data['title'] ?? '';
        $data['slug'] = Str::slug($slugSource);

        $validator = Validator::make($data, [
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:blog_posts,slug',
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'status' => 'required|string|in:draft,published,archived',
            'published_at' => 'nullable|date',
            'author_id' => 'nullable|integer|exists:users,id',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'integer|exists:blog_categories,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Blog post validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        if (empty($validated['author_id']) && $request->user()) {
            $validated['author_id'] = $request->user()->id;
        }

        if ($validated['status'] === 'published') {
            $validated['published_at'] ??= now();
        }

        $categoryIds = $validated['category_ids'] ?? [];
        unset($validated['category_ids']);

        $post = DB::transaction(function () use ($validated, $categoryIds) {
            $post = BlogPost::create($validated);
            $post->categories()->sync($categoryIds);
            return $post;
        });

        $post->load(['author:id,name', 'featuredMedia', 'categories:id,name,slug']);

        return response()->json([
            'success' => true,
            'message' => 'Blog post created successfully.',
            'data' => $post,
        ], 201);
    }

    /**
     * Update an existing blog post.
     * PUT/PATCH /api/v1/admin/blog-posts/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $post = BlogPost::find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'Blog post not found.',
            ], 404);
        }

        $data = $request->all();

        // FIX: Pre-normalize the slug text BEFORE handing it to the validator update ignore check
        $slugSource = $data['slug'] ?? $data['title'] ?? $post->title;
        $data['slug'] = Str::slug($slugSource);

        $validator = Validator::make($data, [
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:blog_posts,slug,' . $post->id,
            'excerpt' => 'nullable|string',
            'content' => 'required|string',
            'status' => 'required|string|in:draft,published,archived',
            'published_at' => 'nullable|date',
            'author_id' => 'nullable|integer|exists:users,id',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'category_ids' => 'nullable|array',
            'category_ids.*' => 'integer|exists:blog_categories,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Blog post update validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Set published timestamp if state changes from draft/archived directly to published
        if ($validated['status'] === 'published' && $post->status !== 'published') {
            $validated['published_at'] ??= now();
        }

        $categoryIds = $validated['category_ids'] ?? [];
        unset($validated['category_ids']);

        DB::transaction(function () use ($validated, $post, $categoryIds) {
            $post->update($validated);
            if (isset($categoryIds)) {
                $post->categories()->sync($categoryIds);
            }
        });

        $post->load(['author:id,name', 'featuredMedia', 'categories:id,name,slug']);

        return response()->json([
            'success' => true,
            'message' => 'Blog post updated successfully.',
            'data' => $post,
        ], 200);
    }

    /**
     * Delete / Retire a blog post by shifting status to archived.
     * DELETE /api/v1/admin/blog-posts/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $post = BlogPost::find($id);

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'Blog post not found.',
            ], 404);
        }

        // Industry standard audit trail preservation:
        $post->update(['status' => 'archived']);

        return response()->json([
            'success' => true,
            'message' => 'Blog post archived successfully and removed from public feeds.',
        ], 200);
    }
}
