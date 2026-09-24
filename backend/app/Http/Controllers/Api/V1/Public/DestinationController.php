<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Destination;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DestinationController extends Controller
{
    /**
     * Display a paginated listing of active travel destinations.
     * Accessible via: GET /api/v1/destinations
     */
    public function index(Request $request): JsonResponse
    {
        // Build an optimized query fetching only 'active' public destinations
        $query = Destination::query()
                ->where('status', true)
                ->when($request->boolean('popular'), function ($q) {
                    $q->where('is_popular', true);
                })
                ->with([
                    'mediaAttachments.media'
                ]);

        // Simple pagination (Capped at a maximum of 30 items for security)
        $perPage = min((int) $request->query('per_page', 9), 30);
        $destinations = $query->paginate($perPage);

        // Transform the database rows into a clean structure for React cards
        $transformedItems = collect($destinations->items())->map(function ($destination) {
            // Locate the single asset mapped as 'cover' in our pivot system
            $coverAttachment = $destination->mediaAttachments
                ->where('collection', 'cover')
                ->first();

            return [
                'id' => $destination->id,
                'name' => $destination->name,
                'slug' => $destination->slug,
                'short_description' => $destination->short_description,
                'country' => $destination->country,
                'packages_count' => $destination->packages()->where('status', 'active')->count(),
                'cover_image' => $coverAttachment ? [
                    'url' => $coverAttachment->media->url,
                    'alt_text' => $coverAttachment->media->alt_text,
                ] : null,
            ];
        });

        // Return the clean JSON response with metadata
        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $destinations->currentPage(),
                'last_page' => $destinations->lastPage(),
                'per_page' => $destinations->perPage(),
                'total' => $destinations->total(),
            ]
        ], 200);
    }

    /**
     * Display the full relational profile of a single destination by its slug.
     * Accessible via: GET /api/v1/destinations/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        // Pull the destination using its text slug parameter
        $destination = Destination::where('slug', $slug)
            ->where('status', true)
            ->with([
                'packages' => function ($q) {
                    // Only fetch active packages attached to this region
                    $q->where('status', 'active')
                      ->with(['category:id,name,slug', 'pricings']); // Grab pricing for the cards
                },
                'customFieldValues.definition', // Load our ACF layer metadata (e.g., elevation, climate)
                'mediaAttachments.media'        // Load our slider landscape gallery
            ])
            ->first();

        // Fallback protection if someone types an invalid URL slug
        if (!$destination) {
            return response()->json([
                'success' => false,
                'message' => 'Travel destination not found.'
            ], 404);
        }

        // Group files cleanly into dynamic collection buckets ('cover', 'gallery')
        $groupedMedia = $destination->mediaAttachments->groupBy('collection')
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

        // Compress vertical EAV database custom field rows into a flat object
        $flattenedCustomFields = $destination->customFieldValues->mapWithKeys(function ($fieldValue) {
            $val = $fieldValue->value;
            if ($fieldValue->definition->field_type === 'number') $val = (float) $val;
            if ($fieldValue->definition->field_type === 'boolean') $val = filter_var($val, FILTER_VALIDATE_BOOLEAN);
            return [$fieldValue->definition->key => $val];
        });

        // Clean up the child packages list so React can map them onto tour layout grids easily
        $transformedPackages = $destination->packages->map(function ($package) {
            return [
                'id' => $package->id,
                'title' => $package->title,
                'slug' => $package->slug,
                'short_description' => $package->short_description,
                'duration_days' => $package->duration_days,
                'duration_nights' => $package->duration_nights,
                'difficulty' => $package->difficulty,
                'category' => $package->category,
                'starting_price' => $package->starting_price, // Evaluated automatically via your model accessor!
            ];
        });

        // Send the compiled package across the network
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $destination->id,
                'name' => $destination->name,
                'slug' => $destination->slug,
                'short_description' => $destination->short_description,
                'description' => $destination->description,
                'country' => $destination->country,
                'custom_fields' => $flattenedCustomFields, // e.g., climate: 'subtropical', elevation: 1400
                'packages' => $transformedPackages,      // Active tours inside this specific region
                'media' => [
                    // Use optional() or null-safe check to prevent crashing when 'cover' is missing
                    'cover' => optional($groupedMedia->get('cover'))->first() ?? null,
                    'gallery' => $groupedMedia->get('gallery') ?? [],
                ]
            ]
        ], 200);
    }
}
