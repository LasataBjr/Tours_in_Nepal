<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PageController extends Controller
{
    
    /**
     * Display the full content, SEO meta, and custom fields of a single page by its slug.
     * Accessible via: GET /api/v1/pages/{slug}
     */
    public function show(string $slug): JsonResponse
    {
        // Pull the page by its slug, eager loading custom fields and media library files
        $page = Page::where('slug', $slug)
            ->where('status', 'published')
            ->with([
                'customFieldValues.definition', // Load our polymorphic ACF definitions
                'mediaAttachments.media'        // Load our dynamic banners or graphics
            ])
            ->first(); // Returns a single object, or null

        // Fallback check if React hits an invalid page route or page doesn't exist
        if (!$page) {
            return response()->json([
                'success' => false,
                'message' => 'CMS Page not found.'
            ], 404);
        }

        // Group media attachments into clean collection arrays ('cover', 'banner', etc.)
        $groupedMedia = $page->mediaAttachments->groupBy('collection')
            ->map(function ($attachments) {
                return $attachments->sortBy('sort_order')->map(function ($attachment) {
                    return [
                        'id' => $attachment->media->id,
                        'url' => $attachment->media->url,
                        'alt_text' => $attachment->media->alt_text,
                    ];
                })->values();
            });

        // Flatten the vertical custom field table rows into a horizontal object map
        $flattenedCustomFields = $page->customFieldValues->mapWithKeys(function ($fieldValue) {
            $val = $fieldValue->value;
            
            // Cast datatypes properly before transferring them to React
            if ($fieldValue->definition->field_type === 'number') $val = (float) $val;
            if ($fieldValue->definition->field_type === 'boolean') $val = filter_var($val, FILTER_VALIDATE_BOOLEAN);
            
            return [$fieldValue->definition->key => $val];
        });

        // Package and return the clean data payload box
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'content' => $page->content, // LongText fields containing rich HTML text strings or Markdown
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'custom_fields' => $flattenedCustomFields, // Houses your homepage components dynamically!
                'media' => [
                    'banner' => optional($groupedMedia->get('banner'))->first() ?? null,
                    'introduction' => $groupedMedia->get('introduction') ?? [],
                    'gallery' => $groupedMedia->get('gallery') ?? [],
                ]
            ]
        ], 200);
    }
}
