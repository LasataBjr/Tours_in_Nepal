<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Itinerary;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ItineraryController extends Controller
{
    /**
     * Display all itinerary days belonging to a package.
     *
     * Accessible via:
     * GET /api/v1/admin/packages/{package}/itineraries
     */
    public function index(Package $package): JsonResponse
    {
        $itineraries = $package->itineraries()
            ->orderBy('day_number', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $itineraries,
        ], 200);
    }

    /**
     * Display one itinerary day.
     *
     * Accessible via:
     * GET /api/v1/admin/itineraries/{itinerary}
     */
    public function show(Itinerary $itinerary): JsonResponse
    {
        $itinerary->load([
            'package:id,title,slug',
        ]);

        return response()->json([
            'success' => true,
            'data' => $itinerary,
        ], 200);
    }

    /**
     * Create a new itinerary day for a package.
     *
     * Accessible via:
     * POST /api/v1/admin/packages/{package}/itineraries
     */
    public function store(
        Request $request,
        Package $package
    ): JsonResponse {
        $validator = Validator::make($request->all(), [
            'day_number' => 'required|integer|min:1',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'accommodation' => 'nullable|string|max:255',
            'breakfast_included' => 'required|boolean',
            'lunch_included' => 'required|boolean',
            'dinner_included' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Itinerary input validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Prevent duplicate day numbers within the same package.
        $existingDay = $package->itineraries()
            ->where('day_number', $request->day_number)
            ->exists();

        if ($existingDay) {
            return response()->json([
                'success' => false,
                'message' => 'This day number already exists for this package.',
            ], 422);
        }

        $itinerary = $package->itineraries()->create(
            $validator->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Itinerary day created successfully.',
            'data' => $itinerary,
        ], 201);
    }

    /**
     * Update an existing itinerary day.
     *
     * Accessible via:
     * PUT/PATCH /api/v1/admin/itineraries/{itinerary}
     */
    public function update(
        Request $request,
        Itinerary $itinerary
    ): JsonResponse {
        $validator = Validator::make($request->all(), [
            'day_number' => 'required|integer|min:1',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'accommodation' => 'nullable|string|max:255',
            'breakfast_included' => 'required|boolean',
            'lunch_included' => 'required|boolean',
            'dinner_included' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Itinerary update validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Prevent changing this itinerary to a day number
        // that already belongs to another itinerary of the same package.
        $duplicateDay = Itinerary::where('package_id', $itinerary->package_id)
            ->where('day_number', $request->day_number)
            ->where('id', '!=', $itinerary->id)
            ->exists();

        if ($duplicateDay) {
            return response()->json([
                'success' => false,
                'message' => 'This day number already exists for this package.',
            ], 422);
        }

        $itinerary->update(
            $validator->validated()
        );

        return response()->json([
            'success' => true,
            'message' => 'Itinerary day updated successfully.',
            'data' => $itinerary->fresh(),
        ], 200);
    }

    /**
     * Delete an itinerary day.
     *
     * Accessible via:
     * DELETE /api/v1/admin/itineraries/{itinerary}
     */
    public function destroy(Itinerary $itinerary): JsonResponse
    {
        $itinerary->delete();

        return response()->json([
            'success' => true,
            'message' => 'Itinerary day deleted successfully.',
        ], 200);
    }
}