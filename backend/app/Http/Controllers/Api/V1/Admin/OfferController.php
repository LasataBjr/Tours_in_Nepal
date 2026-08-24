<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class OfferController extends Controller
{
    /**
     * Display a listing of all marketing campaigns for the dashboard data grids.
     * Accessible via: GET /api/v1/admin/offers
     */
    public function index(Request $request): JsonResponse
    {
        $query = Offer::query();

        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                  ->orWhere('code', 'like', "%{$search}%");
            });
        }

        $perPage = min((int) $request->query('per_page', 10), 50);
        $offers = $query->orderBy('created_at', 'desc')->paginate($perPage);

        return response()->json([
            'success' => true,
            'data' => $offers->items(),
            'meta' => [
                'current_page' => $offers->currentPage(),
                'last_page' => $offers->lastPage(),
                'per_page' => $offers->perPage(),
                'total' => $offers->total(),
            ]
        ], 200);
    }

    /**
     * Display deep relational audit parameters for a single promotion code.
     * Accessible via: GET /api/v1/admin/offers/{id}
     */
    public function show(int $id): JsonResponse
    {
        $offer = Offer::with(['packages:id,title,slug,status'])->find($id);

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'Promotional offer campaign not found.'
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $offer
        ], 200);
    }

    /**
     * Create a new marketing campaign coupon node (Restricted to Super Admins).
     * Accessible via: POST /api/v1/admin/offers
     */
    public function store(Request $request): JsonResponse
    {
        // 1. Authoritative Database Role Guard Check
        if ($request->user()->role !== 'super_admin') {
            return response()->json([
                'success' => false,
                'message' => 'Unauthorized Action. Super Admin administrative role privileges are required.'
            ], 403); // 403 Forbidden for role privilege boundary drops
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:offers,code',
            'discount_type' => 'required|string|in:percentage,fixed',
            'discount_value' => 'required|numeric|min:0',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => 'required|boolean',
            'package_ids' => 'nullable|array',
            'package_ids.*' => 'integer|exists:packages,id',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Offer inputs validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $validated = $validator->validated();
        $validated['code'] = strtoupper($validated['code']); 

        // 2. Business Logic Rule: Caps percentage-based discounts to a safe maximum of 100%
        if ($validated['discount_type'] === 'percentage' && (float)$validated['discount_value'] > 100.00) {
            return response()->json([
                'success' => false,
                'message' => 'Configuration Blocked. Percentage discounts cannot exceed 100%.',
                'errors' => ['discount_value' => ['The discount value parameter cannot scale past 100 percent lines.']]
            ], 422);
        }

        return DB::transaction(function () use ($validated) {
            $offer = Offer::create($validated);

            if (!empty($validated['package_ids'])) {
                $offer->packages()->sync($validated['package_ids']);
            }

            return response()->json([
                'success' => true,
                'message' => 'Marketing coupon campaign created successfully.',
                'data' => $offer->load('packages:id,title')
            ], 201);
        });
    }

    /**
     * Update an existing campaign coupon configuration (Restricted to Super Admins).
     * Accessible via: PUT/PATCH /api/v1/admin/offers/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json(['success' => false, 'message' => 'Unauthorized Action. Super Admin role required.'], 403);
        }

        $offer = Offer::find($id);
        if (!$offer) {
            return response()->json(['success' => false, 'message' => 'Target campaign coupon not found.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'code' => 'required|string|max:50|unique:offers,code,' . $offer->id,
            'discount_type' => 'required|string|in:percentage,fixed',
            'discount_value' => 'required|numeric|min:0',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
            'status' => 'required|boolean',
            'package_ids' => 'nullable|array',
            'package_ids.*' => 'integer|exists:packages,id',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Offer validation update failed.', 'errors' => $validator->errors()], 422);
        }

        $validated = $validator->validated();
        $validated['code'] = strtoupper($validated['code']);

        if ($validated['discount_type'] === 'percentage' && (float)$validated['discount_value'] > 100.00) {
            return response()->json([
                'success' => false,
                'message' => 'Configuration Blocked. Percentage discounts cannot exceed 100%.',
                'errors' => ['discount_value' => ['The discount value parameter cannot scale past 100 percent lines.']]
            ], 422);
        }

        return DB::transaction(function () use ($validated, $offer) {
            $offer->update($validated);

            if (isset($validated['package_ids'])) {
                $offer->packages()->sync($validated['package_ids']);
            }

            return response()->json([
                'success' => true,
                'message' => 'Marketing coupon updated successfully.',
                'data' => $offer->load('packages:id,title')
            ], 200);
        });
    }

    /**
     * Safely flip the status flag to inactive instead of running an accounting-destructive database deletion.
     * Accessible via: DELETE /api/v1/admin/offers/{id}
     */
    public function destroy(Request $request, int $id): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json(['success' => false, 'message' => 'Unauthorized action.'], 403);
        }

        $offer = Offer::find($id);
        if (!$offer) {
            return response()->json(['success' => false, 'message' => 'Offer record not found.'], 404);
        }

        if (!$offer->status) {
            return response()->json([
                'success' => false,
                'message' => 'This promotional coupon campaign is already deactivated.'
            ], 400); // 400 Bad Request
        }

        // --- FIXED SAFE SOFT-RETIRE FLIP STATE ---
        // Preserves accounting ledgers history maps perfectly!
        $offer->update([
            'status' => false
        ]);

        Log::info("Super Admin deactivated Coupon Code ID [{$offer->id}] - Code: [{$offer->code}].");

        return response()->json([
            'success' => true,
            'message' => 'Promotional coupon code deactivated successfully and hidden from storefront checkout validation validation checks.'
        ], 200);
    }
}
