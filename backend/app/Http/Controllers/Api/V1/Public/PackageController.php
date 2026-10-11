<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

//This controller is  doing three advanced jobs for your React frontend: Filtering, Optimizing (N+1 Prevention), and Transforming (Cleaning up JSON).


class PackageController extends Controller
{
    /**
     * Display a paginated listing of active tour packages.
     * Accessible via: GET /api/v1/packages
     */
    public function index(Request $request): JsonResponse
    {
        // Build an optimized query fetching only 'active' public packages
        $query = Package::query()
            ->where('status', 'active')
            ->with([
                'category:id,name,slug', // Eager-load minimal parent data
                'pricings',              // Required to calculate our 'starting_price' accessor
                'mediaAttachments.media' // Pulls card thumbnail assets
            ]);

        // Optional filtering by Search query (Title or Short Description)
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('short_description', 'like', "%{$search}%");
            });
        }

        // Optional filtering by Difficulty
        if ($request->filled('difficulty')) {
            $query->where('difficulty', $request->query('difficulty'));
        }

        // Simple optional filtering by Category Slug
        if ($request->has('category')) {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->query('category'));
            });
        }

        // Simple optional sorting (Defaulting to newest first)
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        if (!in_array($sortOrder, ['asc', 'desc'])) {
            $sortOrder = 'desc';
        }
        if (in_array($sortBy, ['created_at', 'duration_days'])) {
            $query->orderBy($sortBy, $sortOrder);
        }

        // Paginate results cleanly for our React catalog scrolls
        $perPage = min((int) $request->query('per_page', 9), 30);//30 package per request
        $packages = $query->paginate($perPage);

        // Transform collection to format media attachments nicely for React cards
        $transformedItems = collect($packages->items())->map(function ($package) {
            // Locate the single asset mapped as 'cover' in our pivot system
            $coverAttachment = $package->mediaAttachments
                ->where('collection', 'cover')
                ->first();

            return [
                'id' => $package->id,
                'title' => $package->title,
                'slug' => $package->slug,
                'short_description' => $package->short_description,
                'duration_days' => $package->duration_days,
                'duration_nights' => $package->duration_nights,
                'difficulty' => $package->difficulty,
                'featured' => $package->featured,
                'category' => $package->category,
                'starting_price' => $package->starting_price, // Appended dynamically via your model accessor
                'cover_image' => $coverAttachment ? [
                    'url' => $coverAttachment->media->url,
                    'alt_text' => $coverAttachment->media->alt_text,
                ] : null,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $packages->currentPage(),
                'last_page' => $packages->lastPage(),
                'per_page' => $packages->perPage(),
                'total' => $packages->total(),
            ]
        ], 200);
    }

    /**
     * Display the complete relational details of a single package by its slug.
     * Accessible via: GET /api/v1/packages/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        // Pull the exhaustive relational blueprint tree required for a complete product page
        $package = Package::where('slug', $slug)
            ->where('status', 'active')
            ->with([
                'category',
                'destinations',
                'itineraries',
                'pricings',
                'departures' => function ($q) {
                    $q->where('status', 'scheduled') // Only send open, available departure dates
                      ->where('start_date', '>=', now()->toDateString()); // Hide historical dates
                },
                'customFieldValues.definition', // For our ACF engine attributes
                'mediaAttachments.media'        // For our main layout gallery arrays
            ])
            ->first();

        if (!$package) {
            return response()->json([
                'success' => false,
                'message' => 'Tour package not found.'
            ], 404);
        }

        // Group media attachments cleanly by dynamic collection buckets ('cover', 'gallery')
        $groupedMedia = $package->mediaAttachments->groupBy('collection')
            ->map(function ($attachments) {
                return $attachments->sortBy('sort_order')->map(function ($attachment) {
                    return [
                        'id' => $attachment->media->id,
                        'url' => $attachment->media->url,
                        'alt_text' => $attachment->media->alt_text,
                        'caption' => $attachment->media->caption,
                    ];
                })->values();
            });

        // Map polymorphic custom field values directly to an intuitive flat key-value object
        $flattenedCustomFields = $package->customFieldValues->mapWithKeys(function ($fieldValue) {
            $val = $fieldValue->value;
            if ($fieldValue->definition->field_type === 'number') $val = (float) $val;
            if ($fieldValue->definition->field_type === 'boolean') $val = filter_var($val, FILTER_VALIDATE_BOOLEAN);
            return [$fieldValue->definition->key => $val];
        });

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $package->id,
                'title' => $package->title,
                'slug' => $package->slug,
                'short_description' => $package->short_description,
                'description' => $package->description,
                'duration_days' => $package->duration_days,
                'duration_nights' => $package->duration_nights,
                'difficulty' => $package->difficulty,
                'group_type' => $package->group_type,
                'category' => $package->category,
                'starting_price' => $package->starting_price,
                'destinations' => $package->destinations->map(fn($d) => ['id' => $d->id, 'name' => $d->name, 'slug' => $d->slug]),
                'itineraries' => $package->itineraries,
                'pricings' => $package->pricings,
                'departures' => $package->departures,
                'custom_fields' => $flattenedCustomFields,
                'media' => [
                    'cover' => $groupedMedia->get('cover')?->first() ?? null,
                    'gallery' => $groupedMedia->get('gallery') ?? [],
                ]
            ]
        ], 200);
    }
}
