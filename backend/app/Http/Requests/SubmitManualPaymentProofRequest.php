<?php

namespace App\Http\Requests;

use App\Models\Payment;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

// Form Request File: Decouples validation and authorization logic from the controller, keeping controller actions clean, 
// readable, and focused strictly on request orchestration and business service calls.

class SubmitManualPaymentProofRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'payment_reference' => [
                'required',
                'string',
                'exists:payments,payment_reference',
            ],

            'proof_file' => [
                'required',
                'file',
                'mimes:jpg,jpeg,png,pdf',
                'max:5120',
            ],

            'transfer_reference' => [
                'nullable',
                'string',
                'max:100',
                Rule::requiredIf(function () {
                    return $this->paymentMethod() === 'bank_transfer';
                }),
            ],

            'mtcn' => [
                'nullable',
                'string',
                'max:50',
                Rule::requiredIf(function () {
                    return $this->paymentMethod() === 'western_union';
                }),
            ],

            'sender_full_name' => [
                'nullable',
                'string',
                'max:150',
                Rule::requiredIf(function () {
                    return $this->paymentMethod() === 'western_union';
                }),
            ],

            'sender_country' => [
                'nullable',
                'string',
                'max:100',
                Rule::requiredIf(function () {
                    return $this->paymentMethod() === 'western_union';
                }),
            ],
        ];
    }

    private function paymentMethod(): ?string
    {
        $payment = Payment::where('payment_reference', $this->input('payment_reference'))->first();
        return $payment?->payment_method;
    }

    public function messages(): array
    {
        return [
            'payment_reference.required' => 'Payment reference is required.',

            'payment_reference.exists' => 'The selected payment reference does not exist.',

            'proof_file.required' => 'Payment proof file is required.',

            'proof_file.mimes' => 'Payment proof must be a JPG, JPEG, PNG, or PDF file.',

            'proof_file.max' => 'Payment proof must not exceed 5 MB.',

            'transfer_reference.required' => 'Transfer reference is required for bank transfer.',

            'mtcn.required' => 'MTCN is required for Western Union.',

            'sender_full_name.required' => 'Sender full name is required for Western Union.',

            'sender_country.required' => 'Sender country is required for Western Union.',
        ];
    }
}