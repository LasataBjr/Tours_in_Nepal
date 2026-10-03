<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class DestinationController extends Controller
{
    /**
     * Display a paginated listing of all destinations for the admin data grid.
     * Accessible via: GET /api/v1/admin/destinations
     */
    public function index(Request $request): JsonResponse
    {
        $query = Destination::query();

        // Fuzzy Search Filter matching by name or slug keywords
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('slug', 'like', "%{$search}%");
            });
        }

        // Direct operational status visibility filter
        if ($request->has('status')) {
            $query->where('status', filter_var($request->query('status'), FILTER_VALIDATE_BOOLEAN));
        }

        // Sorting constraints
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedColumns = ['created_at', 'name', 'country', 'status'];
        if (!in_array($sortBy, $allowedColumns)) { $sortBy = 'created_at'; }
        if (!in_array($sortOrder, ['asc', 'desc'])) { $sortOrder = 'desc'; }

        $query->orderBy($sortBy, $sortOrder);

        // Execute pagination limits
        $perPage = min((int) $request->query('per_page', 10), 50);
        $destinations = $query->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $destinations->items(),
            'meta' => [
                'current_page' => $destinations->currentPage(),
                'last_page' => $destinations->lastPage(),
                'per_page' => $destinations->perPage(),
                'total' => $destinations->total(),
            ]
        ], 200);
    }

    /**
     * Display the deep administrative profiling tree of a single destination.
     * Accessible via: GET /api/v1/admin/destinations/{id}
     */
    public function show(int $id): JsonResponse
    {
        $destination = Destination::with([
            'packages:id,title,slug,status',
            'customFieldValues.definition',
            'mediaAttachments.media'
        ])->find($id);

        if (!$destination) {
            return response()->json([
                'success' => false,
                'message' => 'Travel destination record not found.'
            ], 404);
        }

        // Compile custom ACF variables into flat key-value pairs
        $customFields = $destination->customFieldValues->mapWithKeys(function ($fieldValue) {
            $value = $fieldValue->value;
            if ($fieldValue->definition->field_type === 'number') { $value = (float) $value; }
            if ($fieldValue->definition->field_type === 'boolean') { $value = filter_var($value, FILTER_VALIDATE_BOOLEAN); }
            return [$fieldValue->definition->key => $value];
        });

        // Group media attachments cleanly by dynamic collection fields
        $groupedMedia = $destination->mediaAttachments->groupBy('collection')
            ->map(function ($attachments) {
                return $attachments->sortBy('sort_order')->map(fn($a) => [
                    'id' => $a->media->id,
                    'url' => $a->media->url,
                    'alt_text' => $a->media->alt_text,
                ])->values();
            });

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $destination->id,
                'name' => $destination->name,
                'slug' => $destination->slug,
                'short_description' => $destination->short_description,
                'description' => $destination->description,
                'country' => $destination->country,
                'status' => (bool) $destination->status,
                'packages' => $destination->packages,
                'custom_fields' => $customFields,
                'media' => [
                    'cover' => $groupedMedia->get('cover')?->first(),
                    'gallery' => $groupedMedia->get('gallery') ?? collect([]),
                ],
                'created_at' => $destination->created_at,
                'updated_at' => $destination->updated_at,
            ]
        ], 200);
    }

    /**
     * Create and record a new travel destination profile row.
     * Accessible via: POST /api/v1/admin/destinations
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:destinations,slug',
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'country' => 'required|string|max:100',
            'status' => 'required|boolean',

            // Media
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'gallery_media_ids' => 'nullable|array',
            'gallery_media_ids.*' => 'integer|exists:media,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Destination inputs validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            $destination = \DB::transaction(function () use ($request, $validator) {

                // Create destination
                $destination = Destination::create(
                    $validator->safe()->only([
                        'name',
                        'slug',
                        'short_description',
                        'description',
                        'country',
                        'status',
                    ])
                );

                /*
                * Attach featured image as cover
                */
                if ($request->filled('featured_media_id')) {
                    $destination->mediaAttachments()->create([
                        'media_id' => $request->input('featured_media_id'),
                        'collection' => 'cover',
                        'sort_order' => 0,
                    ]);
                }

                /*
                * Attach gallery images
                */
                $galleryMediaIds = $request->input('gallery_media_ids', []);

                foreach ($galleryMediaIds as $index => $mediaId) {
                    $destination->mediaAttachments()->create([
                        'media_id' => $mediaId,
                        'collection' => 'gallery',
                        'sort_order' => $index,
                    ]);
                }

                return $destination;
            });

            return response()->json([
                'success' => true,
                'message' => 'Travel destination created successfully.',
                'data' => $destination
            ], 201);

        } catch (\Throwable $e) {

            Log::error('Failed to create destination.', [
                'error' => $e->getMessage(),
                'request' => $request->except(['password']),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to create travel destination.',
            ], 500);
        }
    }

    /**
     * Update an existing geographic destination region record row.
     * Accessible via: PUT/PATCH /api/v1/admin/destinations/{destination}
     */
    public function update(Request $request, Destination $destination): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:destinations,slug,' . $destination->id,
            'short_description' => 'nullable|string',
            'description' => 'nullable|string',
            'country' => 'required|string|max:100',
            'status' => 'required|boolean',

            // Media
            'featured_media_id' => 'nullable|integer|exists:media,id',
            'gallery_media_ids' => 'nullable|array',
            'gallery_media_ids.*' => 'integer|exists:media,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Destination configurations update failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        try {
            \DB::transaction(function () use ($request, $validator, $destination) {

                /*
                * Update normal destination fields
                */
                $destination->update(
                    $validator->safe()->only([
                        'name',
                        'slug',
                        'short_description',
                        'description',
                        'country',
                        'status',
                    ])
                );

                /*
                * ---------------------------------------------------------
                * COVER IMAGE
                * ---------------------------------------------------------
                *
                * If a featured image was submitted:
                * 1. Remove the old cover attachment.
                * 2. Attach the new image as cover.
                */
                if ($request->has('featured_media_id')) {

                    $destination->mediaAttachments()
                        ->where('collection', 'cover')
                        ->delete();

                    if ($request->filled('featured_media_id')) {
                        $destination->mediaAttachments()->create([
                            'media_id' => $request->input('featured_media_id'),
                            'collection' => 'cover',
                            'sort_order' => 0,
                        ]);
                    }
                }

                /*
                * ---------------------------------------------------------
                * GALLERY IMAGES
                * ---------------------------------------------------------
                *
                * Only synchronize the gallery when gallery_media_ids
                * is included in the request.
                */
                if ($request->has('gallery_media_ids')) {

                    // Remove current gallery attachments
                    $destination->mediaAttachments()
                        ->where('collection', 'gallery')
                        ->delete();

                    // Add the submitted gallery images
                    $galleryMediaIds = $request->input('gallery_media_ids', []);

                    foreach ($galleryMediaIds as $index => $mediaId) {
                        $destination->mediaAttachments()->create([
                            'media_id' => $mediaId,
                            'collection' => 'gallery',
                            'sort_order' => $index,
                        ]);
                    }
                }
            });

            /*
            * Reload destination with its media relationships
            * so the frontend receives the latest information.
            */
            $destination->load([
                'mediaAttachments.media',
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Travel destination updated successfully.',
                'data' => $destination
            ], 200);

        } catch (\Throwable $e) {

            Log::error('Failed to update destination.', [
                'destination_id' => $destination->id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Failed to update travel destination.',
            ], 500);
        }
    }

    /**
     * Safely flip the status flag to hidden instead of executing a destructive row purge.
     * Accessible via: DELETE /api/v1/admin/destinations/{destination}
     */
    public function destroy(Destination $destination): JsonResponse
    {
        // Business Rule Protection Gate: Deactivating avoids breaking active child package links
        if (!$destination->status) {
            return response()->json([
                'success' => false,
                'message' => 'This travel destination profile is already deactivated.'
            ], 400);
        }

        $destination->update(['status' => false]);
        Log::info("Administrative staff soft-deactivated Destination ID [{$destination->id}] - Name: [{$destination->name}].");

        return response()->json([
            'success' => true,
            'message' => 'Travel destination profile deactivated successfully and hidden from storefront views.'
        ], 200);
    }
}
