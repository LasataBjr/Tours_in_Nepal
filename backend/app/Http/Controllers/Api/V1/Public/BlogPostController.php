<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class BlogPostController extends Controller
{
    /**
     * Display a paginated listing of published blog posts.
     *
     * GET /api/v1/blog
     */
    public function index(Request $request): JsonResponse
    {
        $query = BlogPost::query()
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->with([
                'author:id,name',
                'featuredMedia:id,file_name,file_path,disk,mime_type,alt_text',
                'categories:id,name,slug',
            ]);

        /*
        |--------------------------------------------------------------------------
        | Search
        |--------------------------------------------------------------------------
        */

        if ($request->filled('search')) {
            $search = $request->query('search');

            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('excerpt', 'like', "%{$search}%");
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Category Filter
        |--------------------------------------------------------------------------
        */

        if ($request->filled('category')) {
            $category = $request->query('category');

            $query->whereHas('categories', function ($q) use ($category) {
                $q->where('slug', $category);
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Pagination
        |--------------------------------------------------------------------------
        */

        $perPage = min(
            max((int) $request->query('per_page', 9), 1),
            50
        );

        $posts = $query
            ->orderByDesc('published_at')
            ->paginate($perPage);

        /*
        |--------------------------------------------------------------------------
        | Transform API Response
        |--------------------------------------------------------------------------
        */

        $transformedItems = collect($posts->items())->map(function ($post) {
            return [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'published_at' => $post->published_at
                    ? $post->published_at->toFormattedDateString()
                    : null,
                'author' => $post->author?->name ?? 'TNP Travel Expert',
                'cover_image' => $post->featuredMedia?->url,
                'categories' => $post->categories->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'slug' => $category->slug,
                    ];
                })->values(),
            ];
        })->values();

        return response()->json([
            'success' => true,

            'data' => $transformedItems,

            'meta' => [
                'current_page' => $posts->currentPage(),
                'last_page' => $posts->lastPage(),
                'per_page' => $posts->perPage(),
                'total' => $posts->total(),
            ],
        ], 200);
    }

    /**
     * Display a single published blog post.
     *
     * GET /api/v1/blog/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        $post = BlogPost::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->whereNotNull('published_at')
            ->where('published_at', '<=', now())
            ->with([
                'author:id,name',
                'featuredMedia',
                'categories:id,name,slug',

                'mediaAttachments' => function ($query) {
                    $query
                        ->orderBy('collection')
                        ->orderBy('sort_order');
                },

                'mediaAttachments.media',

                'customFieldValues.definition',
            ])
            ->first();

        if (!$post) {
            return response()->json([
                'success' => false,
                'message' => 'The requested blog post is unavailable or has been archived.',
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Custom Fields
        |--------------------------------------------------------------------------
        */

        $customFields = $post->customFieldValues
            ->filter(fn ($fieldValue) => $fieldValue->definition)
            ->mapWithKeys(function ($fieldValue) {
                $value = $fieldValue->value;

                switch ($fieldValue->definition->field_type) {
                    case 'number':
                        $value = is_numeric($value)
                            ? (float) $value
                            : null;
                        break;
                    case 'boolean':
                        $value = filter_var(
                            $value,
                            FILTER_VALIDATE_BOOLEAN
                        );
                        break;
                    case 'select':
                    case 'text':
                    case 'textarea':
                    case 'date':
                    default:
                        break;
                }

                return [
                    $fieldValue->definition->key => $value,
                ];
            });

        /*
        |--------------------------------------------------------------------------
        | Media Attachments
        |--------------------------------------------------------------------------
        */

        $groupedMedia = $post->mediaAttachments
            ->filter(fn ($attachment) => $attachment->media)
            ->groupBy('collection')
            ->map(function ($attachments) {
                return $attachments->map(function ($attachment) {
                    return [
                        'id' => $attachment->media->id,
                        'url' => $attachment->media->url,
                        'alt_text' => $attachment->media->alt_text,
                        'caption' => $attachment->media->caption,
                    ];
                })->values();
            });
        /*
        |--------------------------------------------------------------------------
        | Response
        |--------------------------------------------------------------------------
        */

        return response()->json([
            'success' => true,

            'data' => [
                'id' => $post->id,
                'title' => $post->title,
                'slug' => $post->slug,
                'excerpt' => $post->excerpt,
                'content' => $post->content,
                'published_at' => $post->published_at
                    ? $post->published_at->toFormattedDateString()
                    : null,
                'author' => $post->author
                    ? [
                        'id' => $post->author->id,
                        'name' => $post->author->name,
                    ]
                    : null,
                'cover_image' => $post->featuredMedia?->url,
                'meta_title' => $post->meta_title ?: $post->title,
                'meta_description' =>
                    $post->meta_description ?: $post->excerpt,
                'categories' => $post->categories->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'slug' => $category->slug,
                    ];
                })->values(),
                'custom_fields' => $customFields,
                'media' => [
                    'gallery' =>
                        $groupedMedia->get('gallery', collect())->values(),
                    'downloads' =>
                        $groupedMedia->get('downloads', collect())->values(),
                    'default' =>
                        $groupedMedia->get('default', collect())->values(),
                ],
            ],
        ], 200);
    }
}