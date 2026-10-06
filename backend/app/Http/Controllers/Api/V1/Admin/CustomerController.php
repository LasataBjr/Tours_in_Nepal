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

        // Fuzzy Search Filter matching against names, emails, or phone strings
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%")
                  ->orWhere('phone', 'like', "%{$search}%");
            });
        }

        // Geographic Country Filter
        if ($request->filled('country')) {
            $query->where('country', $request->query('country'));
        }

        // Whitelisted Sorting Columns
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedColumns = ['created_at', 'first_name', 'last_name', 'email', 'country'];
        if (!in_array($sortBy, $allowedColumns)) { $sortBy = 'created_at'; }
        if (!in_array($sortOrder, ['asc', 'desc'])) { $sortOrder = 'desc'; }

        $query->orderBy($sortBy, $sortOrder);

        // Execute pagination limits (Capped at 50 max for infrastructure security)
        $perPage = min((int) $request->query('per_page', 10), 50);
        $customers = $query->paginate($perPage);

        // Transform collection to deliver full names cleanly to React data grids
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
        // Eager load specific child payload fields to prevent memory bloat, including the new payments bridge lane
        $customer = Customer::with([
            'bookings' => function ($q) {
                $q->select('id', 'customer_id', 'booking_reference', 'status', 'total_amount', 'currency', 'created_at')
                    ->with('travellers:id,booking_id')
                    ->orderBy('created_at', 'desc');
            },
            'customTripInquiries' => function ($q) {
                // Optimized Selection: Grab only the metrics required for the CRM dashboard view grid
                $q->select('id', 'customer_id', 'package_id', 'status', 'travel_date', 'traveller_count', 'budget', 'budget_currency', 'created_at')
                  ->with('package:id,title,slug')
                  ->orderBy('created_at', 'desc');
            },
            'payments' // Preloads our high-speed hasManyThrough relation
        ])->find($id);

        if (!$customer) {
            return response()->json([
                'success' => false,
                'message' => 'Customer profile record not found.'
            ], 404);
        }

        $totalTravellers = $customer->bookings
                            ->sum(fn ($booking) => $booking->travellers->count());

        $bookingValue = '0.00';
        $paidAmount = '0.00';

        // CONCEPTUAL AUDITING UPGRADE: Calculate LTV directly from successfully cleared cash rules
        // CALCULATION PASS A: Sum up total signed booking invoices (excluding cancelled ones)
        foreach ($customer->bookings as $booking) {
            if ($booking->status !== 'cancelled') {
                $bookingValue = bcadd($bookingValue, (string) $booking->total_amount, 2);
            }
        }

        // CALCULATION PASS B: Sum up actual captured revenue receipts from completed payments
        foreach ($customer->payments as $payment) {
            if ($payment->status === 'completed') {
                $paidAmount = bcadd($paidAmount, (string) $payment->amount, 2);
            }
        }

        // CALCULATION PASS C: Calculate outstanding balances cleanly
        $outstandingAmount = bcsub($bookingValue, $paidAmount, 2);
        if (bccomp($outstandingAmount, '0.00', 2) === -1) { 
            $outstandingAmount = '0.00'; 
        }

        return response()->json([
            'success' => true,
            'data' => [
                'profile' => [
                    'id' => $customer->id,
                    'name' => trim($customer->first_name . ' ' . $customer->last_name),
                    'email' => $customer->email,
                    'phone' => $customer->phone,
                    'country' => $customer->country,
                    'address' => $customer->address,
                    'notes' => $customer->notes,
                    'created_at' => $customer->created_at->toDateTimeString(),
                ],
                // RECONCILED ADVANCED INTUITIVE FINANCIAL WIDGET MATRIX
                'metrics' => [
                    'booking_value' => (float) $bookingValue,
                    'paid_amount' => (float) $paidAmount,
                    'outstanding_amount' => (float) $outstandingAmount,
                    'total_bookings_count' => $customer->bookings->count(),
                    'total_travellers' => $totalTravellers,
                    'total_payments_count' => $customer->payments->count(),
                ],
                'history' => [
                    'bookings' => $customer->bookings,
                    'payments' => $customer->payments->map(fn($p) => [
                        'id' => $p->id,
                        'payment_reference' => $p->payment_reference,
                        'gateway' => $p->gateway,
                        'amount' => (float) $p->amount,
                        'currency' => $p->currency,
                        'status' => $p->status,
                        'paid_at' => $p->paid_at ? $p->paid_at->toDateTimeString() : null,
                    ]),
                    'custom_trip_inquiries' => $customer->customTripInquiries->map(fn($i) => [
                        'id' => $i->id,
                        'status' => $i->status,
                        'travel_date' => $i->travel_date,
                        'budget' => $i->budget,
                        'package_title' => $i->package?->title ?? 'Custom Itinerary Design',
                    ])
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
