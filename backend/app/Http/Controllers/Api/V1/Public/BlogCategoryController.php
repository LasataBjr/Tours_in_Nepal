<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\BlogCategory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogCategoryController extends Controller
{
    /**
     * Display active blog categories containing published posts.
     *
     * GET /api/v1/blog-categories
     */
    public function index(): JsonResponse
    {
        $categories = BlogCategory::query()
            ->where('is_active', true)

            ->whereHas('posts', function ($query) {
                $query
                    ->where('status', 'published')
                    ->whereNotNull('published_at')
                    ->where('published_at', '<=', now());
            })

            ->withCount([
                'posts' => function ($query) {
                    $query
                        ->where('status', 'published')
                        ->whereNotNull('published_at')
                        ->where('published_at', '<=', now());
                },
            ])

            ->orderBy('sort_order')
            ->orderBy('name')
            ->get();

        $transformedCategories = $categories->map(function ($category) {
            return [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'articles_count' => $category->posts_count,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data' => $transformedCategories,
        ], 200);
    }

    /**
     * Display one active category with published posts.
     *
     * GET /api/v1/blog-categories/{slug}
     */
    public function show(
        Request $request,
        string $slug
    ): JsonResponse {
        $category = BlogCategory::query()
            ->where('slug', $slug)
            ->where('is_active', true)
            ->first();

        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'The requested blog category is unavailable.',
            ], 404);
        }

        $perPage = min(
            max((int) $request->query('per_page', 9), 1),
            30
        );

        $posts = $category->posts()
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())

            ->with([
                'author:id,name',
                'featuredMedia:id,file_name,file_path,disk,mime_type,alt_text',
                'categories:id,name,slug',
            ])

            ->orderByDesc('published_at')
            ->paginate($perPage);

        $transformedArticles = collect($posts->items())
            ->map(function ($post) {
                return [
                    'id' => $post->id,
                    'title' => $post->title,
                    'slug' => $post->slug,
                    'excerpt' => $post->excerpt,
                    'published_at' => $post->published_at
                        ? $post->published_at->toFormattedDateString()
                        : null,
                    'author' =>
                        $post->author?->name ?? 'TNP Travel Expert',
                    'cover_image' =>
                        $post->featuredMedia?->url,
                    'categories' => $post->categories
                        ->map(function ($category) {
                            return [
                                'id' => $category->id,
                                'name' => $category->name,
                                'slug' => $category->slug,
                            ];
                        })
                        ->values(),
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => [
                'category' => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                    'description' => $category->description,
                ],
                'articles' => $transformedArticles,
                'meta' => [
                    'current_page' => $posts->currentPage(),
                    'last_page' => $posts->lastPage(),
                    'per_page' => $posts->perPage(),
                    'total' => $posts->total(),
                ],
            ],
        ], 200);
    }
}