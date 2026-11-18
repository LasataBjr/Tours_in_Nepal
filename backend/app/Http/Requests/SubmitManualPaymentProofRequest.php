<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class SubmitManualPaymentProofRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'booking_reference'  => ['required', 'string', 'exists:bookings,booking_reference'],
            'payment_reference'  => ['required', 'string', 'exists:payments,payment_reference'],
            'proof_file'         => ['required', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'], // Max 5MB
            'transfer_reference' => ['nullable', 'string', 'max:100'],
            'mtcn'               => ['nullable', 'string', 'max:50'],
            'sender_full_name'   => ['nullable', 'string', 'max:150'],
            'sender_country'     => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'booking_reference.required' => 'Booking reference is required.',
            'booking_reference.exists'   => 'The selected booking reference does not exist.',
            'payment_reference.required' => 'Payment reference is required.',
            'payment_reference.exists'   => 'The selected payment reference does not exist.',
            'proof_file.required'        => 'Payment proof file is required.',
            'proof_file.mimes'           => 'Payment proof must be a JPG, JPEG, PNG, or PDF file.',
            'proof_file.max'             => 'Payment proof must not exceed 5 MB.',
        ];
    }
}