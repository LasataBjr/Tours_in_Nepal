<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Package;
use App\Models\PackagePricing;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PackagePricingController extends Controller
{
    /**
     * Display all tiered pricing rows belonging to a specific package.
     * Accessible via: GET /api/v1/admin/packages/{package}/pricings
     */
    public function index(Package $package): JsonResponse
    {
        $pricings = $package->pricings()
            ->orderBy('traveller_type', 'asc')
            ->orderBy('min_travellers', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $pricings,
        ], 200);
    }

    /**
     * Display a single pricing tier bracket configuration details.
     * Accessible via: GET /api/v1/admin/pricings/{pricing}
     */
    public function show(PackagePricing $pricing): JsonResponse
    {
        $pricing->load(['package:id,title,slug']);

        return response()->json([
            'success' => true,
            'data' => $pricing,
        ], 200);
    }

    /**
     * Create a new pricing volume tier row for a package with overlap protection and currency normalization.
     * Accessible via: POST /api/v1/admin/packages/{package}/pricings
     */
    public function store(Request $request, Package $package): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'traveller_type' => 'required|string|in:adult,child',
            'min_travellers' => 'required|integer|min:1',
            'max_travellers' => 'nullable|integer|gte:min_travellers',
            'price_per_person' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3', // ◄ CURRENCY ARCHITECTURE VALIDATION BLOCK
            'status' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Pricing tier input validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $validated['currency'] = strtoupper($validated['currency']); // ◄ NORMALIZATION HANDSHAKE

        $newMin = (int)$validated['min_travellers'];
        $newMax = $validated['max_travellers'] ? (int)$validated['max_travellers'] : null;

        // --- EXCLUSIVE ADVANCED OVERLAP SCANNING MATRIX ---
        $isOverlapping = $package->pricings()
            ->where('traveller_type', $validated['traveller_type'])
            ->where(function ($query) use ($newMin, $newMax) {
                $query->where(function ($q) use ($newMin) {
                    // Check if new min falls inside an existing range
                    $q->where('min_travellers', '<=', $newMin)
                      ->where(function ($sub) use ($newMin) {
                          $sub->whereNull('max_travellers')
                              ->orWhere('max_travellers', '>=', $newMin);
                      });
                })
                ->orWhere(function ($q) use ($newMax) {
                    // Check if new max falls inside an existing range (only if new max is not null)
                    if ($newMax !== null) {
                        $q->where('min_travellers', '<=', $newMax)
                          ->where(function ($sub) use ($newMax) {
                              $sub->whereNull('max_travellers')
                                  ->orWhere('max_travellers', '>=', $newMax);
                          });
                    } else {
                        // If new max is infinity, it automatically overlaps if any existing range extends to infinity
                        $q->whereNull('max_travellers');
                    }
                })
                ->orWhere(function ($q) use ($newMin, $newMax) {
                    // Check if new range completely swallows an existing smaller range
                    if ($newMax !== null) {
                        $q->where('min_travellers', '>=', $newMin)
                          ->where('max_travellers', '<=', $newMax);
                    }
                });
            })
            ->exists();

        if ($isOverlapping) {
            return response()->json([
                'success' => false,
                'message' => "Configuration Blocked. The group bracket range [{$newMin}-" . ($newMax ?? '∞') . "] overlaps with an existing pricing tier rule.",
            ], 422);
        }

        $pricing = $package->pricings()->create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Package pricing tier row created successfully.',
            'data' => $pricing,
        ], 201);
    }

    /**
     * Update an existing tiered pricing grid row configuration with overlap protection.
     * Accessible via: PUT/PATCH /api/v1/admin/pricings/{pricing}
     */
    public function update(Request $request, PackagePricing $pricing): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'traveller_type' => 'required|string|in:adult,child',
            'min_travellers' => 'required|integer|min:1',
            'max_travellers' => 'nullable|integer|gte:min_travellers',
            'price_per_person' => 'required|numeric|min:0',
            'currency' => 'required|string|size:3',
            'status' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Pricing update validation adjustments failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();
        $validated['currency'] = strtoupper($validated['currency']);

        $newMin = (int)$validated['min_travellers'];
        $newMax = $validated['max_travellers'] ? (int)$validated['max_travellers'] : null;

        // --- EXCLUSIVE ADVANCED UPDATE OVERLAP SCANNING MATRIX ---
        $isOverlapping = PackagePricing::where('package_id', $pricing->package_id)
            ->where('id', '!=', $pricing->id) // Exclude current row being modified
            ->where('traveller_type', $validated['traveller_type'])
            ->where(function ($query) use ($newMin, $newMax) {
                $query->where(function ($q) use ($newMin) {
                    $q->where('min_travellers', '<=', $newMin)
                      ->where(function ($sub) use ($newMin) {
                          $sub->whereNull('max_travellers')
                              ->orWhere('max_travellers', '>=', $newMin);
                      });
                })
                ->orWhere(function ($q) use ($newMax) {
                    if ($newMax !== null) {
                        $q->where('min_travellers', '<=', $newMax)
                          ->where(function ($sub) use ($newMax) {
                              $sub->whereNull('max_travellers')
                                  ->orWhere('max_travellers', '>=', $newMax);
                          });
                    } else {
                        $q->whereNull('max_travellers');
                    }
                })
                ->orWhere(function ($q) use ($newMin, $newMax) {
                    if ($newMax !== null) {
                        $q->where('min_travellers', '>=', $newMin)
                          ->where('max_travellers', '<=', $newMax);
                    }
                });
            })
            ->exists();

        if ($isOverlapping) {
            return response()->json([
                'success' => false,
                'message' => "Configuration Blocked. The group bracket range [{$newMin}-" . ($newMax ?? '∞') . "] overlaps with another existing pricing tier rule.",
            ], 422);
        }

        $pricing->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Package pricing tier updated successfully.',
            'data' => $pricing->fresh(),
        ], 200);
    }

    /**
     * Hard delete a specific pricing grid tier row.
     * Accessible via: DELETE /api/v1/admin/pricings/{pricing}
     */
    public function destroy(PackagePricing $pricing): JsonResponse
    {
        $pricing->delete();

        return response()->json([
            'success' => true,
            'message' => 'Pricing tier row successfully dropped from the package grid.'
        ], 200);
    }
}
