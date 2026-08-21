<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class CategoryController extends Controller
{
    /**
     * Display a listing of all active categories for navigation loops.
     * Accessible via: GET /api/v1/categories
     */
    public function index(): JsonResponse
    {
        // Fetch only active collections sorted alphabetically
        $categories = Category::where('status', true)
            ->orderBy('name', 'asc')
            ->get(['id', 'name', 'slug', 'description']); // Select only columns needed for menu bars

        // Return the lightweight array directly to power menus or filters
        return response()->json([
            'success' => true,
            'data' => $categories
        ], 200);
    }

    /**
     * Display a category profile with all its active nested packages.
     * Accessible via: GET /api/v1/categories/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        // Fetch the category file using its distinct parameter slug
        $category = Category::where('slug', $slug)
            ->where('status', true)
            ->with([
                'packages' => function ($q) {
                    // Safety check: Only grab active tours under this collection
                    $q->where('status', 'active')
                      ->with(['pricings', 'mediaAttachments.media']); // Eager-load images and pricing metrics
                }
            ])
            ->first();

        // Fallback protection if a user alters the URL string manually
        if (!$category) {
            return response()->json([
                'success' => false,
                'message' => 'Tour category not found.'
            ], 404);
        }

        // Clean up the array format of nested children items for React catalog cards
        $transformedPackages = $category->packages->map(function ($package) {
            // Find the image assigned to the 'cover' role inside our asset subsystem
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
                'starting_price' => $package->starting_price, // Appended via your smart model accessor
                'cover_image' => $coverAttachment ? [
                    'url' => $coverAttachment->media->url,
                    'alt_text' => $coverAttachment->media->alt_text,
                ] : null,
            ];
        });

        // Send the completely transformed payload packet across the network
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
                'description' => $category->description,
                'packages' => $transformedPackages // All active matching travel products
            ]
        ], 200);
    }
}
