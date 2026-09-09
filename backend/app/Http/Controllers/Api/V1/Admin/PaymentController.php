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
        $query = Payment::query()
            ->with([
                'booking:id,booking_reference,customer_id,status',
                'booking.customer:id,first_name,last_name,email'
            ]);

        // Fuzzy Search Filter matching references, transaction IDs, or customer email strings
        if ($request->filled('search')) {
            $search = $request->query('search');
            $query->where(function ($q) use ($search) {
                $q->where('payment_reference', 'like', "%{$search}%")
                  ->orWhere('gateway_transaction_id', 'like', "%{$search}%")
                  ->orWhereHas('booking.customer', function ($sub) use ($search) {
                      $sub->where('first_name', 'like', "%{$search}%")
                          ->orWhere('last_name', 'like', "%{$search}%")
                          ->orWhere('email', 'like', "%{$search}%");
                  });
            });
        }

        // Gateway Type Filter (stripe, esewa, khalti)
        if ($request->filled('gateway')) {
            $query->where('gateway', $request->query('gateway'));
        }

        // Financial Status Filter (pending, completed, failed)
        if ($request->filled('status')) {
            $query->where('status', $request->query('status'));
        }

        // Whitelisted Column Sorting Matrix
        $sortBy = $request->query('sort_by', 'created_at');
        $sortOrder = $request->query('order', 'desc');

        $allowedColumns = ['created_at', 'amount', 'status', 'gateway', 'paid_at'];
        if (!in_array($sortBy, $allowedColumns)) { $sortBy = 'created_at'; }
        if (!in_array($sortOrder, ['asc', 'desc'])) { $sortOrder = 'desc'; }

        $query->orderBy($sortBy, $sortOrder);

        $perPage = min((int) $request->query('per_page', 10), 50);
        $payments = $query->paginate($perPage);

        $transformedItems = collect($payments->items())->map(function ($payment) {
            return [
                'id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'gateway_transaction_id' => $payment->gateway_transaction_id,
                'gateway' => $payment->gateway,
                'amount' => (float) $payment->amount,
                'currency' => $payment->currency,
                'status' => $payment->status,
                'paid_at' => $payment->paid_at ? $payment->paid_at->toDateTimeString() : null,
                'created_at' => $payment->created_at->toDateTimeString(),
                'booking_reference' => $payment->booking?->booking_reference,
                'booking_status' => $payment->booking?->status,
                'customer_name' => $payment->booking?->customer 
                    ? trim($payment->booking->customer->first_name . ' ' . $payment->booking->customer->last_name) 
                    : null,
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $transformedItems,
            'meta' => [
                'current_page' => $payments->currentPage(),
                'last_page' => $payments->lastPage(),
                'per_page' => $payments->perPage(),
                'total' => $payments->total(),
            ]
        ], 200);
    }

    /**
     * Display the granular details and raw bank responses of a single ledger entry with clean transformations.
     * Accessible via: GET /api/v1/admin/payments/{id}
     */
    public function show(int $id): JsonResponse
    {
        $payment = Payment::with([
            'booking:id,package_id,booking_reference,customer_id,status,total_amount,currency,created_at',
            'booking.customer:id,first_name,last_name,email,phone',
            'booking.package:id,title,slug',
            'manualPaymentDetail',
            'mediaAttachments.media',
        ])->find($id);

        if (!$payment) {
            return response()->json(['success' => false, 'message' => 'Payment transaction record not found.'], 404);
        }

        $proofAttachment = $payment->mediaAttachments
                        ->where('collection', 'payment_proof')
                        ->sortByDesc('id')
                        ->first();

        // Explicit response data transformation map
        return response()->json([
            'success' => true,
            'data' => [
                'id' => $payment->id,
                'payment_reference' => $payment->payment_reference,
                'gateway_transaction_id' => $payment->gateway_transaction_id,
                'gateway' => $payment->gateway,
                'amount' => (float) $payment->amount,
                'currency' => $payment->currency,
                'gateway_amount' => $payment->gateway_amount !== null ? (float) $payment->gateway_amount : null,
                'gateway_currency' => $payment->gateway_currency,
                'exchange_rate' => $payment->exchange_rate !== null ? (float) $payment->exchange_rate : null,
                'status' => $payment->status,                
                'paid_at' => $payment->paid_at ? $payment->paid_at->toDateTimeString() : null,
                'created_at' => $payment->created_at->toDateTimeString(),                
                'booking' => $payment->booking ? [
                    'id' => $payment->booking->id,
                    'reference' => $payment->booking->booking_reference,
                    'status' => $payment->booking->status,
                    'total_amount' => (float) $payment->booking->total_amount,
                    'currency' => $payment->booking->currency,
                    'created_at' => $payment->booking->created_at->toDateTimeString(),
                    'package' => $payment->booking->package ? [
                        'id' => $payment->booking->package->id,
                        'title' => $payment->booking->package->title,
                        'slug' => $payment->booking->package->slug,
                    ] : null,
                    'customer' => $payment->booking->customer ? [
                        'id' => $payment->booking->customer->id,
                        'name' => trim($payment->booking->customer->first_name . ' ' . $payment->booking->customer->last_name),
                        'email' => $payment->booking->customer->email,
                        'phone' => $payment->booking->customer->phone,
                    ] : null,
                ] : null,

                'manual_payment_details' => $payment->manualPaymentDetail ? [
                    'transfer_reference' => $payment->manualPaymentDetail->transfer_reference,
                    'mtcn' => $payment->manualPaymentDetail->mtcn,
                    'sender_full_name' => $payment->manualPaymentDetail->sender_full_name,
                    'sender_country' => $payment->manualPaymentDetail->sender_country,
                ] : null,

                'proof' => $proofAttachment && $proofAttachment->media
                    ? [
                        'file_name' => $proofAttachment->media->file_name,
                        'mime_type' => $proofAttachment->media->mime_type,
                        'file_size' => $proofAttachment->media->file_size,
                        'url' => $proofAttachment->media->url,
                    ]
                    : null,

                'raw_response' => $payment->raw_response,  // Intentionally kept for engineering debugging tabs
            ]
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
            // RECONCILED FIX 4: Prevent duplicate bank transaction IDs across completed payments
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
            'reason' => ['nullable', 'string', 'max:1000'],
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

