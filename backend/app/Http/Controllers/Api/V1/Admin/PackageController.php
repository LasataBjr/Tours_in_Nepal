<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PackageController extends Controller
{
    /**
     * Display a comprehensive paginated listing of all tour packages for the admin grid.
     * Accessible via: GET /api/v1/admin/packages
     */
    public function index(Request $request): JsonResponse
    {
        // 1. Initialize query, eager loading relations to support data cards and accessors
        $query = Package::query()
            ->with([
                'category:id,name,slug',
                'destinations:id,name,slug',
                'pricings' // REQUIRED: Prevents performance drops during starting_price evaluation loops
            ]);

        // ---------------------------------------------------------
        // Search Filter (Fuzzy Keyword Matching)
        // ---------------------------------------------------------
        if ($request->filled('search')) {
            $search = $request->query('search');

            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // ---------------------------------------------------------
        // Lifecycle Status Filter (draft, active, archived)
        // ---------------------------------------------------------
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // ---------------------------------------------------------
        // Category Taxonomy Filter
        // ---------------------------------------------------------
        if ($request->filled('category_id')) {
            $query->where('category_id', $request->query('category_id'));
        }

        // ---------------------------------------------------------
        // Whitelisted Admin Sorting Columns
        // ---------------------------------------------------------
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedSortColumns = [
            'created_at',
            'title',
            'duration_days',
            'status',
        ];

        if (!in_array($sortBy, $allowedSortColumns)) {
            $sortBy = 'created_at';
        }

        if (!in_array($sortOrder, ['asc', 'desc'])) {
            $sortOrder = 'desc';
        }

        $query->orderBy($sortBy, $sortOrder);

        // ---------------------------------------------------------
        // Safe Administrative Pagination Constraints
        // ---------------------------------------------------------
        $perPage = min((int) $request->query('per_page', 10), 50);
        $packages = $query->paginate($perPage);

        // ---------------------------------------------------------
        // Response Transformation (Flattening JSON Data for React Grid Tables)
        // ---------------------------------------------------------
        $transformedItems = collect($packages->items())->map(function ($package) {
            return [
                'id' => $package->id,
                'title' => $package->title,
                'slug' => $package->slug,
                'short_description' => $package->short_description,
                'duration_days' => $package->duration_days,
                'duration_nights' => $package->duration_nights,
                'difficulty' => $package->difficulty,
                'group_type' => $package->group_type,
                'featured' => $package->featured,
                'status' => $package->status,
                'category' => $package->category,
                
                'destinations' => $package->destinations->map(function ($destination) {
                    return [
                        'id' => $destination->id,
                        'name' => $destination->name,
                        'slug' => $destination->slug,
                    ];
                }),
                
                'starting_price' => $package->starting_price, // Appended cleanly with no extra database queries
                'created_at' => $package->created_at,
                'updated_at' => $package->updated_at,
            ];
        });

        // ---------------------------------------------------------
        // REST API Delivery Output
        // ---------------------------------------------------------
        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $packages->currentPage(),
                'last_page' => $packages->lastPage(),
                'per_page' => $packages->perPage(),
                'total' => $packages->total(),
            ],
        ], 200);
    }

        /**
     * Display the complete administrative details and deep relational tree of a single package.
     * Accessible via: GET /api/v1/admin/packages/{id}
     */
    public function show(int $id): JsonResponse
    {
        // 1. Fetch the complete structural blueprint tree carrying all inventory dependencies
        $package = Package::with([
            'category:id,name,slug,description',
            'destinations:id,name,slug,country',
            'itineraries' => function ($query) {
                $query->orderBy('day_number', 'asc');
            },
            'pricings',
            'departures' => function ($query) {
                $query->orderBy('start_date', 'asc');
            },
            'offers:id,name,code,discount_type,discount_value,start_date,end_date,status',
            'customFieldValues.definition',
            'mediaAttachments.media',
        ])->find($id);

        // 2. Fallback protection gate matching database misses
        if (!$package) {
            return response()->json([
                'success' => false,
                'message' => 'Tour package not found.',
            ], 404);
        }

        // 3. Media Collections Transformation Matrix
        $groupedMedia = $package->mediaAttachments
            ->groupBy('collection')
            ->map(function ($attachments) {
                return $attachments
                    ->sortBy('sort_order')
                    ->map(function ($attachment) {
                        return [
                            'id' => $attachment->media->id,
                            'url' => $attachment->media->url,
                            'alt_text' => $attachment->media->alt_text,
                            'caption' => $attachment->media->caption,
                        ];
                    })
                    ->values();
            });

        // 4. Advanced Custom Fields (ACF) Entity-Value Compiler
        $customFields = $package->customFieldValues
            ->mapWithKeys(function ($fieldValue) {
                $value = $fieldValue->value;

                if ($fieldValue->definition->field_type === 'number') {
                    $value = (float) $value;
                }

                if ($fieldValue->definition->field_type === 'boolean') {
                    $value = filter_var($value, FILTER_VALIDATE_BOOLEAN);
                }

                return [
                    $fieldValue->definition->key => $value
                ];
            });

        // 5. Unified REST API Data Packet Delivery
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
                'featured' => $package->featured,
                'status' => $package->status,
                
                'category' => $package->category,
                'destinations' => $package->destinations,
                'starting_price' => $package->starting_price,
                'itineraries' => $package->itineraries,
                'pricings' => $package->pricings,
                'departures' => $package->departures,
                'offers' => $package->offers,
                'custom_fields' => $customFields,
                
                'media' => [
                    'cover' => $groupedMedia->get('cover')?->first(),
                    'gallery' => $groupedMedia->get('gallery') ?? collect([]), // Safe execution fallback
                ],
                
                'created_at' => $package->created_at,
                'updated_at' => $package->updated_at,
            ],
        ], 200);
    }
}
