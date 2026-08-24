<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class CustomerController extends Controller
{
    /**
     * Display a comprehensive paginated listing of all customer profiles for the admin grid.
     * Accessible via: GET /api/v1/admin/customers
     */
    public function index(Request $request): JsonResponse
    {
        $query = Customer::query();

        // 1. Fuzzy Search Filter matching against names, emails, or phone strings
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // 2. Geographic Country Filter
        if ($request->filled('country')) {
            $query->where('country', $request->query('country'));
        }

        // 3. Whitelisted Sorting Columns
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedColumns = ['created_at', 'first_name', 'last_name', 'email', 'country'];
        if (!in_array($sortBy, $allowedColumns)) { $sortBy = 'created_at'; }
        if (!in_array($sortOrder, ['asc', 'desc'])) { $sortOrder = 'desc'; }

        $query->orderBy($sortBy, $sortOrder);

        // 4. Execute pagination limits (Capped at 50 max for infrastructure security)
        $perPage = min((int) $request->query('per_page', 10), 50);
        $customers = $query->paginate($perPage);

        // 5. Transform collection to deliver full names cleanly to React data grids
        $transformedItems = collect($customers->items())->map(function ($customer) {
            return [
                'id' => $customer->id,
                'name' => trim($customer->first_name . ' ' . $customer->last_name),
                'email' => $customer->email,
                'phone' => $customer->phone,
                'country' => $customer->country,
                'created_at' => $customer->created_at->toDateTimeString(),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $customers->currentPage(),
                'last_page' => $customers->lastPage(),
                'per_page' => $customers->perPage(),
                'total' => $customers->total(),
            ]
        ], 200);
    }

        /**
     * Display the granular detail sheet and optimized historical record profile of a single customer.
     * Accessible via: GET /api/v1/admin/customers/{id}
     */
    public function show(int $id): JsonResponse
    {
        // 1. Eager load specific child payload fields to prevent memory bloat
        $customer = Customer::with([
            'bookings' => function ($q) {
                $q->select('id', 'customer_id', 'booking_reference', 'status', 'total_amount', 'currency', 'created_at')
                  ->orderBy('created_at', 'desc');
            },
            'customTripInquiries' => function ($q) {
                // Optimized Selection: Grab only the metrics required for the CRM dashboard view grid
                $q->select('id', 'customer_id', 'package_id', 'status', 'travel_date', 'traveller_count', 'budget', 'budget_currency', 'created_at')
                  ->with('package:id,title,slug')
                  ->orderBy('created_at', 'desc');
            }
        ])->find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer profile record not found.'
            ], 404);
        }

        // 2. CONCEPTUAL AUDITING UPGRADE: Calculate LTV directly from successfully cleared cash rules
        // This traverses down to the payments table via the preloaded booking relationships matrix safely
        $lifetimeValue = $customer->bookings->reduce(function ($carry, $booking) {
            // Find all completed payment rows attached to this explicit booking ledger item
            $clearedPaymentsSum = \App\Models\Payment::where('booking_id', $booking->id)
                ->where('status', 'completed')
                ->sum('amount');

            return bcadd($carry, (string)$clearedPaymentsSum, 2);
        }, '0.00');

        return response()->json([
            'success' => true,
            'data' => [
                'profile' => [
                    'id' => $customer->id,
                    'first_name' => $customer->first_name,
                    'last_name' => $customer->last_name,
                    'name' => trim($customer->first_name . ' ' . $customer->last_name),
                    'email' => $customer->email,
                    'phone' => $customer->phone,
                    'country' => $customer->country,
                    'address' => $customer->address,
                    'notes' => $customer->notes,
                    'created_at' => $customer->created_at->toDateTimeString(),
                ],
                'metrics' => [
                    'lifetime_value' => (float) $lifetimeValue, // String back-cast safely for JavaScript state float displays
                    'total_bookings_count' => $customer->bookings->count(),
                    'total_inquiries_count' => $customer->customTripInquiries->count(),
                ],
                'history' => [
                    'bookings' => $customer->bookings,
                    'custom_trip_inquiries' => $customer->customTripInquiries->map(function($inquiry) {
                        return [
                            'id' => $inquiry->id,
                            'status' => $inquiry->status,
                            'travel_date' => $inquiry->travel_date,
                            'traveller_count' => $inquiry->traveller_count,
                            'budget' => $inquiry->budget,
                            'budget_currency' => $inquiry->budget_currency,
                            'created_at' => $inquiry->created_at->toDateTimeString(),
                            'package_title' => $inquiry->package?->title ?? 'Custom Itinerary Design',
                        ];
                    })
                ]
            ]
        ], 200);
    }

    /**
     * Explicitly update customer file values or operator notation parameters.
     * Accessible via: PUT/PATCH /api/v1/admin/customers/{id}
     */
    public function update(Request $request, int $id): JsonResponse
    {
        $customer = Customer::find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer record not found.'
            ], 404);
        }

        $validator = Validator::make($request->all(), [
            'first_name' => 'required|string|max:50',
            'last_name' => 'required|string|max:50',
            'email' => 'required|email|max:100|unique:customers,email,' . $customer->id, // Ignores current row ID
            'phone' => 'required|string|max:30',
            'country' => 'required|string|max:100',
            'address' => 'nullable|string|max:255',
            'notes' => 'nullable|string|max:2000', // Internal CRM follow-up markers notes field
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Customer profile data validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $customer->update($validator->validated());

        return response()->json([
            'success' => true,
            'message' => 'Customer CRM profile updated successfully.',
            'data' => $customer
        ], 200);
    }
}
