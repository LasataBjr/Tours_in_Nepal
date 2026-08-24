<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\CustomTripInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;

class CustomTripInquiryController extends Controller
{
    /**
     * Display a comprehensive paginated listing of all custom travel inquiries.
     * Accessible via: GET /api/v1/admin/custom-trip-inquiries
     */
    public function index(Request $request): JsonResponse
    {
        $query = CustomTripInquiry::query()
            ->with([
                'customer:id,first_name,last_name,email,phone,country',
                'package:id,title,slug'
            ]);

        // 1. Fuzzy Search matching against customer metadata keys
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->whereHas('customer', function ($sub) use ($search) {
                $sub->where('first_name', 'like', "%{$search}%")
                    ->orWhere('last_name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // 2. State machine status lane filtering (new, processing, closed)
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        $perPage = min((int) $request->query('per_page', 10), 50);
        $inquiries = $query->orderBy('created_at', 'desc')->paginate($perPage);

        $transformedItems = collect($inquiries->items())->map(function ($inquiry) {
            return [
                'id' => $inquiry->id,
                'status' => $inquiry->status,
                'travel_date' => $inquiry->travel_date,
                'flexible_date' => (bool) $inquiry->flexible_date,
                'traveller_count' => (int) $inquiry->traveller_count,
                'budget' => $inquiry->budget,
                'budget_currency' => $inquiry->budget_currency,
                'created_at' => $inquiry->created_at->toDateTimeString(),
                'customer' => $inquiry->customer ? [
                    'id' => $inquiry->customer->id,
                    'name' => trim($inquiry->customer->first_name . ' ' . $inquiry->customer->last_name),
                    'email' => $inquiry->customer->email,
                    'phone' => $inquiry->customer->phone,
                    'country' => $inquiry->customer->country,
                ] : null,
                'base_package' => $inquiry->package ? [
                    'id' => $inquiry->package->id,
                    'title' => $package_title = $inquiry->package->title,
                    'slug' => $inquiry->package->slug,
                ] : null,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $inquiries->currentPage(),
                'last_page' => $inquiries->lastPage(),
                'per_page' => $inquiries->perPage(),
                'total' => $inquiries->total(),
            ]
        ], 200);
    }

    /**
     * Display the granular message contents and internal logs of a single sales lead.
     * Accessible via: GET /api/v1/admin/custom-trip-inquiries/{id}
     */
    public function show(int $id): JsonResponse
    {
        $inquiry = CustomTripInquiry::with(['customer', 'package'])->find($id);

        if (!$inquiry) {
            return response()->json(['success' => false, 'message' => 'Custom trip inquiry file not found.'], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $inquiry
        ], 200);
    }

    /**
     * Append internal operator comments and progress flags onto a lead file.
     * Accessible via: PATCH /api/v1/admin/custom-trip-inquiries/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $inquiry = CustomTripInquiry::find($id);

        if (!$inquiry) {
            return response()->json(['success' => false, 'message' => 'Inquiry record not found.'], 404);
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:new,processing,contacted,closed',
            'admin_notes' => 'nullable|string|max:5000',
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Validation failed.', 'errors' => $validator->errors()], 422);
        }

        $inquiry->update($validator->validated());

        Log::info("CRM Custom Lead ID [{$inquiry->id}] adjusted to [{$inquiry->status}] by operator Admin ID [{$request->user()->id}].");

        return response()->json([
            'success' => true,
            'message' => 'CRM lead parameters adjusted successfully.',
            'data' => $inquiry
        ], 200);
    }
}
