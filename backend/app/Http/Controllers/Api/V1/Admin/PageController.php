<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Page;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;

class PageController extends Controller
{
    /**
     * Display a listing of all system pages for the CMS panel layout grid.
     * Accessible via: GET /api/v1/admin/pages
     */
    public function index(): JsonResponse
    {
        $pages = Page::orderBy('title', 'asc')->get(['id', 'title', 'slug', 'status', 'updated_at']);

        return response()->json([
            'success' => true,
            'data' => $pages
        ], 200);
    }

    /**
     * Display the complete editing layout structure of a specific single page template.
     * Accessible via: GET /api/v1/admin/pages/{id}
     */
    public function show(int $id): JsonResponse
    {
        $page = Page::with([
            'customFieldValues.definition',
            'mediaAttachments.media'
        ])->find($id);

        if (!$page) {
            return response()->json(['success' => false, 'message' => 'CMS Page profile not found.'], 404);
        }

        $customFields = $page->customFieldValues->mapWithKeys(function ($fieldValue) {
            $value = $fieldValue->value;
            if ($fieldValue->definition->field_type === 'number') { $value = (float) $value; }
            if ($fieldValue->definition->field_type === 'boolean') { $value = filter_var($value, FILTER_VALIDATE_BOOLEAN); }
            return [$fieldValue->definition->key => $value];
        });

        $groupedMedia = $page->mediaAttachments->groupBy('collection')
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
                'id' => $page->id,
                'title' => $page->title,
                'slug' => $page->slug,
                'content' => $page->content,
                'meta_title' => $page->meta_title,
                'meta_description' => $page->meta_description,
                'status' => $page->status,
                'custom_fields' => $customFields,
                // Will return null/empty arrays safely if tables are vacant
                'media' => [
                    'banner' => $groupedMedia->get('banner')?->first() ?? null,
                    'introduction' => $groupedMedia->get('introduction') ?? [],
                    'gallery' => $groupedMedia->get('gallery')?->values() ?? [],
                ],
                'created_at' => $page->created_at,
                'updated_at' => $page->updated_at,
            ]
        ], 200);
    }

    /**
     * Update layout properties and rewrite custom field arrays synchronously.
     * Accessible via: PUT/PATCH /api/v1/admin/pages/{page}
     */
    public function update(Request $request, Page $page): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'title' => 'required|string|max:255',
            'slug' => 'required|string|max:255|unique:pages,slug,' . $page->id,
            'content' => 'nullable|string',
            'meta_title' => 'nullable|string|max:255',
            'meta_description' => 'nullable|string|max:500',
            'status' => 'required|string|in:draft,published',
            'custom_fields' => 'nullable|array', // Dynamic key-value pairs (e.g. {"hero_title": "Welcome"})
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'CMS update validation failed.', 'errors' => $validator->errors()], 422);
        }

        $validated = $validator->validated();

        return DB::transaction(function () use ($validated, $page) {
            // Update core text wrapper fields
            $page->update([
                'title' => $validated['title'],
                'slug' => $validated['slug'],
                'content' => $validated['content'] ?? null,
                'meta_title' => $validated['meta_title'] ?? null,
                'meta_description' => $validated['meta_description'] ?? null,
                'status' => $validated['status'],
            ]);

            // Synchronize child custom field cell rows (EAV Engine processing loop)
            if (!empty($validated['custom_fields'])) {
                foreach ($validated['custom_fields'] as $key => $value) {
                    // Check if the page has a pre-registered definition rule for this key token
                    $relationValue = $page->customFieldValues()
                        ->whereHas('definition', function ($query) use ($key) {
                            $query->where('key', $key);
                        })->first();

                    if ($relationValue) {
                        // Normalize boolean primitives over to strict strings before saving to MySQL
                        if (is_bool($value)) { $value = $value ? '1' : '0'; }
                        $relationValue->update(['value' => (string)$value]);
                    }
                }
            }

            return response()->json([
                'success' => true,
                'message' => 'CMS Page profile and dynamic values updated successfully.',
                'data' => $page->load('customFieldValues.definition')
            ], 200);
        });
    }
}
