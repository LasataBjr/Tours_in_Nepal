<?php

namespace Database\Seeders;

use App\Models\CustomFieldDefinition;
use Illuminate\Database\Seeder;

class CustomFieldDefinitionSeeder extends Seeder
{
    /**
     * Seed the application's custom field definitions.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | PACKAGE FIELDS
        |--------------------------------------------------------------------------
        */

        $packageFields = [
            [
                'name' => 'Difficulty',
                'key' => 'difficulty',
                'entity_type' => 'package',
                'field_type' => 'select',
                'description' => 'Difficulty level of the tour or trekking package.',
                'options' => [
                    'Easy',
                    'Moderate',
                    'Difficult',
                    'Challenging',
                ],
                'is_required' => true,
                'is_active' => true,
                'sort_order' => 1,
            ],

            [
                'name' => 'Best Season',
                'key' => 'best_season',
                'entity_type' => 'package',
                'field_type' => 'text',
                'description' => 'Recommended season or months for this package.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 2,
            ],

            [
                'name' => 'Maximum Altitude',
                'key' => 'max_altitude',
                'entity_type' => 'package',
                'field_type' => 'number',
                'description' => 'Maximum altitude reached during the package in meters.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 3,
            ],

            [
                'name' => 'Group Size',
                'key' => 'group_size',
                'entity_type' => 'package',
                'field_type' => 'number',
                'description' => 'Recommended maximum group size.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 4,
            ],

            [
                'name' => 'Private Trip Available',
                'key' => 'private_trip_available',
                'entity_type' => 'package',
                'field_type' => 'boolean',
                'description' => 'Whether customers can request this package as a private trip.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 5,
            ],

            [
                'name' => 'Departure Date',
                'key' => 'departure_date',
                'entity_type' => 'package',
                'field_type' => 'date',
                'description' => 'Example date field for CMS testing.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 6,
            ],

            [
                'name' => 'Package Introduction',
                'key' => 'package_introduction',
                'entity_type' => 'package',
                'field_type' => 'textarea',
                'description' => 'Additional introductory content displayed on the package page.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 7,
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | DESTINATION FIELDS
        |--------------------------------------------------------------------------
        */

        $destinationFields = [
            [
                'name' => 'Best Time to Visit',
                'key' => 'best_time_to_visit',
                'entity_type' => 'destination',
                'field_type' => 'text',
                'description' => 'Recommended time of year to visit this destination.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 1,
            ],

            [
                'name' => 'Average Temperature',
                'key' => 'average_temperature',
                'entity_type' => 'text',
                'description' => 'Typical temperature information for the destination.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 2,
            ],

            [
                'name' => 'Featured Destination',
                'key' => 'featured_destination',
                'entity_type' => 'destination',
                'field_type' => 'boolean',
                'description' => 'Whether this destination should be highlighted as a featured destination.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 3,
            ],

            [
                'name' => 'Destination Highlights',
                'key' => 'destination_highlights',
                'entity_type' => 'destination',
                'field_type' => 'textarea',
                'description' => 'Additional highlights shown on the destination page.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 4,
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | PAGE FIELDS
        |--------------------------------------------------------------------------
        */

        $pageFields = [
            [
                'name' => 'Hero Title',
                'key' => 'hero_title',
                'entity_type' => 'page',
                'field_type' => 'text',
                'description' => 'Main heading displayed inside the page hero section.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 1,
            ],

            [
                'name' => 'Hero Subtitle',
                'key' => 'hero_subtitle',
                'entity_type' => 'page',
                'field_type' => 'textarea',
                'description' => 'Supporting text displayed below the hero title.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 2,
            ],

            [
                'name' => 'Show Hero Section',
                'key' => 'show_hero',
                'entity_type' => 'page',
                'field_type' => 'boolean',
                'description' => 'Controls whether the hero section is displayed.',
                'options' => null,
                'is_required' => false,
                'is_active' => true,
                'sort_order' => 3,
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | Combine All Definitions
        |--------------------------------------------------------------------------
        */

        $definitions = array_merge(
            $packageFields,
            $destinationFields,
            $pageFields
        );

        /*
        |--------------------------------------------------------------------------
        | Create / Update Seed Data
        |--------------------------------------------------------------------------
        |
        | updateOrCreate() means running the seeder repeatedly will not
        | create duplicate definitions.
        |
        */

        foreach ($definitions as $definition) {
            CustomFieldDefinition::updateOrCreate(
                [
                    'key' => $definition['key'],
                ],
                $definition
            );
        }
    }
}

