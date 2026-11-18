<?php

namespace App\Services\Payments;

use App\Exceptions\PaymentValidationException;
use App\Models\Booking;
use App\Models\ManualPaymentDetail;
use App\Models\Media;
use App\Models\MediaAttachment;
use App\Models\Payment;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

class ManualPaymentProofService
{
    /**
     * Submit proof of payment for manual payment channels.
     *
     * @throws InvalidArgumentException
     * @throws PaymentValidationException
     * @throws Throwable
     */
    public function submitProof(string $bookingReference, string $paymentReference, array $details, UploadedFile $proofFile): ManualPaymentDetail {

        //Validate & Lock state in DB transaction FIRST to ensure payment can accept proof
        $lockedData = DB::transaction(function () use ($bookingReference, $paymentReference) {
            $booking = Booking::where('booking_reference', $bookingReference)
                ->lockForUpdate()
                ->first();

            if (!$booking) {
                throw new InvalidArgumentException('Booking not found.');
            }

            // Simplified direct relationship lookup
            $payment = Payment::where('booking_id', $booking->id)
                ->where('payment_reference', $paymentReference)
                ->lockForUpdate()
                ->first();

            if (!$payment) {
                throw new InvalidArgumentException('Payment reference does not belong to the specified booking.');
            }

            if (!in_array($payment->payment_method, ['bank_transfer', 'western_union'], true)) {
                throw new InvalidArgumentException('Proof submission is only allowed for manual payment methods.');
            }

            if (!in_array($payment->status, ['pending', 'awaiting_verification'], true)) {
                throw new InvalidArgumentException('This payment is no longer available for proof submission.');
            }

            if ($payment->manualPaymentDetail()->exists()) {
                throw new InvalidArgumentException('Payment proof has already been submitted for this payment.');
            }

            return [
                'payment' => $payment,
            ];
        });

        /** @var Payment $payment */
        $payment = $lockedData['payment'];

        // Method-specific input validation
        $this->validateChannelSpecificFields($payment->payment_method, $details);

        // 2. Store file OUTSIDE the database transaction
        $disk = 'local'; // Resolves to private storage/app/private
        $filePath = $proofFile->store("payment-proofs/{$payment->id}", $disk);

        if (!$filePath) {
            throw new PaymentValidationException('Failed to store payment proof file.');
        }

        // 3. Perform database persistence in short transaction; rollback file if DB fails
        try {
            return DB::transaction(function () use ($payment, $details, $proofFile, $filePath, $disk) {
                
                $manualDetails = ManualPaymentDetail::create([
                    'payment_id'         => $payment->id,
                    'transfer_reference' => $details['transfer_reference'] ?? null,
                    'mtcn'               => $details['mtcn'] ?? null,
                    'sender_full_name'   => $details['sender_full_name'] ?? null,
                    'sender_country'     => $details['sender_country'] ?? null,
                    'submitted_at'       => now(),
                ]);

                $media = Media::create([
                    'disk'          => $disk,
                    'file_path'     => $filePath,
                    'file_name'     => $proofFile->getClientOriginalName(),
                    'mime_type'     => $proofFile->getClientMimeType(),
                    'file_size'     => $proofFile->getSize(),
                    'uploaded_by'   => auth()->id(),
                ]);

                MediaAttachment::create([
                    'media_id'        => $media->id,
                    'attachable_type' => Payment::class,
                    'attachable_id'   => $payment->id,
                    'collection'      => 'payment_proof',
                ]);

                $payment->update([
                    'status' => 'awaiting_verification',
                ]);

                return $manualDetails;
            });

        } catch (Throwable $e) {
            // Delete stored file if DB transaction fails
            if (Storage::disk($disk)->exists($filePath)) {
                Storage::disk($disk)->delete($filePath);
            }

            Log::error('Manual payment proof DB insertion failed, file cleaned up.', [
                'payment_reference' => $paymentReference,
                'file_path'         => $filePath,
                'error'             => $e->getMessage(),
            ]);

            throw $e;
        }
    }

    /**
     * Enforce method-specific mandatory input rules.
     */
    private function validateChannelSpecificFields(string $paymentMethod, array $details): void
    {
        if ($paymentMethod === 'bank_transfer' && empty($details['transfer_reference'])) {
            throw new InvalidArgumentException('Transfer reference is required for bank transfer payments.');
        }

        if ($paymentMethod === 'western_union') {
            if (empty($details['mtcn'])) {
                throw new InvalidArgumentException('MTCN is required for Western Union payments.');
            }
            if (empty($details['sender_full_name'])) {
                throw new InvalidArgumentException('Sender full name is required for Western Union payments.');
            }
            if (empty($details['sender_country'])) {
                throw new InvalidArgumentException('Sender country is required for Western Union payments.');
            }
        }
    }
}