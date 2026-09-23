<?php

namespace Database\Seeders;

use App\Models\CustomFieldDefinition;
use App\Models\CustomFieldValue;
use App\Models\Page;
use Illuminate\Database\Seeder;

class ContactPageSeeder extends Seeder
{
    public function run(): void
    {
        // Find the contact page created by PageSeeder
        $contactPage = Page::where('slug', 'contact-us')->first();

        if (!$contactPage) {
            $this->command->error("Contact Us page not found! Please run PageSeeder first.");
            return;
        }

        // Define custom fields specifically for the Contact page
        $fieldDefinitions = [
            [
                'name' => 'Contact Hero Title',
                'key' => 'contact_hero_title',
                'field_type' => 'text',
                'default_value' => 'Get in touch',
            ],
            [
                'name' => 'Contact Hero Subtitle',
                'key' => 'contact_hero_subtitle',
                'field_type' => 'textarea',
                'default_value' => "Questions about a trek? We're based in Kathmandu and happy to help plan your trip.",
            ],
            [
                'name' => 'Office Name',
                'key' => 'office_name',
                'field_type' => 'text',
                'default_value' => 'Kathmandu Office',
            ],
            [
                'name' => 'Office Address',
                'key' => 'office_address',
                'field_type' => 'textarea',
                'default_value' => 'Thamel, Kathmandu, Nepal',
            ],
            [
                'name' => 'Office Email',
                'key' => 'office_email',
                'field_type' => 'text',
                'default_value' => 'info@toursinnepal.com',
            ],
            [
                'name' => 'Office Phone',
                'key' => 'office_phone',
                'field_type' => 'text',
                'default_value' => '+977 9841-277940',
            ],
            [
                'name' => 'WhatsApp Number',
                'key' => 'whatsapp_number',
                'field_type' => 'text',
                'default_value' => '+977 9841-277940',
            ],
            [
                'name' => 'Office Hours',
                'key' => 'office_hours',
                'field_type' => 'textarea',
                'default_value' => 'Sun–Fri: 9:00 AM – 6:00 PM (Saturday: Closed)',
            ],
            [
                'name' => 'Map Embed URL',
                'key' => 'map_embed_url',
                'field_type' => 'text',
                'default_value' => 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3532.3533816524317!2d85.3100!3d27.7172!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMjdoNDMnMDEuMiJOIDg1wrAxOC4zNiJF!5e0!3m2!1sen!2snp!4v1600000000000!5m2!1sen!2snp',
            ],
            [
                'name' => 'Contact CTA Heading',
                'key' => 'contact_cta_heading',
                'field_type' => 'text',
                'default_value' => 'Need help planning?',
            ],
            [
                'name' => 'Contact CTA Description',
                'key' => 'contact_cta_description',
                'field_type' => 'textarea',
                'default_value' => 'Browse our professionally curated packages to find your dream adventure.',
            ],
            [
                'name' => 'Contact CTA Button Text',
                'key' => 'contact_cta_button_text',
                'field_type' => 'text',
                'default_value' => 'Browse Tour Packages',
            ],
            [
                'name' => 'Contact CTA Button URL',
                'key' => 'contact_cta_button_url',
                'field_type' => 'text',
                'default_value' => '/packages',
            ],
        ];

        // Loop through definitions and map values using customizable morph columns
        foreach ($fieldDefinitions as $defData) {
            $definition = CustomFieldDefinition::firstOrCreate(
                ['key' => $defData['key']],
                [
                    'name' => $defData['name'],
                    'entity_type' => 'page',
                    'field_type' => $defData['field_type'],
                    'is_active' => true,
                ]
            );

            CustomFieldValue::updateOrCreate(
                [
                    'custom_field_definition_id' => $definition->id,
                    'customizable_type' => Page::class,
                    'customizable_id' => $contactPage->id,
                ],
                [
                    'value' => $defData['default_value'],
                ]
            );
        }

        $this->command->info('Contact page custom fields linked successfully.');
    }
}