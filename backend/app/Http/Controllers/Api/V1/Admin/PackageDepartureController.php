<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Package;
use App\Models\PackageDeparture;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PackageDepartureController extends Controller
{
    /**
     * Display a listing of all departure dates belonging to a specific package.
     * Accessible via: GET /api/v1/admin/packages/{package}/departures
     */
    public function index(Package $package): JsonResponse
    {
        $departures = $package->departures()
            ->orderBy('start_date', 'asc')
            ->get();

        return response()->json([
            'success' => true,
            'data' => $departures,
        ], 200);
    }

    /**
     * Display detailed logging parameters for a single scheduled departure instance.
     * Accessible via: GET /api/v1/admin/departures/{departure}
     */
    public function show(PackageDeparture $departure): JsonResponse
    {
        $departure->load([
            'package:id,title,slug',
            'bookings:id,package_departure_id,booking_reference,status,traveller_count'
        ]);

        return response()->json([
            'success' => true,
            'data' => $departure,
        ], 200);
    }

    /**
     * Schedule a new fixed calendar departure date window for a tour package.
     * Accessible via: POST /api/v1/admin/packages/{package}/departures
     */
    public function store(Request $request, Package $package): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'start_date' => 'required|date|after_or_equal:today',
            'end_date' => 'required|date|after:start_date', // Enforces chronological safety bounds
            'max_travellers' => 'required|integer|min:1',
            'status' => 'required|string|in:scheduled,confirmed,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Departure date validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        // Defensive check: Block duplicate start dates for the exact same package product
        $existingDeparture = $package->departures()
            ->where('start_date', $request->start_date)
            ->exists();

        if ($existingDeparture) {
            return response()->json([
                'success' => false,
                'message' => 'A departure date starting on this exact day already exists for this tour product.',
            ], 422);
        }

        $departure = $package->departures()->create($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Tour departure date scheduled successfully.',
            'data' => $departure,
        ], 201);
    }

    /**
     * Update an existing calendar departure date configuration blueprint.
     * Accessible via: PUT/PATCH /api/v1/admin/departures/{departure}
     */
    public function update(Request $request, PackageDeparture $departure): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'max_travellers' => 'required|integer|min:1',
            'status' => 'required|string|in:scheduled,confirmed,completed,cancelled',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Departure update validation adjustments failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $validated = $validator->validated();

        // Prevent modification collisions: check if the new date hits another existing slot row
        $duplicateDeparture = PackageDeparture::where('package_id', $departure->package_id)
            ->where('start_date', $validated['start_date'])
            ->where('id', '!=', $departure->id)
            ->exists();

        if ($duplicateDeparture) {
            return response()->json([
                'success' => false,
                'message' => 'Another scheduled departure slot already claims this starting date window.',
            ], 422);
        }

        $departure->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Tour departure slot updated successfully.',
            'data' => $departure->fresh(),
        ], 200);
    }

    /**
     * Destructively remove a departure slot ONLY if it has zero active traveler bookings.
     * Accessible via: DELETE /api/v1/admin/departures/{departure}
     */
    public function destroy(PackageDeparture $departure): JsonResponse
    {
        // Business Rule Guard: Prevent deletion if any transactional record binds up to it
        $hasActiveBookings = $departure->bookings()->exists();

        if ($hasActiveBookings) {
            return response()->json([
                'success' => false,
                'message' => 'Destruction blocked. This calendar instance carries passenger bookings. Flip status to cancelled instead.'
            ], 400); // 400 Bad Request preserves critical audit histories
        }

        $departure->delete();

        return response()->json([
            'success' => true,
            'message' => 'Vacant departure slot removed successfully from the calendar engine.'
        ], 200);
    }
}
