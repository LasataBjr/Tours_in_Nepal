<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\CustomTripInquiry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;

class CustomTripInquiryController extends Controller
{
    /**
     * Accept, validate, and store an inbound custom vacation request from a guest.
     * Accessible via: POST /api/v1/custom-trip-inquiries
     */
    public function store(Request $request): JsonResponse
    {
        // 1. Enforce strict validation rules on the incoming React JSON form payload
        $validator = Validator::make($request->all(), [
            // Guest Customer Information
            'customer.first_name' => 'required|string|max:50',
            'customer.last_name' => 'required|string|max:50',
            'customer.email' => 'required|email|max:100',
            'customer.phone' => 'nullable|string|max:30',
            'customer.country' => 'nullable|string|max:100',

            // Inquiry Configuration Parameters
            'inquiry.package_id' => [
                                    'nullable',
                                    'integer',
                                    Rule::exists('packages', 'id')->where(function ($query) {
                                        $query->where('status', 'active');
                                    }),
                                ], // Checks database to confirm package exists & active/public
            'inquiry.travel_date' => 'nullable|date|after_or_equal:today', // Blocks historical arrival inputs
            'inquiry.flexible_date' => 'required|boolean',
            'inquiry.traveller_count' => 'required|integer|min:1|max:100',
            'inquiry.budget' => 'nullable|numeric|min:0',
            'inquiry.budget_currency' => 'required|string|size:3', // Enforces exact 3-character ISO strings (USD, NPR)
            'inquiry.message' => 'nullable|string|max:2000',
        ]);

        // 2. Return clear validation error pointers to React if validation fails
        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error occurred.',
                'errors' => $validator->errors()
            ], 422); // 422 Unprocessable Content is the global API standard for validation failures
        }

        // 3. Open a secure Database Transaction to ensure all related tables save successfully or fail entirely
        return DB::transaction(function () use ($request) {
            
            // Extract the validated sub-arrays for clean parameter mapping
            $customerData = $request->input('customer');
            $inquiryData = $request->input('inquiry');

            // 4. The Upsert Strategy: Find an existing customer by email, or create a brand new file
            // This reuses a single customer record for returning guests, preventing database bloat.
            $customer = Customer::updateOrCreate(
                ['email' => $customerData['email']], // Look-up search target
                [
                    'first_name' => $customerData['first_name'],
                    'last_name' => $customerData['last_name'],
                    'phone' => $customerData['phone'] ?? null,
                    'country' => $customerData['country'] ?? null,
                ]
            );

            // 5. Build and save the Custom Trip Inquiry row, linked safely to the customer file
            $inquiry = CustomTripInquiry::create([
                'customer_id' => $customer->id, // Binds the structural relationship
                'package_id' => $inquiryData['package_id'] ?? null,
                'travel_date' => $inquiryData['travel_date'] ?? null,
                'flexible_date' => $inquiryData['flexible_date'],
                'traveller_count' => $inquiryData['traveller_count'],
                'budget' => $inquiryData['budget'] ?? null,
                'budget_currency' => strtoupper($inquiryData['budget_currency']), // Normalizes currency strings to uppercase
                'message' => $inquiryData['message'] ?? null,
                'status' => 'new', // Forces default initial state machine lane block
                'admin_notes' => null, // Explicitly safe trust boundary isolation
            ]);

            // 6. Return a successful confirmation status package back across the network
            return response()->json([
                'success' => true,
                'message' => 'Your custom trip request has been submitted successfully. Our team will contact you shortly.',
                'data' => [
                    'inquiry_id' => $inquiry->id,
                    'customer_email' => $customer->email
                ]
            ], 201); // 201 Created is the absolute HTTP standard for successful record additions
        });
    }
}
