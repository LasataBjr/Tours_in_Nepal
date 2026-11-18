<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Payment;
use App\Models\Customer;
use App\Models\Package;
use App\Models\PackageDeparture;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB; //Fro Query Builder
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    /**
     * Process public guest checkouts, evaluate authoritative pricing, and generate pending invoices.
     * Accessible via: POST /api/v1/bookings
     */
    public function store(Request $request): JsonResponse
    {
        // Enforce strict type validation on the nested multi-layer JSON payload from React
        $validator = Validator::make($request->all(), [
            // Master Customer Profile Details
            'customer.first_name' => 'required|string|max:50',
            'customer.last_name' => 'required|string|max:50',
            'customer.email' => 'required|email|max:100',
            'customer.phone' => 'required|string|max:30',
            'customer.country' => 'required|string|max:100',

            // Booking Core Parameters
            'booking.package_id' => 'required|integer|exists:packages,id',
            'booking.package_departure_id' => 'nullable|integer|exists:package_departures,id',
            'booking.custom_start_date' => 'nullable|date|after_or_equal:today',
            'booking.currency' => 'required|string|size:3',
            'booking.special_requests' => 'nullable|string|max:1000',

            // Passenger Manifest Sheets List Array
            'travellers' => 'required|array|min:1|max:100',
            'travellers.*.first_name' => 'required|string|max:50',
            'travellers.*.last_name' => 'required|string|max:50',
            'travellers.*.age' => 'required|integer|min:0|max:120',
            'travellers.*.traveller_type' => 'required|string|in:adult,child',
            'travellers.*.gender' => 'required|string|in:male,female,other,prefer_not_to_say',
            'travellers.*.nationality' => 'required|string|max:100',
            'travellers.*.passport_number' => 'nullable|string|max:100',
            'travellers.*.visa_required' => 'required|boolean',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Transactional payload validation failed.',
                'errors' => $validator->errors()
            ], 422);
        }

        $bookingData = $request->input('booking');

        if (
            empty($bookingData['package_departure_id']) &&
            empty($bookingData['custom_start_date'])
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Please select a departure date or provide a custom start date.',
            ], 422);
        }

        if (
            !empty($bookingData['package_departure_id']) &&
            !empty($bookingData['custom_start_date'])
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Please select either a scheduled departure or a custom start date, not both.',
            ], 422);
        }

        // Open a secure database transaction to process calculations and handle multi-table writing
        return DB::transaction(function () use ($request) {
            
            $customerPayload = $request->input('customer');
            $bookingPayload = $request->input('booking');
            $travellersPayload = $request->input('travellers');

            // --- BUSINESS RULE STEP A: COMPUTE TRAVELLER QUANTITIES ---
            $totalTravellers = count($travellersPayload);
            $adultCount = collect($travellersPayload)->where('traveller_type', 'adult')->count();
            $childCount = collect($travellersPayload)->where('traveller_type', 'child')->count();

            // --- BUSINESS RULE STEP B: COHESIVE AVAILABILITY CHECKS ---
            // If checking out for a fixed departure date, verify remaining capacity bounds
            if (!empty($bookingPayload['package_departure_id'])) {
                $departure = PackageDeparture::findOrFail($bookingPayload['package_departure_id']);
                
                // Real-time calculation: Total capacity minus already confirmed seats
                $confirmedSeatsCount = $departure->bookings()
                    ->where('status', 'confirmed')
                    ->withCount('travellers')
                    ->get()
                    ->sum('travellers_count');

                $availableSeats = max(0, $departure->max_travellers - $confirmedSeatsCount);

                if ($totalTravellers > $availableSeats) {
                    return response()->json([
                        'success' => false,
                        'message' => "Checkout blocked. Only {$availableSeats} seats are available for this departure date."
                    ], 400);
                }
            }

            // --- BUSINESS RULE STEP C: AUTHORITATIVE PRICE MATRIX RECONCILIATION ---
            $package = Package::with('pricings', 'offers')->findOrFail($bookingPayload['package_id']);

            // Initialize subtotal as a fixed base-10 string
            $subtotal = '0.00'; 

            foreach ($travellersPayload as $traveller) {
                $pricingRow = $package->pricings
                    ->where('traveller_type', $traveller['traveller_type'])
                    ->where('min_travellers', '<=', $totalTravellers)
                    ->filter(function ($row) use ($totalTravellers) {
                        return is_null($row->max_travellers) || $row->max_travellers >= $totalTravellers;
                    })
                    ->first();

                if (!$pricingRow) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Pricing configuration error. No valid price bracket found for this group size.'
                    ], 400);
                }

                // Explicitly add numbers using bcadd(value1, value2, decimal_places)
                // This treats numbers as precise text strings, bypassing native float rounding bugs
                $subtotal = bcadd($subtotal, (string) $pricingRow->price_per_person, 2);
            }

            // --- BUSINESS RULE STEP D: RECONCILE CAMPAIGN OFFERS ---
            $discountAmount = 0.00;
            $activeOffer = $package->offers->where('status', true)->first(); // Look up active campaign hooks

            if ($activeOffer) {
                if ($activeOffer->discount_type === 'percentage') {
                    // Math rule: (Subtotal * DiscountValue) / 100
                    $rawPercentageProduct = bcmul($subtotal, (string) $activeOffer->discount_value, 4);
                    $discountAmount = bcdiv($rawPercentageProduct, '100.00', 2);
                } elseif ($activeOffer->discount_type === 'fixed') {
                    $discountAmount = (string) $activeOffer->discount_value;
                }
            }

            // Compute total_amount safely: subtotal - discount_amount
            $totalAmount = bcsub($subtotal, $discountAmount, 2);

            // Defensive check: Ensure total_amount is not negative (e.g., if a fixed discount exceeded subtotal)
            if (bccomp($totalAmount, '0.00', 2) === -1) {
                $totalAmount = '0.00';
            }
            
            // --- BUSINESS RULE STEP E: EXECUTE WRITING PIPELINE ---
            // 1. Upsert Customer details to avoid duplication anomalies
            $customer = Customer::updateOrCreate(
                ['email' => $customerPayload['email']],
                [
                    'first_name' => $customerPayload['first_name'],
                    'last_name' => $customerPayload['last_name'],
                    'phone' => $customerPayload['phone'],
                    'country' => $customerPayload['country'],
                ]
            );

            // Generate an internal unique tracking identifier string
            $bookingReference = 'TNP-' . date('Ymd') . '-' . strtoupper(Str::random(6));

            // Mount the Master Booking record row in a pending state
            $booking = Booking::create([
                'customer_id' => $customer->id,
                'package_id' => $package->id,
                'package_departure_id' => $bookingPayload['package_departure_id'] ?? null,
                'custom_start_date' => empty($bookingPayload['package_departure_id']) ? $bookingPayload['custom_start_date'] : null,
                'booking_reference' => $bookingReference,
                'status' => 'pending', // Awaiting payment verification callback processing loops
                'traveller_count' => $totalTravellers,
                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'total_amount' => $totalAmount,
                'currency' => strtoupper($bookingPayload['currency']),
                'special_requests' => $bookingPayload['special_requests'] ?? null,
            ]);

            // Populate the sub-tier passenger manifest collection lines
            foreach ($travellersPayload as $traveller) {
                $booking->travellers()->create([
                    'first_name' => $traveller['first_name'],
                    'last_name' => $traveller['last_name'],
                    'age' => $traveller['age'],
                    'traveller_type' => $traveller['traveller_type'],
                    'gender' => $traveller['gender'],
                    'nationality' => $traveller['nationality'],
                    'passport_number' => $traveller['passport_number'] ?? null,
                    'visa_required' => filter_var($traveller['visa_required'], FILTER_VALIDATE_BOOLEAN),
                ]);
            }

            // Hand the pristine checkout ledger block back to your React application interface
            return response()->json([
                'success' => true,
                'message' => 'Booking initialized successfully. Complete transaction via our payment gateways.',
                'data' => [
                    'booking_id' => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'subtotal' => $booking->subtotal,
                    'discount_amount' => $booking->discount_amount,
                    'total_amount' => $booking->total_amount,
                    'currency' => $booking->currency,
                ]
            ], 201);
        });
    }

    /**
     * Retrieve booking details for payment retry.
     *
     * GET /api/v1/bookings/{bookingReference}/payment
     */
    public function paymentDetails(string $bookingReference): JsonResponse
    {
        $booking = Booking::with([
            'package:id,title,slug',
        ])
            ->where('booking_reference', $bookingReference)
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found.',
            ], 404);
        }

        if (!in_array($booking->status, ['pending', 'awaiting_payment'], true)) {
            return response()->json([
                'success' => false,
                'message' => 'This booking is not eligible for payment.',
            ], 422);
        }

        // Never allow another payment attempt if the booking is already paid.
        $hasCompletedPayment = $booking->payments()
            ->where('status', 'completed')
            ->exists();

        if ($hasCompletedPayment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment has already been completed for this booking.',
            ], 422);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'booking_reference' => $booking->booking_reference,
                'booking_status' => $booking->status,
                'total_amount' => (float) $booking->total_amount,
                'currency' => $booking->currency,
                'package' => $booking->package ? [
                    'title' => $booking->package->title,
                    'slug' => $booking->package->slug,
                ] : null,
            ],
        ]);
    }

    /**
     * Retrieve verified booking and payment details after checkout.
     *
     * GET /api/v1/bookings/{bookingReference}/confirmation
     */
    public function paymentConfirmation(Request $request, string $bookingReference ): JsonResponse {
        $validator = Validator::make($request->all(), [
            'payment_reference' => 'required|string|max:100',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Payment reference is required.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $booking = Booking::with('package:id,title,slug')
            ->where('booking_reference', $bookingReference)
            ->first();

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking not found.',
            ], 404);
        }

        // The payment must belong to this booking and be completed.
        $payment = Payment::where('booking_id', $booking->id)
            ->where('payment_reference', $request->input('payment_reference'))
            ->where('status', 'completed')
            ->first();

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'No completed payment was found for this booking.',
            ], 404);
        }

        // Do not show a successful confirmation if booking state is inconsistent.
        if ($booking->status !== 'confirmed') {
            Log::warning('Completed payment found but booking is not confirmed.', [
                'booking_reference' => $booking->booking_reference,
                'payment_reference' => $payment->payment_reference,
                'booking_status' => $booking->status,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Payment was received, but booking confirmation is being reconciled.',
            ], 409);
        }

        return response()->json([
            'success' => true,
            'data' => [
                'booking' => [
                    'booking_reference' => $booking->booking_reference,
                    'status' => $booking->status,
                    'total_amount' => (float) $booking->total_amount,
                    'currency' => $booking->currency,
                    'package' => $booking->package ? [
                        'title' => $booking->package->title,
                        'slug' => $booking->package->slug,
                    ] : null,
                ],
                'payment' => [
                    'payment_reference' => $payment->payment_reference,
                    'gateway' => $payment->gateway,
                    'status' => $payment->status,
                    'amount' => (float) $payment->amount,
                    'currency' => $payment->currency,
                    'gateway_amount' => (float) $payment->gateway_amount,
                    'gateway_currency' => $payment->gateway_currency,
                    'gateway_transaction_id' => $payment->gateway_transaction_id,
                    'paid_at' => $payment->paid_at,
                ],
            ],
        ]);
    }
}
