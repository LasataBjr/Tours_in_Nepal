<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str; 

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
        // Fetch the complete structural blueprint tree carrying all inventory dependencies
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

        // Fallback protection gate matching database misses
        if (!$package) {
            return response()->json([
                'success' => false,
                'message' => 'Tour package not found.',
            ], 404);
        }

        // Media Collections Transformation Matrix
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

        // Advanced Custom Fields (ACF) Entity-Value Compiler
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

        // Unified REST API Data Packet Delivery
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

    /**
     * Create and record a new tour package product inside your administrative system.
     * Accessible via: POST /api/v1/admin/packages
     */
    public function store(Request $request): JsonResponse
    {
        // Enforce strict type validation rules optimized for stateless REST APIs
        $validator = Validator::make($request->all(), [
            'category_id' => 'required|integer|exists:categories,id',
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:packages,slug',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'duration_days' => 'required|integer|min:1',
            'duration_nights' => 'required|integer|min:0',
            'difficulty' => 'required|string|max:50',
            'group_type' => 'required|string|max:100',
            'featured' => 'required|boolean',                  
            'status' => 'required|string|in:draft,active,archived',            
            'destination_ids' => 'nullable|array',
            'destination_ids.*' => 'integer|exists:destinations,id',

            // Media
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'gallery_media_ids' => 'nullable|array',
            'gallery_media_ids.*' => 'integer|exists:media,id',
        ]);

        // Deliver standardized error arrays back to your React dashboard grids
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Tour configuration inputs validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        // Extract validated data safely
        $validated = $validator->validated();

        // Open a secure transaction boundary to protect your business records from corrupt splits
        return DB::transaction(function () use ($validated) {
            
            // Create the central master tour product row entry
            $package = Package::create([
                'category_id' => $validated['category_id'],
                'title' => $validated['title'],
                'slug' => $validated['slug'],
                'short_description' => $validated['short_description'] ?? null,
                'description' => $validated['description'] ?? null,
                'duration_days' => $validated['duration_days'],
                'duration_nights' => $validated['duration_nights'],
                'difficulty' => $validated['difficulty'],
                'group_type' => $validated['group_type'],
                'featured' => $validated['featured'],
                'status' => $validated['status'],
            ]);

            // Calculate and map your many-to-many relational sequences automatically
            if (!empty($validated['destination_ids'])) {
                $destinationData = [];

                foreach ($validated['destination_ids'] as $index => $destinationId) {
                    $destinationData[$destinationId] = [
                        'sort_order' => $index + 1,
                    ];
                }

                $package->destinations()->sync($destinationData);
            }

            /*
            * Attach gallery images
            */
            $galleryMediaIds = $validated['gallery_media_ids'] ?? [];

            foreach ($galleryMediaIds as $index => $mediaId) {
                $package->mediaAttachments()->create([
                    'media_id' => $mediaId,
                    'collection' => 'gallery',
                    'sort_order' => $index,
                ]);
            }

            // Eager-load relation dependencies to guarantee fast starting_price evaluation maps
            $package->load([
                'category:id,name,slug',
                'destinations:id,name,slug',
                'pricings' // Brings along pricing collections safely
            ]);

            // Deliver clean structural JSON data packet carrying an HTTP 201 Created status
            return response()->json([
                'success' => true,
                'message' => 'Tour package created successfully.',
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
                    'destinations' => $package->destinations->map(function ($destination) {
                        return [
                            'id' => $destination->id,
                            'name' => $destination->name,
                            'slug' => $destination->slug,
                        ];
                    }),                    
                    'starting_price' => $package->starting_price,
                    'created_at' => $package->created_at,
                    'updated_at' => $package->updated_at,
                ],
            ], 201);
        });
    }

        /**
     * Update an existing tour package record and synchronize its child sequences.
     * Accessible via: PUT/PATCH /api/v1/admin/packages/{package}
     */
    public function update(Request $request, Package $package): JsonResponse
    {
        // 1. Enforce strict JSON-safe validation rules
        $validator = Validator::make($request->all(), [
            'category_id' => 'required|integer|exists:categories,id',
            'title' => 'required|string|max:255',
            
            // Route model binding allows clean string concatenation via $package->id
            'slug' => 'required|string|max:255|unique:packages,slug,' . $package->id,
            
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'duration_days' => 'required|integer|min:1',
            'duration_nights' => 'required|integer|min:0',
            'difficulty' => 'required|string|max:50',
            'group_type' => 'required|string|max:100',
            'featured' => 'required|boolean',
            'status' => 'required|string|in:draft,active,archived',           
            'destination_ids' => 'nullable|array',
            'destination_ids.*' => 'integer|exists:destinations,id',
            // Media
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'gallery_media_ids' => 'nullable|array',
            'gallery_media_ids.*' => 'integer|exists:media,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Tour update configurations validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();

        // Wrap all modifications inside an atomic database transaction
        return DB::transaction(function () use ($validated, $package) {
            
            // Update the master package model record row
            $package->update([
                'category_id' => $validated['category_id'],
                'title' => $validated['title'],
                'slug' => $validated['slug'],
                'short_description' => $validated['short_description'] ?? null,
                'description' => $validated['description'] ?? null,
                'duration_days' => $validated['duration_days'],
                'duration_nights' => $validated['duration_nights'],
                'difficulty' => $validated['difficulty'],
                'group_type' => $validated['group_type'],
                'featured' => $validated['featured'],
                'status' => $validated['status'],
            ]);

            // Re-calculate and synchronize pivot array maps
            if (array_key_exists('destination_ids', $validated)) {
                $destinationData = [];

                foreach ($validated['destination_ids'] ?? [] as $index => $destinationId) {
                    $destinationData[$destinationId] = [
                        'sort_order' => $index + 1,
                    ];
                }

                $package->destinations()->sync($destinationData);
            }

            /* COVER IMAGE SYNCHRONIZATION        
            * Only synchronize the cover when featured_media_id
            * is included in the request.*/
            if ($request->has('featured_media_id')) {

                // Remove existing cover
                $package->mediaAttachments()
                    ->where('collection', 'cover')
                    ->delete();

                // Add new cover if one was selected
                if ($request->filled('featured_media_id')) {
                    $package->mediaAttachments()->create([
                        'media_id' => $request->input('featured_media_id'),
                        'collection' => 'cover',
                        'sort_order' => 0,
                    ]);
                }
            }


            /* GALLERY IMAGES
            * Only synchronize the gallery when gallery_media_ids
            * is included in the request. */
            if ($request->has('gallery_media_ids')) {

                // Remove existing gallery attachments
                $package->mediaAttachments()
                    ->where('collection', 'gallery')
                    ->delete();

                // Add submitted gallery images
                $galleryMediaIds = $request->input('gallery_media_ids', []);

                foreach ($galleryMediaIds as $index => $mediaId) {
                    $package->mediaAttachments()->create([
                        'media_id' => $mediaId,
                        'collection' => 'gallery',
                        'sort_order' => $index,
                    ]);
                }
            }

            // Reload relational dependencies to avoid stale state outputs
            $package->load([
                'category:id,name,slug',
                'destinations:id,name,slug',
                'pricings' // Preloads price matrices to prevent accessor N+1 spikes
            ]);

            // Deliver your clean, transformed JSON data packet
            return response()->json([
                'success' => true,
                'message' => 'Tour package updated successfully.',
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
                    
                    'destinations' => $package->destinations->map(function ($destination) {
                        return [
                            'id' => $destination->id,
                            'name' => $destination->name,
                            'slug' => $destination->slug,
                        ];
                    }),
                    
                    'starting_price' => $package->starting_price,
                    'created_at' => $package->created_at,
                    'updated_at' => $package->updated_at,
                ],
            ], 200);
        });        
    } 

     /**
     * Safely retire and archive a tour package instead of executing a destructive deletion.
     * Accessible via: DELETE /api/v1/admin/packages/{package}
     */
    public function destroy(Package $package): JsonResponse
    {
        if ($package->status === 'archived') {
            return response()->json([
                'success' => false,
                'message' => 'This tour package is already archived.',
            ], 400);
        }

        $package->update([
            'status' => 'archived',
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Tour package archived successfully.',
            'data' => [
                'id' => $package->id,
                'title' => $package->title,
                'status' => $package->status,
            ],
        ], 200);
    }
}
