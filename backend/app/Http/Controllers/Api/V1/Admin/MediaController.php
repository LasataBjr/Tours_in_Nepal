<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Media;
use App\Models\MediaAttachment;
use App\Models\Package;
use App\Models\Destination;
use App\Models\Page;
use App\Models\BlogPost;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Validator;

class MediaController extends Controller
{
    /**
     * Display a listing of media assets.
     *
     * GET /api/v1/admin/media
     */
    public function index(Request $request): JsonResponse
    {
        $query = Media::query();

        /*
        |--------------------------------------------------------------------------
        | Search
        |--------------------------------------------------------------------------
        */

        if ($request->filled('search')) {
            $search = $request->query('search');

            $query->where(function ($q) use ($search) {
                $q->where('file_name', 'like', "%{$search}%")
                    ->orWhere('alt_text', 'like', "%{$search}%")
                    ->orWhere('caption', 'like', "%{$search}%");
            });
        }

        /*
        |--------------------------------------------------------------------------
        | MIME Type Filter
        |--------------------------------------------------------------------------
        */

        if ($request->filled('mime_type')) {
            $query->where(
                'mime_type',
                $request->query('mime_type')
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Pagination
        |--------------------------------------------------------------------------
        */

        $perPage = min(
            max((int) $request->query('per_page', 20), 1),
            100
        );

        $media = $query
            ->withCount('attachments')
            ->latest()
            ->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $media,
        ]);
    }

    /**
     * Display a single media asset.
     *
     * GET /api/v1/admin/media/{id}
     */
    public function show(int $id): JsonResponse
    {
        $media = Media::with([
            'attachments.attachable',
        ])->find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media asset not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $media,
        ]);
    }

    /**
     * Upload a new media asset.
     *
     * POST /api/v1/admin/media
     *
     * multipart/form-data
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'file' => [
                'required',
                'file',
                'image',
                'mimes:jpg,jpeg,png,webp,gif',
                'max:10240', // 10 MB
            ],

            'alt_text' => [
                'nullable',
                'string',
                'max:255',
            ],

            'caption' => [
                'nullable',
                'string',
                'max:2000',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Media upload validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $file = $request->file('file');

        /*
        |--------------------------------------------------------------------------
        | Store File
        |--------------------------------------------------------------------------
        |
        | Actual location:
        |
        | storage/app/public/media/
        |
        */

        $path = $file->store(
            'media',
            'public'
        );

        /*
        |--------------------------------------------------------------------------
        | Create Media Database Record
        |--------------------------------------------------------------------------
        */

        $media = Media::create([
            'file_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'disk' => 'public',
            'mime_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'alt_text' => $request->input('alt_text'),
            'caption' => $request->input('caption'),
        ]);

        return response()->json([
            'success' => true,
            'message' => 'Media uploaded successfully.',
            'data' => $media,
        ], 201);
    }

    /**
     * Attach an existing media asset to a Package,
     * Destination, or Page.
     *
     * POST /api/v1/admin/media/attachments
     */
    public function attach(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'media_id' => [
                'required',
                'integer',
                'exists:media,id',
            ],

            'entity_type' => [
                'required',
                'string',
                'in:package,destination,page,blog_post',
            ],

            'entity_id' => [
                'required',
                'integer',
                'min:1',
            ],

            'collection' => [
                'required',
                'string',
                'max:50',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],

            'sort_order' => [
                'sometimes',
                'integer',
                'min:0',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Media attachment validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $entityType = $request->input('entity_type');
        $entityId = $request->input('entity_id');

        /*
        |--------------------------------------------------------------------------
        | Resolve Parent Model
        |--------------------------------------------------------------------------
        */

        $modelMapping = [
            'package' => Package::class,
            'destination' => Destination::class,
            'page' => Page::class,
            'blog_post' => BlogPost::class,
        ];

        $targetModel = $modelMapping[$entityType];

        $target = $targetModel::find($entityId);

        if (!$target) {
            return response()->json([
                'success' => false,
                'message' => "Target {$entityType} with ID {$entityId} was not found.",
            ], 404);
        }

        /*
        |--------------------------------------------------------------------------
        | Create Attachment
        |--------------------------------------------------------------------------
        */

        $attachment = MediaAttachment::create([
            'media_id' => $request->input('media_id'),
            'attachable_type' => $entityType,
            'attachable_id' => $entityId,
            'collection' => $request->input('collection'),
            'sort_order' => $request->input('sort_order', 0),
        ]);

        $attachment->load('media');

        return response()->json([
            'success' => true,
            'message' => 'Media attached successfully.',
            'data' => $attachment,
        ], 201);
    }

    /**
     * Update attachment metadata.
     *
     * PATCH /api/v1/admin/media/attachments/{id}
     */
    public function updateAttachment(
        Request $request,
        int $id
    ): JsonResponse {
        $attachment = MediaAttachment::find($id);

        if (!$attachment) {
            return response()->json([
                'success' => false,
                'message' => 'Media attachment not found.',
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'collection' => [
                'sometimes',
                'string',
                'max:50',
                'regex:/^[a-zA-Z0-9_-]+$/',
            ],

            'sort_order' => [
                'sometimes',
                'integer',
                'min:0',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Media attachment update validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $attachment->update(
            $validator->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Media attachment updated successfully.',
            'data' => $attachment->fresh('media'),
        ]);
    }

    /**
     * Detach media from a Package, Destination, or Page.
     *
     * DELETE /api/v1/admin/media/attachments/{id}
     */
    public function detach(int $id): JsonResponse
    {
        $attachment = MediaAttachment::find($id);

        if (!$attachment) {
            return response()->json([
                'success' => false,
                'message' => 'Media attachment not found.',
            ], 404);
        }

        $attachment->delete();

        return response()->json([
            'success' => true,
            'message' => 'Media detached successfully.',
        ]);
    }

    /**
     * Delete a media asset and all of its attachments.
     *
     * DELETE /api/v1/admin/media/{id}
     */
    public function destroy(int $id): JsonResponse
    {
        $media = Media::find($id);

        if (!$media) {
            return response()->json([
                'success' => false,
                'message' => 'Media asset not found.',
            ], 404);
        }

        return DB::transaction(function () use ($media) {

            /*
            |--------------------------------------------------------------------------
            | Save Storage Information
            |--------------------------------------------------------------------------
            */

            $disk = $media->disk;
            $path = $media->file_path;

            /*
            |--------------------------------------------------------------------------
            | Delete Database Record
            |--------------------------------------------------------------------------
            |
            | media_attachments are automatically deleted by the
            | database cascade constraint.
            |
            */

            $media->delete();

            /*
            |--------------------------------------------------------------------------
            | Delete Physical File
            |--------------------------------------------------------------------------
            */

            if (Storage::disk($disk)->exists($path)) {
                Storage::disk($disk)->delete($path);
            }

            return response()->json([
                'success' => true,
                'message' => 'Media asset and all associated attachments deleted successfully.',
            ]);
        });
    }
}