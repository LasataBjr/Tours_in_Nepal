<?php

namespace App\Services\Payments;

use App\Models\ManualPaymentDetail;
use App\Models\Media;
use App\Models\MediaAttachment;
use App\Models\Payment;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use InvalidArgumentException;
use Throwable;

class ManualPaymentProofService
{
    /**
     * Submit payment details and proof for a manual payment.
     *
     * @throws InvalidArgumentException
     * @throws Throwable
     */
    public function submitProof(Payment $payment, array $details, UploadedFile $proofFile): ManualPaymentDetail
    {
        if ($payment->gateway !== 'manual') {
            throw new InvalidArgumentException('This payment is not a manual payment.');
        }

        if (!in_array($payment->payment_method, ['bank_transfer', 'western_union'], true)) {
            throw new InvalidArgumentException('Unsupported manual payment method.');
        }

        if (!in_array($payment->status, ['pending', 'awaiting_verification'], true)) {
            throw new InvalidArgumentException('This payment is no longer available for proof submission.');
        }

        $disk = 'public';
        $directory = 'payment-proofs/' . $payment->id;
        
        // Store physical file first
        $path = $proofFile->store($directory, $disk);

        if (!$path) {
            throw new InvalidArgumentException('Unable to store payment proof file.');
        }

        try {
            return DB::transaction(function () use ($payment, $details, $proofFile, $path, $disk) {
                /** @var Payment $lockedPayment */
                $lockedPayment = Payment::where('id', $payment->id)
                    ->lockForUpdate()
                    ->first();

                // Guard against duplicate submissions inside the pessimistic lock
                if ($lockedPayment->manualPaymentDetail()->exists()) {
                    throw new InvalidArgumentException('Payment proof has already been submitted.');
                }

                $manualDetails = $this->createManualPaymentDetails($lockedPayment, $details);
                
                $media = $this->createMediaRecord($lockedPayment, $proofFile, $path, $disk);
                
                $this->attachProofToPayment($lockedPayment, $media);

                // Transition payment state to awaiting_verification
                if ($lockedPayment->status !== 'awaiting_verification') {
                    $lockedPayment->update(['status' => 'awaiting_verification']);
                }

                return $manualDetails;
            });
        } catch (Throwable $e) {
            // Delete stored file if the DB transaction or check fails
            Storage::disk($disk)->delete($path);
            throw $e;
        }
    }

    private function createManualPaymentDetails(Payment $payment, array $details): ManualPaymentDetail
    {
        return ManualPaymentDetail::create([
            'payment_id' => $payment->id,
            'transfer_reference' => $details['transfer_reference'] ?? null,
            'mtcn' => $details['mtcn'] ?? null,
            'sender_full_name' => $details['sender_full_name'] ?? null,
            'sender_country' => $details['sender_country'] ?? null,
        ]);
    }

    private function createMediaRecord(Payment $payment, UploadedFile $proofFile, string $path, string $disk): Media
    {
        return Media::create([
            'file_name' => $proofFile->getClientOriginalName(),
            'file_path' => $path,
            'disk' => $disk,
            'mime_type' => $proofFile->getClientMimeType(),
            'file_size' => $proofFile->getSize(),
            'alt_text' => 'Manual payment proof',
            'caption' => 'Payment proof for ' . $payment->payment_reference,
        ]);
    }

    private function attachProofToPayment(Payment $payment, Media $media): MediaAttachment
    {
        return MediaAttachment::create([
            'media_id' => $media->id,
            'attachable_type' => Payment::class,
            'attachable_id' => $payment->id,
            'collection' => 'payment_proof',
            'sort_order' => 0,
        ]);
    }
}