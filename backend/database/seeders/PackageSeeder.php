<?php

namespace Database\Seeders;

use App\Models\Category;
use App\Models\CustomFieldDefinition;
use App\Models\Destination;
use App\Models\Package;
use Illuminate\Database\Seeder;

class PackageSeeder extends Seeder
{
    /**
     * Seed the core tour packages and their related data.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Resolve required category and destination records
        |--------------------------------------------------------------------------
        */

        $trekkingCategory = Category::where('slug', 'trekking-in-nepal')->firstOrFail();

        $everestDestination = Destination::where('slug', 'everest-region')->firstOrFail();
        $annapurnaDestination = Destination::where('slug', 'annapurna-region')->firstOrFail();
        $pokharaDestination = Destination::where('slug', 'pokhara-valley')->firstOrFail();
        $kathmanduDestination = Destination::where('slug', 'kathmandu-valley')->firstOrFail();

        /*
        |--------------------------------------------------------------------------
        | Create / update Everest Base Camp package
        |--------------------------------------------------------------------------
        */

        $package = Package::updateOrCreate(
            [
                'slug' => 'everest-base-camp-trek-classic',
            ],
            [
                'category_id' => $trekkingCategory->id,
                'title' => 'Everest Base Camp Trek - Classic 14 Days',
                'short_description' => 'Trek to the foot of the world\'s highest peak, experience iconic Sherpa hospitality, and stand at 5,364m.',
                'description' => 'This legendary journey leads you through magnificent mountain landscapes, ancient pine forests, and vibrant Sherpa settlements like Namche Bazaar. Standing at Everest Base Camp and climbing Kala Patthar for a sunrise panorama provides an unmatched adventure.',
                'duration_days' => 14,
                'duration_nights' => 13,
                'difficulty' => 'challenging',
                'group_type' => 'Group & Private',
                'featured' => true,
                'status' => 'active',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Package ↔ Destination
        |--------------------------------------------------------------------------
        */

        $package->destinations()->sync([
            $everestDestination->id => [
                'sort_order' => 1,
            ],
            $kathmanduDestination->id => [
                'sort_order' => 2,
            ],
        ]);

        /*
        |--------------------------------------------------------------------------
        | Package Itineraries
        |--------------------------------------------------------------------------
        */

        $itineraries = [
            [
                'day_number' => 1,
                'title' => 'Fly to Lukla & Trek to Phakding',
                'description' => 'Take a scenic flight to Lukla and begin the trek along the Dudh Koshi River to Phakding.',
                'accommodation' => 'Teahouse in Phakding',
                'breakfast_included' => false,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 2,
                'title' => 'Trek from Phakding to Namche Bazaar',
                'description' => 'Cross suspension bridges and enter Sagarmatha National Park before climbing toward Namche Bazaar.',
                'accommodation' => 'Teahouse in Namche Bazaar',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 3,
                'title' => 'Acclimatization Day in Namche Bazaar',
                'description' => 'Spend the day acclimatizing and exploring the surrounding viewpoints and Sherpa culture.',
                'accommodation' => 'Teahouse in Namche Bazaar',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 4,
                'title' => 'Namche Bazaar to Tengboche',
                'description' => 'Trek through beautiful mountain scenery toward Tengboche and visit its famous monastery.',
                'accommodation' => 'Teahouse in Tengboche',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 5,
                'title' => 'Tengboche to Dingboche',
                'description' => 'Continue through alpine landscapes toward the high-altitude settlement of Dingboche.',
                'accommodation' => 'Teahouse in Dingboche',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 6,
                'title' => 'Acclimatization Day in Dingboche',
                'description' => 'Take an acclimatization hike around Dingboche while enjoying views of the surrounding Himalayan peaks.',
                'accommodation' => 'Teahouse in Dingboche',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 7,
                'title' => 'Dingboche to Lobuche',
                'description' => 'Trek through increasingly rugged terrain toward Lobuche near the Khumbu Glacier.',
                'accommodation' => 'Teahouse in Lobuche',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 8,
                'title' => 'Everest Base Camp & Gorak Shep',
                'description' => 'Reach Everest Base Camp before returning to Gorak Shep for the night.',
                'accommodation' => 'Teahouse in Gorak Shep',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 9,
                'title' => 'Kala Patthar & Pheriche',
                'description' => 'Early morning hike toward Kala Patthar for spectacular Everest views before descending toward Pheriche.',
                'accommodation' => 'Teahouse in Pheriche',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 10,
                'title' => 'Pheriche to Namche Bazaar',
                'description' => 'Descend through familiar Himalayan trails and return to the lively town of Namche Bazaar.',
                'accommodation' => 'Teahouse in Namche Bazaar',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 11,
                'title' => 'Namche Bazaar to Phakding',
                'description' => 'Continue descending through forests and Sherpa settlements toward Phakding.',
                'accommodation' => 'Teahouse in Phakding',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 12,
                'title' => 'Phakding to Lukla',
                'description' => 'Complete the final trekking section toward Lukla and prepare for the flight back to Kathmandu.',
                'accommodation' => 'Teahouse in Lukla',
                'breakfast_included' => true,
                'lunch_included' => true,
                'dinner_included' => true,
            ],
            [
                'day_number' => 13,
                'title' => 'Fly from Lukla to Kathmandu',
                'description' => 'Take the scenic flight from Lukla back to Kathmandu and enjoy a free afternoon.',
                'accommodation' => 'Hotel in Kathmandu',
                'breakfast_included' => true,
                'lunch_included' => false,
                'dinner_included' => false,
            ],
            [
                'day_number' => 14,
                'title' => 'Departure',
                'description' => 'Transfer to the airport for your international departure or continue with your next Nepal adventure.',
                'accommodation' => null,
                'breakfast_included' => true,
                'lunch_included' => false,
                'dinner_included' => false,
            ],
        ];

        foreach ($itineraries as $itinerary) {
            $package->itineraries()->updateOrCreate(
                ['day_number' => $itinerary['day_number']],
                $itinerary
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Package Pricing
        |--------------------------------------------------------------------------
        */

        $pricings = [
            [
                'traveller_type' => 'adult',
                'min_travellers' => 1,
                'max_travellers' => 1,
                'price_per_person' => 1100.00,
                'currency' => 'USD',
                'status' => true,
            ],
            [
                'traveller_type' => 'adult',
                'min_travellers' => 2,
                'max_travellers' => 3,
                'price_per_person' => 950.00,
                'currency' => 'USD',
                'status' => true,
            ],
            [
                'traveller_type' => 'adult',
                'min_travellers' => 4,
                'max_travellers' => 6,
                'price_per_person' => 850.00,
                'currency' => 'USD',
                'status' => true,
            ],
            [
                'traveller_type' => 'adult',
                'min_travellers' => 7,
                'max_travellers' => null,
                'price_per_person' => 800.00,
                'currency' => 'USD',
                'status' => true,
            ],
            [
                'traveller_type' => 'child',
                'min_travellers' => 1,
                'max_travellers' => null,
                'price_per_person' => 600.00,
                'currency' => 'USD',
                'status' => true,
            ],
        ];

        foreach ($pricings as $pricing) {
            $package->pricings()->updateOrCreate(
                [
                    'traveller_type' => $pricing['traveller_type'],
                    'min_travellers' => $pricing['min_travellers'],
                ],
                $pricing
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Package Departure Dates
        |--------------------------------------------------------------------------
        */

        $departures = [
            [
                'start_date' => now()->addMonths(2)->startOfMonth()->addDays(9),
                'end_date' => now()->addMonths(2)->startOfMonth()->addDays(22),
                'max_travellers' => 12,
                'status' => 'scheduled',
            ],
            [
                'start_date' => now()->addMonths(3)->startOfMonth()->addDays(4),
                'end_date' => now()->addMonths(3)->startOfMonth()->addDays(17),
                'max_travellers' => 16,
                'status' => 'scheduled',
            ],
        ];

        foreach ($departures as $departure) {
            $package->departures()->updateOrCreate(
                ['start_date' => $departure['start_date']],
                $departure
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Custom Fields (Good to Know & Cost Details Data)
        |--------------------------------------------------------------------------
        */

        $customFields = [
            'max_altitude' => '5,364 m',
            'best_season' => 'March–May, September–November',
            'permits' => 'Sagarmatha National Park permit, TIMS card',
            'packing_notes' => 'Warm layers, sturdy trekking boots, high-quality sleeping bag (-15°C recommended).',
            'visa_information' => 'Tourist visa can be easily obtained upon arrival at Tribhuvan International Airport in Kathmandu.',
            'cost_includes' => json_encode([
                'All airport transfers in a private vehicle',
                'Licensed English-speaking guide and porter',
                'Teahouse accommodation during the trek',
                'All meals (Breakfast, Lunch, Dinner) during the trek',
                'National park entry permits and TIMS card',
            ]),
            'cost_excludes' => json_encode([
                'International flights and travel insurance',
                'Major meals in Kathmandu (except welcome/farewell dinner)',
                'Personal expenses (hot showers, Wi-Fi, battery charging, extra snacks)',
                'Tips for guides and porters',
            ]),
        ];

        foreach ($customFields as $key => $value) {
            $definition = CustomFieldDefinition::firstOrCreate(
                ['key' => $key, 'entity_type' => 'package'],
                [
                    'name' => ucwords(str_replace('_', ' ', $key)),
                    'field_type' => 'text', // Changed from 'json' to 'text' to prevent truncation
                ]
            );

            $package->customFieldValues()->updateOrCreate(
                ['custom_field_definition_id' => $definition->id],
                ['value' => $value]
            );
        }

        $this->command->info(
            'Package entity tree seeded successfully: package, destinations, itineraries, pricing, departures, and custom fields.'
        );
    }
}