<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Customer;
use App\Models\Package;
use App\Models\PackageDeparture;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class BookingController extends Controller
{
    /**
     * Display a paginated list of bookings.
     *
     * GET /api/v1/admin/bookings
     */
    public function index(Request $request): JsonResponse
    {
        $query = Booking::query()
            ->with([
                'customer:id,first_name,last_name,email,phone',
                'package:id,title,slug',
            ]);

        /*
        |--------------------------------------------------------------------------
        | Search
        |--------------------------------------------------------------------------
        */

        if ($request->filled('search')) {
            $search = trim($request->query('search'));

            $query->where(function ($q) use ($search) {
                $q->where(
                    'booking_reference',
                    'like',
                    "%{$search}%"
                )->orWhereHas('customer', function ($customerQuery) use ($search) {
                    $customerQuery
                        ->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                });
            });
        }

        /*
        |--------------------------------------------------------------------------
        | Status Filter
        |--------------------------------------------------------------------------
        */

        if ($request->filled('status')) {
            $query->where(
                'status',
                $request->query('status')
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Sorting
        |--------------------------------------------------------------------------
        */

        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = strtolower(
            $request->query('order', 'desc')
        );

        $allowedColumns = [
            'created_at',
            'booking_reference',
            'total_amount',
            'status',
            'traveller_count',
        ];

        if (!in_array($sortBy, $allowedColumns, true)) {
            $sortBy = 'created_at';
        }

        if (!in_array($sortOrder, ['asc', 'desc'], true)) {
            $sortOrder = 'desc';
        }

        $query->orderBy($sortBy, $sortOrder);

        /*
        |--------------------------------------------------------------------------
        | Pagination
        |--------------------------------------------------------------------------
        */

        $perPage = (int) $request->query('per_page', 10);

        $perPage = max(1, min($perPage, 50));

        $bookings = $query->paginate($perPage);

        /*
        |--------------------------------------------------------------------------
        | Response Transformation
        |--------------------------------------------------------------------------
        */

        $items = collect($bookings->items())
            ->map(function (Booking $booking) {
                return [
                    'id' => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'status' => $booking->status,
                    'traveller_count' => $booking->traveller_count,
                    'subtotal' => $booking->subtotal,
                    'discount_amount' => $booking->discount_amount,
                    'total_amount' => $booking->total_amount,
                    'currency' => $booking->currency,
                    'created_at' => $booking->created_at?->toDateTimeString(),

                    'customer' => $booking->customer
                        ? [
                            'id' => $booking->customer->id,
                            'name' => trim(
                                $booking->customer->first_name .
                                ' ' .
                                $booking->customer->last_name
                            ),
                            'email' => $booking->customer->email,
                            'phone' => $booking->customer->phone,
                        ]
                        : null,

                    'package' => $booking->package
                        ? [
                            'id' => $booking->package->id,
                            'title' => $booking->package->title,
                            'slug' => $booking->package->slug,
                        ]
                        : null,
                ];
            })
            ->values();

        return response()->json([
            'success' => true,
            'data' => $items,
            'meta' => [
                'current_page' => $bookings->currentPage(),
                'last_page' => $bookings->lastPage(),
                'per_page' => $bookings->perPage(),
                'total' => $bookings->total(),
            ],
        ]);
    }

    /**
     * Display a single booking with its related records.
     *
     * GET /api/v1/admin/bookings/{id}
     */
    public function show(int $id): JsonResponse
    {
        $booking = Booking::with([
            'customer',
            'package:id,title,slug,duration_days,duration_nights',
            'departure:id,package_id,start_date,end_date,max_travellers,status',
            'travellers',
            'payments',
        ])->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking record not found.',
            ], 404);
        }

        return response()->json([
            'success' => true,
            'data' => $booking,
        ]);
    }

    /**
     * Display payment history for a booking.
     *
     * GET /api/v1/admin/bookings/{id}/payments
     */
    public function payments(int $id): JsonResponse
    {
        $booking = Booking::with([
            'customer:id,first_name,last_name,email,phone',
            'package:id,title,slug',
        ])->find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking record not found.',
            ], 404);
        }

        $payments = $booking->payments()
            ->with([
                'verifiedBy:id,name,email,role',
                'manualPaymentDetail',
                'mediaAttachments.media',
            ])
            ->latest('created_at')
            ->get();

        $totalPaidAmount = (float) $payments->where('status', 'completed')->sum('amount');

        $paymentHistory = $payments->map(function ($payment) {
            $proofAttachment = $payment->mediaAttachments
                ->where('collection', 'payment_proof')
                ->first();

            return [
                'id'                     => $payment->id,
                'gateway'                => $payment->gateway,
                'payment_method'         => $payment->payment_method,
                'payment_reference'      => $payment->payment_reference,
                'gateway_transaction_id' => $payment->gateway_transaction_id,
                'amount'                 => (float) $payment->amount,
                'currency'               => $payment->currency,
                'gateway_amount'         => $payment->gateway_amount !== null ? (float) $payment->gateway_amount : null,
                'gateway_currency'       => $payment->gateway_currency,
                'exchange_rate'          => $payment->exchange_rate !== null ? (float) $payment->exchange_rate : null,
                'status'                 => $payment->status,
                'paid_at'                => $payment->paid_at?->toDateTimeString(),
                'verified_at'            => $payment->verified_at?->toDateTimeString(),
                'rejection_reason'       => $payment->rejection_reason,
                'verified_by'            => $payment->verifiedBy ? [
                    'id'    => $payment->verifiedBy->id,
                    'name'  => $payment->verifiedBy->name,
                    'email' => $payment->verifiedBy->email,
                    'role'  => $payment->verifiedBy->role,
                ] : null,
                'manual_payment_detail'  => $payment->manualPaymentDetail ? [
                    'transfer_reference' => $payment->manualPaymentDetail->transfer_reference,
                    'mtcn'               => $payment->manualPaymentDetail->mtcn,
                    'sender_full_name'   => $payment->manualPaymentDetail->sender_full_name,
                    'sender_country'     => $payment->manualPaymentDetail->sender_country,
                ] : null,
                'proof'                  => ($proofAttachment && $proofAttachment->media) ? [
                    'id'        => $proofAttachment->media->id,
                    'file_name' => $proofAttachment->media->file_name,
                    'url'       => $proofAttachment->media->url,
                ] : null,
                'created_at'             => $payment->created_at?->toDateTimeString(),
                'updated_at'             => $payment->updated_at?->toDateTimeString(),
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data'    => [
                'booking' => [
                    'id'                => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'status'            => $booking->status,
                    'total_amount'      => (float) $booking->total_amount,
                    'total_paid_amount' => $totalPaidAmount,
                    'is_fully_paid'     => $totalPaidAmount >= (float) $booking->total_amount,
                    'currency'          => $booking->currency,
                    'customer'          => $booking->customer ? [
                        'id'    => $booking->customer->id,
                        'name'  => trim($booking->customer->first_name . ' ' . $booking->customer->last_name),
                        'email' => $booking->customer->email,
                        'phone' => $booking->customer->phone,
                    ] : null,
                    'package'           => $booking->package ? [
                        'id'    => $booking->package->id,
                        'title' => $booking->package->title,
                        'slug'  => $booking->package->slug,
                    ] : null,
                ],
                'payment_count' => $paymentHistory->count(),
                'payments'      => $paymentHistory,
            ],
        ]);
    }

    /**
     * Create a booking manually from the Admin Panel.
     *
     * POST /api/v1/admin/bookings
     */
    public function store(Request $request): JsonResponse
    {
        $validator = Validator::make($request->all(), [
            /*
            |--------------------------------------------------------------------------
            | Customer
            |--------------------------------------------------------------------------
            */

            'customer.first_name' => [
                'required',
                'string',
                'max:50',
            ],

            'customer.last_name' => [
                'required',
                'string',
                'max:50',
            ],

            'customer.email' => [
                'required',
                'email',
                'max:100',
            ],

            'customer.phone' => [
                'required',
                'string',
                'max:30',
            ],

            'customer.country' => [
                'required',
                'string',
                'max:100',
            ],

            /*
            |--------------------------------------------------------------------------
            | Booking
            |--------------------------------------------------------------------------
            */

            'booking.package_id' => [
                'required',
                'integer',
                'exists:packages,id',
            ],

            'booking.package_departure_id' => [
                'nullable',
                'integer',
                'exists:package_departures,id',
            ],

            'booking.custom_start_date' => [
                'nullable',
                'date',
                'after_or_equal:today',
            ],

            'booking.currency' => [
                'required',
                'string',
                'size:3',
            ],

            'booking.special_requests' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'booking.status' => [
                'required',
                'string',
                'in:pending,awaiting_payment,confirmed,cancelled',
            ],

            /*
            |--------------------------------------------------------------------------
            | Travellers
            |--------------------------------------------------------------------------
            */

            'travellers' => [
                'required',
                'array',
                'min:1',
            ],

            'travellers.*.first_name' => [
                'required',
                'string',
                'max:50',
            ],

            'travellers.*.last_name' => [
                'required',
                'string',
                'max:50',
            ],

            'travellers.*.age' => [
                'required',
                'integer',
                'min:0',
                'max:120',
            ],

            'travellers.*.traveller_type' => [
                'required',
                'string',
                'in:adult,child',
            ],

            'travellers.*.gender' => [
                'required',
                'string',
                'in:male,female,other,prefer_not_to_say',
            ],

            'travellers.*.nationality' => [
                'required',
                'string',
                'max:100',
            ],

            'travellers.*.passport_number' => [
                'nullable',
                'string',
                'max:50',
            ],

            'travellers.*.visa_required' => [
                'required',
                'boolean',
            ],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error.',
                'errors' => $validator->errors(),
            ], 422);
        }

        return DB::transaction(function () use ($request) {
            $customerPayload = $request->input('customer');
            $bookingPayload = $request->input('booking');
            $travellersPayload = $request->input('travellers');

            $totalTravellers = count($travellersPayload);

            /*
            |--------------------------------------------------------------------------
            | Traveller Type Counts
            |--------------------------------------------------------------------------
            */

            $adultCount = collect($travellersPayload)
                ->where('traveller_type', 'adult')
                ->count();

            $childCount = collect($travellersPayload)
                ->where('traveller_type', 'child')
                ->count();

            /*
            |--------------------------------------------------------------------------
            | Load Package
            |--------------------------------------------------------------------------
            |
            | Only active packages can be booked.
            |
            */

            $package = Package::with([
                'pricings',
                'offers',
            ])
                ->where('id', $bookingPayload['package_id'])
                ->where('status', 'active')
                ->first();

            if (!$package) {
                return response()->json([
                    'success' => false,
                    'message' => 'The selected package is not available for booking.',
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | Departure Validation + Capacity Lock
            |--------------------------------------------------------------------------
            */

            $departure = null;

            if (!empty($bookingPayload['package_departure_id'])) {
                $departure = PackageDeparture::query()
                    ->where('id', $bookingPayload['package_departure_id'])
                    ->where('package_id', $package->id)
                    ->lockForUpdate()
                    ->first();

                if (!$departure) {
                    return response()->json([
                        'success' => false,
                        'message' =>
                            'The selected departure does not belong to the selected package.',
                    ], 422);
                }

                if ($departure->status !== 'scheduled') {
                    return response()->json([
                        'success' => false,
                        'message' =>
                            'The selected departure is not available for booking.',
                    ], 422);
                }

                if ($departure->start_date < today()) {
                    return response()->json([
                        'success' => false,
                        'message' =>
                            'The selected departure date has already passed.',
                    ], 422);
                }

                /*
                |--------------------------------------------------------------------------
                | Confirmed Traveller Count
                |--------------------------------------------------------------------------
                */

                $confirmedSeatsCount = $departure->bookings()
                    ->where('status', 'confirmed')
                    ->withCount('travellers')
                    ->get()
                    ->sum('travellers_count');

                $availableSeats = max(
                    0,
                    $departure->max_travellers - $confirmedSeatsCount
                );

                if ($totalTravellers > $availableSeats) {
                    return response()->json([
                        'success' => false,
                        'message' =>
                            "Capacity exceeded. Only {$availableSeats} seats remaining for this departure.",
                    ], 422);
                }
            } elseif (empty($bookingPayload['custom_start_date'])) {
                return response()->json([
                    'success' => false,
                    'message' =>
                        'A departure or custom start date is required.',
                ], 422);
            }

            /*
            |--------------------------------------------------------------------------
            | Pricing Calculation
            |--------------------------------------------------------------------------
            |
            | Adult tiers use adult count.
            | Child tiers use child count.
            |
            */

            $subtotal = '0.00';

            foreach ($travellersPayload as $traveller) {
                $travellerType = $traveller['traveller_type'];

                $groupSize = $travellerType === 'adult'
                    ? $adultCount
                    : $childCount;

                $pricingRow = $package->pricings
                    ->where('traveller_type', $travellerType)
                    ->where('status', true)
                    ->where(
                        'min_travellers',
                        '<=',
                        $groupSize
                    )
                    ->filter(function ($row) use ($groupSize) {
                        return is_null($row->max_travellers)
                            || $row->max_travellers >= $groupSize;
                    })
                    ->sortByDesc('min_travellers')
                    ->first();

                if (!$pricingRow) {
                    return response()->json([
                        'success' => false,
                        'message' =>
                            "Pricing matrix error. No matching {$travellerType} pricing tier was found for group size {$groupSize}.",
                    ], 422);
                }

                $subtotal = bcadd(
                    $subtotal,
                    (string) $pricingRow->price_per_person,
                    2
                );
            }

            /*
            |--------------------------------------------------------------------------
            | Active Offer
            |--------------------------------------------------------------------------
            */

            $discountAmount = '0.00';

            $today = today()->toDateString();

            $activeOffer = $package->offers
                ->where('status', true)
                ->filter(function ($offer) use ($today) {
                    $started =
                        is_null($offer->start_date)
                        || $offer->start_date <= $today;

                    $notExpired =
                        is_null($offer->end_date)
                        || $offer->end_date >= $today;

                    return $started && $notExpired;
                })
                ->sortByDesc('discount_value')
                ->first();

            if ($activeOffer) {
                if ($activeOffer->discount_type === 'percentage') {
                    $rawDiscount = bcmul(
                        $subtotal,
                        (string) $activeOffer->discount_value,
                        4
                    );

                    $discountAmount = bcdiv(
                        $rawDiscount,
                        '100.00',
                        2
                    );
                } elseif ($activeOffer->discount_type === 'fixed') {
                    $discountAmount = (string) $activeOffer->discount_value;
                }

                /*
                |--------------------------------------------------------------------------
                | Never Allow Discount > Subtotal
                |--------------------------------------------------------------------------
                */

                if (bccomp($discountAmount, $subtotal, 2) === 1) {
                    $discountAmount = $subtotal;
                }
            }

            /*
            |--------------------------------------------------------------------------
            | Final Total
            |--------------------------------------------------------------------------
            */

            $totalAmount = bcsub(
                $subtotal,
                $discountAmount,
                2
            );

            if (bccomp($totalAmount, '0.00', 2) === -1) {
                $totalAmount = '0.00';
            }

            /*
            |--------------------------------------------------------------------------
            | Customer
            |--------------------------------------------------------------------------
            */

            $customer = Customer::updateOrCreate(
                [
                    'email' => strtolower(
                        trim($customerPayload['email'])
                    ),
                ],
                [
                    'first_name' =>
                        $customerPayload['first_name'],

                    'last_name' =>
                        $customerPayload['last_name'],

                    'phone' =>
                        $customerPayload['phone'],

                    'country' =>
                        $customerPayload['country'],
                ]
            );

            /*
            |--------------------------------------------------------------------------
            | Booking Reference
            |--------------------------------------------------------------------------
            */

            do {
                $bookingReference =
                    'TNP-' .
                    now()->format('Ymd') .
                    '-' .
                    strtoupper(Str::random(6));
            } while (
                Booking::where(
                    'booking_reference',
                    $bookingReference
                )->exists()
            );

            /*
            |--------------------------------------------------------------------------
            | Create Booking
            |--------------------------------------------------------------------------
            */

            $booking = Booking::create([
                'customer_id' => $customer->id,

                'package_id' => $package->id,

                'package_departure_id' =>
                    $departure?->id,

                'custom_start_date' =>
                    $departure
                        ? null
                        : $bookingPayload['custom_start_date'],

                'booking_reference' =>
                    $bookingReference,

                'status' =>
                    $bookingPayload['status'],

                'traveller_count' =>
                    $totalTravellers,

                'subtotal' =>
                    $subtotal,

                'discount_amount' =>
                    $discountAmount,

                'total_amount' =>
                    $totalAmount,

                'currency' =>
                    strtoupper(
                        $bookingPayload['currency']
                    ),

                'special_requests' =>
                    $bookingPayload['special_requests'] ?? null,
            ]);

            /*
            |--------------------------------------------------------------------------
            | Create Travellers
            |--------------------------------------------------------------------------
            */

            foreach ($travellersPayload as $traveller) {
                $booking->travellers()->create([
                    'first_name' =>
                        $traveller['first_name'],

                    'last_name' =>
                        $traveller['last_name'],

                    'age' =>
                        $traveller['age'],

                    'traveller_type' =>
                        $traveller['traveller_type'],

                    'gender' =>
                        $traveller['gender'],

                    'nationality' =>
                        $traveller['nationality'],

                    'passport_number' =>
                        $traveller['passport_number'] ?? null,

                    'visa_required' =>
                        (bool) $traveller['visa_required'],
                ]);
            }

            /*
            |--------------------------------------------------------------------------
            | Log Booking Creation
            |--------------------------------------------------------------------------
            */

            Log::info(
                "Booking [{$booking->booking_reference}] created by Admin ID [{$request->user()->id}]."
            );

            /*
            |--------------------------------------------------------------------------
            | Response
            |--------------------------------------------------------------------------
            */

            return response()->json([
                'success' => true,
                'message' =>
                    'Administrative booking registered and calculated successfully.',

                'data' => [
                    'id' =>
                        $booking->id,

                    'booking_reference' =>
                        $booking->booking_reference,

                    'status' =>
                        $booking->status,

                    'traveller_count' =>
                        $booking->traveller_count,

                    'subtotal' =>
                        (float) $booking->subtotal,

                    'discount_amount' =>
                        (float) $booking->discount_amount,

                    'total_amount' =>
                        (float) $booking->total_amount,

                    'currency' =>
                        $booking->currency,
                ],
            ], 201);
        });
    }

    /**
     * Update the booking lifecycle status.
     *
     * PATCH /api/v1/admin/bookings/{id}/status
     */
    public function updateStatus(Request $request, int $id): JsonResponse {
        $booking = Booking::find($id);

        if (!$booking) {
            return response()->json([
                'success' => false,
                'message' => 'Booking record not found.',
            ], 404);
        }

        $validator = Validator::make(
            $request->all(),
            [
                'status' => [
                    'required',
                    'string',
                    'in:pending,awaiting_payment,confirmed,cancelled',
                ],
            ]
        );

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Status validation failed.',
                'errors' => $validator->errors(),
            ], 422);
        }

        $currentStatus = $booking->status;
        $newStatus = $request->input('status');

        /*
        |--------------------------------------------------------------------------
        | No-op
        |--------------------------------------------------------------------------
        */

        if ($currentStatus === $newStatus) {
            return response()->json([
                'success' => true,
                'message' =>
                    "Booking status is already {$newStatus}.",
                'data' => [
                    'id' => $booking->id,
                    'booking_reference' =>
                        $booking->booking_reference,
                    'status' => $booking->status,
                ],
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Booking State Machine
        |--------------------------------------------------------------------------
        */

        $allowedTransitions = [
            'pending' => [
                'awaiting_payment',
                'confirmed',
                'cancelled',
            ],

            'awaiting_payment' => [
                'confirmed',
                'cancelled',
            ],

            'confirmed' => [
                'cancelled',
            ],

            'cancelled' => [],
        ];

        if (
            !in_array(
                $newStatus,
                $allowedTransitions[$currentStatus] ?? [],
                true
            )
        ) {
            return response()->json([
                'success' => false,
                'message' =>
                    "Invalid booking status transition from [{$currentStatus}] to [{$newStatus}].",
            ], 422);
        }

        /*
        |--------------------------------------------------------------------------
        | Update
        |--------------------------------------------------------------------------
        */

        $booking->update(['status' => $newStatus]);

        /*
        |--------------------------------------------------------------------------
        | Audit Log
        |--------------------------------------------------------------------------
        */

        Log::info(
            "Booking [{$booking->booking_reference}] changed status from [{$currentStatus}] to [{$newStatus}] by Admin ID [{$request->user()->id}]."
        );

        return response()->json([
            'success' => true,
            'message' =>
                "Booking status updated successfully from {$currentStatus} to {$newStatus}.",

            'data' => [
                'id' => $booking->id,
                'booking_reference' => $booking->booking_reference,
                'status' => $booking->status,
            ],
        ]);
    }
}