<?php

namespace Database\Seeders;

use App\Models\Customer;
use App\Models\Package;
use App\Models\PackageDeparture;
use App\Models\Booking;
use App\Models\Payment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CustomerSeeder extends Seeder
{
    /**
     * Run the database seeds to initialize high-fidelity CRM profiles.
     */
    public function run(): void
    {
        // 1. Resolve our primary live catalog references safely
        $package = Package::where('slug', 'everest-base-camp-trek-classic')->first();
        $departure = $package ? PackageDeparture::where('package_id', $package->id)->first() : null;

        if (!$package || !$departure) {
            $this->command->error('Skipping Customer Seeder: Classic Everest catalog records must be seeded first.');
            return;
        }

        // 2. Define our multi-region guest customer dataset matrix
        $customersData = [
            [
                'first_name' => 'David',
                'last_name' => 'Miller',
                'email' => 'david.miller@yahoo.com',
                'phone' => '+1-555-019-2834',
                'country' => 'United States',
                'address' => '742 Evergreen Terrace, Springfield, OR',
                'notes' => 'Prefers single-room accommodations where available. Severe peanut allergy warning recorded.',
            ],
            [
                'first_name' => 'Emma',
                'last_name' => 'Watson',
                'email' => 'emma.watson@gmail.com',
                'phone' => '+44-20-7946-0958',
                'country' => 'United Kingdom',
                'address' => '12 Grimmauld Place, London',
                'notes' => 'Experienced high-altitude trekker. Requested an additional porter for extra camera gear equipment arrays.',
            ],
            [
                'first_name' => 'Yuki',
                'last_name' => 'Tanaka',
                'email' => 'yuki.tanaka@outlook.jp',
                'phone' => '+81-3-5555-0143',
                'country' => 'Japan',
                'address' => '4-chome, Shiba-koen, Minato City, Tokyo',
                'notes' => 'Requested vegetarian meal options and Japanese-speaking mountain guide placement if possible.',
            ]
        ];

        // 3. Loop through individual items and assemble transactional matrix tracks
        foreach ($customersData as $index => $customerItem) {
            
            // Build / update Customer Profile
            $customer = Customer::updateOrCreate(
                ['email' => $customerItem['email']],
                $customerItem
            );

            // 4. Mount dependent transaction logs to test your controller LTV calculation logic rules
            // David Miller (Index 0) gets a fully confirmed booking with a completed payment
            if ($index === 0) {
                $bookingRef = 'TNP-' . date('Ymd') . '-' . strtoupper(Str::random(6));
                
                $booking = Booking::create([
                    'customer_id' => $customer->id,
                    'package_id' => $package->id,
                    'package_departure_id' => $departure->id,
                    'booking_reference' => $bookingRef,
                    'status' => 'confirmed',
                    'traveller_count' => 1,
                    'subtotal' => '1100.00',
                    'discount_amount' => '0.00',
                    'total_amount' => '1100.00',
                    'currency' => 'USD',
                ]);

                $booking->travellers()->create([
                    'first_name' => $customer->first_name,
                    'last_name' => $customer->last_name,
                    'age' => 42,
                    'traveller_type' => 'adult',
                    'gender' => 'male',
                    'nationality' => 'American',
                    'passport_number' => 'A99887766',
                    'visa_required' => true,
                ]);

                Payment::create([
                    'booking_id' => $booking->id,
                    'gateway' => 'stripe',
                    'payment_method' => 'stripe', // 👈 Added payment_method
                    'payment_reference' => 'PAY-STRIPE-' . strtoupper(Str::random(4)) . '-' . $bookingRef,
                    'gateway_transaction_id' => 'ch_stripe_992211',
                    'amount' => '1100.00',
                    'currency' => 'USD',
                    'status' => 'completed',
                    'raw_response' => ['charge_id' => 'ch_992211', 'captured' => true],
                    'paid_at' => now(),
                ]);
            }

            // Emma Watson (Index 1) gets a pending/awaiting_payment booking with a failed payment attempt
            if ($index === 1) {
                $bookingRef = 'TNP-' . date('Ymd') . '-' . strtoupper(Str::random(6));

                $booking = Booking::create([
                    'customer_id' => $customer->id,
                    'package_id' => $package->id,
                    'package_departure_id' => $departure->id,
                    'booking_reference' => $bookingRef,
                    'status' => 'awaiting_payment',
                    'traveller_count' => 1,
                    'subtotal' => '1100.00',
                    'discount_amount' => '0.00',
                    'total_amount' => '1100.00',
                    'currency' => 'USD',
                ]);

                $booking->travellers()->create([
                    'first_name' => $customer->first_name,
                    'last_name' => $customer->last_name,
                    'age' => 29,
                    'traveller_type' => 'adult',
                    'gender' => 'female',
                    'nationality' => 'British',
                    'passport_number' => 'B55443322',
                    'visa_required' => true,
                ]);

                Payment::create([
                    'booking_id' => $booking->id,
                    'gateway' => 'khalti',
                    'payment_method' => 'khalti', // 👈 Added payment_method
                    'payment_reference' => 'PAY-KHALTI-' . strtoupper(Str::random(4)) . '-' . $bookingRef,
                    'gateway_transaction_id' => 'khalti_err_7766',
                    'amount' => '1100.00',
                    'currency' => 'USD',
                    'status' => 'failed',
                    'raw_response' => ['error_code' => 'CARD_DECLINED', 'message' => 'Insufficient funds rule rejection.'],
                    'paid_at' => null,
                ]);
            }
        }

        $this->command->info('Customer CRM dataset profiles and dependent financial history rows loaded successfully.');
    }
}