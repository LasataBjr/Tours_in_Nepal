<?php

namespace Database\Seeders;

use App\Models\Booking;
use App\Models\Customer;
use App\Models\Package;
use App\Models\PackageDeparture;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class BookingSeeder extends Seeder
{
    /**
     * Seed a realistic booking for API/admin testing.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | 1. Find Active Package
        |--------------------------------------------------------------------------
        */

        $package = Package::with(['pricings', 'offers'])
            ->where('status', 'active')
            ->where('slug', 'everest-base-camp-trek-classic')
            ->first();

        if (!$package) {
            $this->command->error(
                'No active Everest Base Camp package found. Run PackageSeeder first.'
            );

            return;
        }

        /*
        |--------------------------------------------------------------------------
        | 2. Find Available Future Departure
        |--------------------------------------------------------------------------
        */

        $departure = PackageDeparture::where('package_id', $package->id)
            ->where('status', 'scheduled')
            ->whereDate('start_date', '>=', today())
            ->orderBy('start_date')
            ->first();

        if (!$departure) {
            $this->command->error(
                'No future scheduled departure found for the selected package.'
            );

            return;
        }

        /*
        |--------------------------------------------------------------------------
        | 3. Test Customer
        |--------------------------------------------------------------------------
        */

        $customer = Customer::updateOrCreate(
            [
                'email' => 'booking.test@example.com',
            ],
            [
                'first_name' => 'John',
                'last_name' => 'Doe',
                'phone' => '+977-9800000000',
                'country' => 'Nepal',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | 4. Test Travellers
        |--------------------------------------------------------------------------
        |
        | 2 adults + 1 child
        |
        | Adult group size = 2
        | Child group size = 1
        |
        */

        $travellers = [
            [
                'first_name' => 'John',
                'last_name' => 'Doe',
                'age' => 35,
                'traveller_type' => 'adult',
                'gender' => 'male',
                'nationality' => 'Nepali',
                'passport_number' => null,
                'visa_required' => false,
            ],
            [
                'first_name' => 'Jane',
                'last_name' => 'Doe',
                'age' => 32,
                'traveller_type' => 'adult',
                'gender' => 'female',
                'nationality' => 'Nepali',
                'passport_number' => null,
                'visa_required' => false,
            ],
            [
                'first_name' => 'Emily',
                'last_name' => 'Doe',
                'age' => 10,
                'traveller_type' => 'child',
                'gender' => 'female',
                'nationality' => 'Nepali',
                'passport_number' => null,
                'visa_required' => false,
            ],
        ];

        $totalTravellers = count($travellers);

        $adultCount = collect($travellers)
            ->where('traveller_type', 'adult')
            ->count();

        $childCount = collect($travellers)
            ->where('traveller_type', 'child')
            ->count();

        /*
        |--------------------------------------------------------------------------
        | 5. Calculate Tiered Pricing
        |--------------------------------------------------------------------------
        |
        | This mirrors BookingController:
        |
        | 2 adults -> $950 each
        | 1 child  -> $600
        |
        | Subtotal = $2,500
        |
        */

        $subtotal = '0.00';

        foreach ($travellers as $traveller) {

            $groupSize = $traveller['traveller_type'] === 'adult'
                ? $adultCount
                : $childCount;

            $pricing = $package->pricings
                ->where('traveller_type', $traveller['traveller_type'])
                ->where('status', true)
                ->where('min_travellers', '<=', $groupSize)
                ->filter(function ($row) use ($groupSize) {
                    return is_null($row->max_travellers)
                        || $row->max_travellers >= $groupSize;
                })
                ->sortByDesc('min_travellers')
                ->first();

            if (!$pricing) {
                $this->command->error(
                    "No pricing tier found for {$traveller['traveller_type']} with group size {$groupSize}."
                );

                return;
            }

            $subtotal = bcadd(
                $subtotal,
                (string) $pricing->price_per_person,
                2
            );
        }

        /*
        |--------------------------------------------------------------------------
        | 6. Find One Active Offer
        |--------------------------------------------------------------------------
        |
        | The current BookingController applies one active offer.
        |
        */

        $discountAmount = '0.00';

        $today = today()->toDateString();

        $activeOffer = $package->offers
            ->where('status', true)
            ->filter(function ($offer) use ($today) {
                return (
                    is_null($offer->start_date)
                    || $offer->start_date <= $today
                ) && (
                    is_null($offer->end_date)
                    || $offer->end_date >= $today
                );
            })
            ->sortBy('id')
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
            }

            if ($activeOffer->discount_type === 'fixed') {
                $discountAmount = (string) $activeOffer->discount_value;
            }

            // Never allow discount to exceed subtotal.
            if (bccomp($discountAmount, $subtotal, 2) === 1) {
                $discountAmount = $subtotal;
            }
        }

        /*
        |--------------------------------------------------------------------------
        | 7. Calculate Final Total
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
        | 8. Create Booking Atomically
        |--------------------------------------------------------------------------
        */

        DB::transaction(function () use (
            $customer,
            $package,
            $departure,
            $travellers,
            $totalTravellers,
            $subtotal,
            $discountAmount,
            $totalAmount,
            $activeOffer
        ) {

            /*
            |----------------------------------------------------------------------
            | Remove previous test booking
            |----------------------------------------------------------------------
            |
            | Makes the seeder safe to run repeatedly.
            |
            */

            $oldBooking = Booking::where(
                'special_requests',
                'Seeder-generated booking for API testing.'
            )->first();

            if ($oldBooking) {
                $oldBooking->travellers()->delete();
                $oldBooking->payments()->delete();
                $oldBooking->delete();
            }

            /*
            |----------------------------------------------------------------------
            | Create Booking
            |----------------------------------------------------------------------
            */

            $booking = Booking::create([
                'customer_id' => $customer->id,
                'package_id' => $package->id,
                'package_departure_id' => $departure->id,

                'booking_reference' =>
                    'TNP-' .
                    now()->format('Ymd') .
                    '-' .
                    strtoupper(Str::random(6)),

                'status' => 'confirmed',

                'traveller_count' => $totalTravellers,

                'subtotal' => $subtotal,
                'discount_amount' => $discountAmount,
                'total_amount' => $totalAmount,

                'currency' => 'USD',

                'special_requests' =>
                    'Seeder-generated booking for API testing.',
            ]);

            /*
            |----------------------------------------------------------------------
            | Create Travellers
            |----------------------------------------------------------------------
            */

            foreach ($travellers as $traveller) {
                $booking->travellers()->create($traveller);
            }

            /*
            |----------------------------------------------------------------------
            | Create Payment Record (Includes payment_method)
            |----------------------------------------------------------------------
            */

            $booking->payments()->create([
                'payment_method' => 'stripe',
                'gateway' => 'stripe',
                'payment_reference' => 'PAY-STRIPE-6BNQ-TNP-20260929-IG0CDO',
                'gateway_transaction_id' => 'ch_stripe_992211',
                'amount' => $totalAmount,
                'currency' => 'USD',
                'status' => 'completed',
                'raw_response' => ["charge_id" => "ch_992211", "captured" => true],
                'paid_at' => now(),
            ]);

            /*
            |----------------------------------------------------------------------
            | Seeder Output
            |----------------------------------------------------------------------
            */

            $this->command->info(
                'Booking seeded successfully.'
            );

            $this->command->table(
                [
                    'Booking ID',
                    'Reference',
                    'Package',
                    'Departure',
                    'Travellers',
                    'Subtotal',
                    'Offer',
                    'Discount',
                    'Total',
                    'Currency',
                ],
                [[
                    $booking->id,
                    $booking->booking_reference,
                    $package->title,
                    $departure->start_date->format('Y-m-d'),
                    $booking->traveller_count,
                    $booking->subtotal,
                    $activeOffer?->code ?? 'None',
                    $booking->discount_amount,
                    $booking->total_amount,
                    $booking->currency,
                ]]
            );
        });
    }
}