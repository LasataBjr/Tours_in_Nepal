<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Validator;
use App\Services\Payments\ManualPaymentVerificationService;
use InvalidArgumentException;
use Throwable;

class PaymentController extends Controller
{
    public function __construct(
        protected ManualPaymentVerificationService $manualPaymentVerificationService,
    ) {
    }

    /**
     * Display a comprehensive paginated listing of all payment attempts for the admin audit grid.
     * Accessible via: GET /api/v1/admin/payments
     */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'from_date' => ['nullable', 'date'],
            'to_date' => ['nullable', 'date', 'after_or_equal:from_date'],
        ]);

        // Sanitize and validate inputs early
        $search = trim((string) $request->query('search'));
        $gateway = strtolower(trim((string) $request->query('gateway')));
        $paymentMethod = strtolower(trim((string) $request->query('payment_method')));
        $status = strtolower(trim((string) $request->query('status')));
        $bookingReference = trim((string) $request->query('booking_reference'));
        $fromDate = $request->query('from_date');
        $toDate = $request->query('to_date');

        // Setup base query with optimized relation selection
        $query = Payment::query()
            ->with([
                'booking:id,booking_reference,customer_id,status',
                'booking.customer:id,first_name,last_name,email',
                'verifiedBy:id,name,email',
            ]);

        // Apply global search filter
        $query->when($search !== '', function ($q) use ($search) {
            $q->where(function ($sub) use ($search) {
                $sub->where('payment_reference', 'like', "%{$search}%")
                    ->orWhere('gateway_transaction_id', 'like', "%{$search}%")
                    ->orWhereHas('booking', fn ($bq) => $bq->where('booking_reference', 'like', "%{$search}%"))
                    ->orWhereHas('booking.customer', function ($cq) use ($search) {
                        $cq->where('first_name', 'like', "%{$search}%")
                        ->orWhere('last_name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%");
                    });
            });
        });

        // Apply field-specific filters
        $query->when($gateway !== '', fn ($q) => $q->where('gateway', $gateway))
            ->when($paymentMethod !== '', fn ($q) => $q->where('payment_method', $paymentMethod))
            ->when($status !== '', fn ($q) => $q->where('status', $status))
            ->when($bookingReference !== '', function ($q) use ($bookingReference) {
                $q->whereHas('booking', fn ($bq) => $bq->where('booking_reference', 'like', "%{$bookingReference}%"));
            })
            ->when($fromDate, fn ($q) => $q->whereDate('created_at', '>=', $fromDate))
            ->when($toDate, fn ($q) => $q->whereDate('created_at', '<=', $toDate));

        // Sorting parameters
        $allowedSorts = ['created_at', 'amount', 'status', 'gateway', 'payment_method', 'paid_at'];
        $sortBy = in_array($request->query('sort_by'), $allowedSorts, true) ? $request->query('sort_by') : 'created_at';
        $sortOrder = strtolower($request->query('order')) === 'asc' ? 'asc' : 'desc';

        $payments = $query->orderBy($sortBy, $sortOrder)
            ->paginate(max(1, min((int) $request->query('per_page', 10), 50)));

        // Transform collection
        $transformedItems = collect($payments->items())->map(function (Payment $payment) {
            $customer = $payment->booking?->customer;

            return [
                'id'                     => $payment->id,
                'payment_reference'      => $payment->payment_reference,
                'gateway_transaction_id' => $payment->gateway_transaction_id,
                'gateway'                => $payment->gateway,
                'payment_method'         => $payment->payment_method,
                'amount'                 => (float) $payment->amount,
                'currency'               => $payment->currency,
                'gateway_amount'         => $payment->gateway_amount !== null ? (float) $payment->gateway_amount : null,
                'gateway_currency'       => $payment->gateway_currency,
                'exchange_rate'          => $payment->exchange_rate !== null ? (float) $payment->exchange_rate : null,
                'status'                 => $payment->status,
                'paid_at'                => $payment->paid_at?->toDateTimeString(),
                'verified_at'            => $payment->verified_at?->toDateTimeString(),
                'verified_by'            => $payment->verifiedBy ? [
                    'id'    => $payment->verifiedBy->id,
                    'name'  => $payment->verifiedBy->name,
                    'email' => $payment->verifiedBy->email,
                ] : null,
                'rejection_reason'       => $payment->rejection_reason,
                'created_at'             => $payment->created_at?->toDateTimeString(),
                'booking'                => $payment->booking ? [
                    'id'                => $payment->booking->id,
                    'booking_reference' => $payment->booking->booking_reference,
                    'status'            => $payment->booking->status,
                ] : null,
                'customer'               => $customer ? [
                    'id'    => $customer->id,
                    'name'  => trim("{$customer->first_name} {$customer->last_name}"),
                    'email' => $customer->email,
                ] : null,
            ];
        })->values();

        return response()->json([
            'success' => true,
            'data'    => $transformedItems,
            'meta'    => [
                'current_page' => $payments->currentPage(),
                'last_page'    => $payments->lastPage(),
                'per_page'     => $payments->perPage(),
                'total'        => $payments->total(),
            ],
        ], 200);
    }

    /**
     * Display the granular details and raw bank responses of a single ledger entry with clean transformations.
     * Accessible via: GET /api/v1/admin/payments/{id}
     */
    public function show(int $id): JsonResponse
    {
        $payment = Payment::query()
            ->with([
                // Primary Booking selection (must keep foreign keys for eager-loaded nested relations to hydrate properly)
                'booking:id,package_id,booking_reference,customer_id,package_id,package_departure_id,status,total_amount,currency',
                'booking.customer:id,first_name,last_name,email,phone',
                'booking.package:id,title,slug',
                'booking.departure:id,package_id,start_date,end_date,status',
                // Aggregating completed payments inline to eliminate the N+1 database query
                'booking.payments' => fn ($q) => $q->where('status', 'completed')->select('id', 'booking_id', 'amount'),
                'verifiedBy:id,name,email,role',
                'manualPaymentDetail:id,payment_id,transfer_reference,mtcn,sender_full_name,sender_country',
                'mediaAttachments' => function ($query) {
                    $query->where('collection', 'payment_proof')
                        ->with([
                            'media:id,file_name,file_path,disk,mime_type,file_size,alt_text,caption',
                        ]);
                },
            ])
            ->find($id);

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment not found.',
            ], 404);
        }

        $booking  = $payment->booking;
        $customer = $booking?->customer;
        $package  = $booking?->package;

        // Computed in-memory from preloaded collection instead of running a separate query
        $totalPaidAmount = $booking
            ? (float) $booking->payments->sum('amount')
            : 0.0;

        $bookingTotal = $booking
            ? (float) $booking->total_amount
            : 0.0;

        $proof = $payment->mediaAttachments->map(function ($attachment) {
                $media = $attachment->media;
                if (!$media) {
                    return null;
                }

                return [
                    'id'        => $media->id,
                    'file_name' => $media->file_name,
                    'url'       => $media->url,
                    'mime_type' => $media->mime_type,
                    'file_size' => $media->file_size,
                    'alt_text'  => $media->alt_text,
                    'caption'   => $media->caption,
                ];
            })
            ->filter()
            ->values();

        return response()->json([
            'success' => true,

            'data' => [
                //Payment Ledger Item
                'payment' => [
                    'id'                     => $payment->id,
                    'payment_reference'      => $payment->payment_reference,
                    'gateway'                => $payment->gateway,
                    'payment_method'         => $payment->payment_method,
                    'gateway_transaction_id' => $payment->gateway_transaction_id,
                    'amount'                 => (float) $payment->amount,
                    'currency'               => $payment->currency,
                    'gateway_amount'         => $payment->gateway_amount !== null ? (float) $payment->gateway_amount : null,
                    'gateway_currency'       => $payment->gateway_currency,
                    'exchange_rate'          => $payment->exchange_rate !== null ? (float) $payment->exchange_rate : null,
                    'base_exchange_rate'     => $payment->base_exchange_rate !== null ? (float) $payment->base_exchange_rate : null,
                    'fx_buffer_percent'      => $payment->fx_buffer_percent !== null ? (float) $payment->fx_buffer_percent : null,
                    'status'                 => $payment->status,
                    'paid_at'                => $payment->paid_at?->toDateTimeString(),
                    'created_at'             => $payment->created_at?->toDateTimeString(),
                    'updated_at'             => $payment->updated_at?->toDateTimeString(),
                ],

                //Verification/Audits Details
                'verification' => [
                    'verified_at' => $payment->verified_at?->toDateTimeString(),
                    'verified_by' => $payment->verifiedBy
                        ? [
                            'id'    => $payment->verifiedBy->id,
                            'name'  => $payment->verifiedBy->name,
                            'email' => $payment->verifiedBy->email,
                            'role'  => $payment->verifiedBy->role,
                        ]
                        : null,
                    'rejection_reason' => $payment->rejection_reason,
                ],

                //Bookings
                'booking' => $booking
                    ? [
                        'id'                => $booking->id,
                        'package_id'        => $booking->package_id,
                        'booking_reference' => $booking->booking_reference,
                        'status'            => $booking->status,
                        'total_amount'      => $bookingTotal,
                        'currency'          => $booking->currency,
                        'total_paid_amount' => $totalPaidAmount,
                        'is_fully_paid'     => $totalPaidAmount >= $bookingTotal,
                        'departure'         => $booking->departure
                            ? [
                                'id'         => $booking->departure->id,
                                'start_date' => $booking->departure->start_date,
                                'end_date'   => $booking->departure->end_date,
                                'status'     => $booking->departure->status,
                            ]
                            : null,
                    ]
                    : null,

                //Customer
                'customer' => $customer
                    ? [
                        'id'    => $customer->id,
                        'name'  => trim("{$customer->first_name} {$customer->last_name}"),
                        'email' => $customer->email,
                        'phone' => $customer->phone,
                    ]
                    : null,

                //Package
                'package' => $package
                    ? [
                        'id'    => $package->id,
                        'title' => $package->title,
                        'slug'  => $package->slug,
                    ]
                    : null,

                //Manual Payment Details
                'manual_payment_detail' => $payment->manualPaymentDetail
                    ? [
                        'transfer_reference' => $payment->manualPaymentDetail->transfer_reference,
                        'mtcn'               => $payment->manualPaymentDetail->mtcn,
                        'sender_full_name'   => $payment->manualPaymentDetail->sender_full_name,
                        'sender_country'     => $payment->manualPaymentDetail->sender_country,
                    ]
                    : null,

                //Payment Proof & Response
                'proof'        => $proof,
                'raw_response' => $payment->raw_response,
            ],
        ], 200);
    }

    /**
     * Force a manual status state machine change on a payment ledger item via Admin Panel.
     * Accessible via: PATCH /api/v1/admin/payments/{id}/status
     */
    public function updateStatus(Request $request, int $id): JsonResponse
    {
        if ($request->user()->role !== 'super_admin') {
            return response()->json(['success' => false, 'message' => 'Unauthorized Action. Super Admin administrative role required.'], 403);
        }

        $payment = Payment::with('booking')->find($id);

        if (!$payment) {
            return response()->json(['success' => false, 'message' => 'Target payment record not found.'], 404);
        }

        // Manual payments must go through the dedicated verification workflow.
        if ($payment->gateway === 'manual') {
            return response()->json([
                'success' => false,
                'message' => 'Manual payments must be approved or rejected using the manual verification endpoints.',
            ], 422);
        }

        $currentStatus = $payment->status;

        // ---EXPLICIT FINANCIAL STATE MACHINE TRANSITION RULES MATRIX ---
        //This means: This payment is already completed, so I won't allow you to change its status anymore.
        if ($currentStatus === 'completed') {
            return response()->json([
                'success' => false, 
                'message' => 'Security Guard: This transaction is already SUCCESSFUL. Funds have cleared the bank gateway, so this ledger record is permanently locked to preserve your financial audit trail.'
            ], 400); // 400 Bad Request preserves historical cash trails
        }

        $validator = Validator::make($request->all(), [
            'status' => 'required|string|in:pending,completed,failed,refunded',
            // Prevent duplicate bank transaction IDs across completed payments
            'gateway_transaction_id' => 'required_if:status,completed|nullable|string|max:100|unique:payments,gateway_transaction_id,' . $payment->id,
        ]);

        //Status = Failed
        if ($validator->fails()) {
            return response()->json(['success' => false, 'message' => 'Payment status adjustment validation failed.', 'errors' => $validator->errors()], 422);
        }

        $newStatus = $request->input('status');

        if ($currentStatus === $newStatus) {
            return response()->json(['success' => true, 'message' => "Payment ledger status is already {$newStatus}."], 200);
        }

        // --- RECONCILED FIX 3: RESURRECTION SAFETY GATE FOR CANCELLED BOOKINGS ---
        if ($newStatus === 'completed' && $payment->booking && $payment->booking->status === 'cancelled') {
            return response()->json([
                'success' => false,
                'message' => 'Action Blocked. Cannot apply a cleared payment to a historically CANCELLED booking trip. Reinstate the booking reservation state first.'
            ], 422);
        }

        // Open a secure transaction boundary to keep parent states completely synchronized
        return DB::transaction(function () use ($request, $payment, $currentStatus, $newStatus) {
            
            $updateData = ['status' => $newStatus];
            
            if ($newStatus === 'completed') {
                $updateData['paid_at'] = now();
                if ($request->filled('gateway_transaction_id')) {
                    $updateData['gateway_transaction_id'] = $request->input('gateway_transaction_id');
                }
                
                // Cascade parent booking state shift to confirmed synchronously
                if ($payment->booking && $payment->booking->status !== 'confirmed') {
                    $payment->booking->update(['status' => 'confirmed']);
                    Log::info("Booking [{$payment->booking->booking_reference}] automatically CONFIRMED via Payment Ledger override.");
                }
            }

            // RECONCILED FIX 2: If payment failed, parent booking state remains unchanged (e.g. awaiting_payment)
            if ($newStatus === 'failed') {
                $updateData['paid_at'] = null;
                $updateData['gateway_transaction_id'] = $request->input('gateway_transaction_id') ?? $payment->gateway_transaction_id;
            }
            
            $payment->update($updateData);
            Log::warn("Payment Ledger Ref [{$payment->payment_reference}] manually shifted from [{$currentStatus}] to [{$newStatus}] by Super Admin ID [{$request->user()->id}].");
            
            return response()->json([
                'success' => true,
                'message' => "Payment ledger item updated successfully from {$currentStatus} to {$newStatus}.",
                'data' => [
                    'id' => $payment->id,
                    'payment_reference' => $payment->payment_reference,
                    'status' => $payment->status,
                    'booking_status' => $payment->booking ? $payment->booking->status : null
                ]], 200);
        });        
    }

    // Approve a manual payment transaction
    public function approveManualPayment(Request $request, int $id): JsonResponse
    {
        $payment = Payment::find($id);

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment transaction record not found.',
            ], 404);
        }

        try {
            $payment = $this->manualPaymentVerificationService->approve($payment,  $request->user()->id);

            // Reload essential relationships to ensure refreshed fields are attached
            $payment->load(['booking', 'manualPaymentDetail',]);

            return response()->json([
                'success' => true,
                'message' => 'Manual payment approved successfully.',
                'data' => [
                    'payment_id' => $payment->id,
                    'payment_reference' => $payment->payment_reference,
                    'payment_method' => $payment->payment_method,
                    'status' => $payment->status,
                    'paid_at' => $payment->paid_at ? $payment->paid_at->toDateTimeString() : null,
                    'verified_by' => $payment->verified_by,
                    'verified_at' => $payment->verified_at ? $payment->verified_at->toDateTimeString() : null,
                    'booking' => $payment->booking ? [
                        'id' => $payment->booking->id,
                        'reference' => $payment->booking->booking_reference,
                        'status' => $payment->booking->status,
                    ] : null,
                    'manual_payment_details' => $payment->manualPaymentDetail ? [
                        'transfer_reference' => $payment->manualPaymentDetail->transfer_reference,
                        'mtcn' => $payment->manualPaymentDetail->mtcn,
                        'sender_full_name' => $payment->manualPaymentDetail->sender_full_name,
                        'sender_country' => $payment->manualPaymentDetail->sender_country,
                    ] : null,
                ],
            ], 200);
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        } catch (Throwable $e) {
            Log::error('Manual payment approval failed.', [
                'payment_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to approve manual payment due to a server error.',
            ], 500);
        }
    }

    // Reject a manual payment transaction
    public function rejectManualPayment(Request $request, int $id): JsonResponse
    {
        $request->validate([
            'reason' => ['required', 'string', 'max:1000'],
        ]);

        $payment = Payment::find($id);

        if (!$payment) {
            return response()->json([
                'success' => false,
                'message' => 'Payment transaction record not found.',
            ], 404);
        }

        try {
            $payment = $this->manualPaymentVerificationService->reject(
                $payment,
                $request->user()->id,
                $request->input('reason')
            );

            // Reload essential relationships to ensure refreshed fields are attached
            $payment->load(['booking', 'manualPaymentDetail',]);

            return response()->json([
                'success' => true,
                'message' => 'Manual payment rejected successfully.',
                'data' => [
                    'payment_id' => $payment->id,
                    'payment_reference' => $payment->payment_reference,
                    'payment_method' => $payment->payment_method,
                    'status' => $payment->status,
                    'verified_by' => $payment->verified_by,
                    'verified_at' => $payment->verified_at ? $payment->verified_at->toDateTimeString() : null,
                    'booking' => $payment->booking ? [
                        'id' => $payment->booking->id,
                        'reference' => $payment->booking->booking_reference,
                        'status' => $payment->booking->status,
                    ] : null,
                    'manual_payment_details' => $payment->manualPaymentDetail ? [
                        'transfer_reference' => $payment->manualPaymentDetail->transfer_reference,
                        'mtcn' => $payment->manualPaymentDetail->mtcn,
                        'sender_full_name' => $payment->manualPaymentDetail->sender_full_name,
                        'sender_country' => $payment->manualPaymentDetail->sender_country,
                    ] : null,
                ],
            ], 200);
        } catch (InvalidArgumentException $e) {
            return response()->json([
                'success' => false,
                'message' => $e->getMessage(),
            ], 400);
        } catch (Throwable $e) {
            Log::error('Manual payment rejection failed.', [
                'payment_id' => $id,
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Unable to reject manual payment due to a server error.',
            ], 500);
        }
    }
}

