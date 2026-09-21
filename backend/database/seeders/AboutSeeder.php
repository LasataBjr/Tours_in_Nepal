<?php

namespace Database\Seeders;

use App\Models\Page;
use App\Models\CustomFieldDefinition;
use App\Models\CustomFieldValue;
use Illuminate\Database\Seeder;

class AboutSeeder extends Seeder
{
    public function run(): void
    {
        // Find the About Us page
        $aboutPage = Page::where('slug', 'about-us')->first();

        if (!$aboutPage) {
            $this->command->error('About Us page not found. Run PageSeeder first.');
            return;
        }

        // Define the schema definitions
        $definitions = [
            // Hero
            ['key' => 'hero_title', 'name' => 'Hero Title', 'field_type' => 'text'],
            ['key' => 'hero_subtitle', 'name' => 'Hero Subtitle', 'field_type' => 'text'],
            
            // Introduction
            ['key' => 'intro_heading', 'name' => 'Introduction Heading', 'field_type' => 'text'],
            ['key' => 'intro_description', 'name' => 'Introduction Description', 'field_type' => 'textarea'],
            
            // Our Story
            ['key' => 'story_heading', 'name' => 'Story Heading', 'field_type' => 'text'],
            ['key' => 'story_content', 'name' => 'Story Content', 'field_type' => 'textarea'],
            
            // Mission & Vision
            ['key' => 'mission', 'name' => 'Mission', 'field_type' => 'textarea'],
            ['key' => 'vision', 'name' => 'Vision', 'field_type' => 'textarea'],
            
            // Why Choose Us
            ['key' => 'why_choose_heading', 'name' => 'Why Choose Us Heading', 'field_type' => 'text'],
            ['key' => 'why_choose_description', 'name' => 'Why Choose Us Description', 'field_type' => 'textarea'],
            ['key' => 'why_choose_items', 'name' => 'Why Choose Us Items', 'field_type' => 'json'],
            
            // Statistics
            ['key' => 'years_experience', 'name' => 'Years of Experience', 'field_type' => 'number'],
            ['key' => 'travelers_served', 'name' => 'Travelers Served', 'field_type' => 'number'],
            ['key' => 'destinations_covered', 'name' => 'Destinations Covered', 'field_type' => 'number'],
            ['key' => 'local_guides', 'name' => 'Local Guides', 'field_type' => 'number'],
            ['key' => 'average_rating', 'name' => 'Average Rating', 'field_type' => 'number'],
            
            // Final CTA
            ['key' => 'cta_heading', 'name' => 'CTA Heading', 'field_type' => 'text'],
            ['key' => 'cta_description', 'name' => 'CTA Description', 'field_type' => 'textarea'],
            ['key' => 'cta_button_text', 'name' => 'CTA Button Text', 'field_type' => 'text'],
            ['key' => 'cta_button_url', 'name' => 'CTA Button URL', 'field_type' => 'text'],
        ];

        // 3. Define the actual default values to seed (balanced for tours, travel, and trekking)
        $values = [
            'hero_title' => 'Our Story',
            'hero_subtitle' => 'Since 1998',
            'intro_heading' => '28 years of guiding travelers through Nepal’s rich landscapes and Himalayas',
            'intro_description' => 'A Kathmandu-based tour and travel operator grown into a trusted name for cultural journeys, wildlife safaris, and Himalayan trekking.',
            'story_heading' => 'How we started',
            'story_content' => 'Founded in 1998 by a small group of Kathmandu-based travel and trekking experts, we began with a shared vision: to offer authentic travel experiences rooted in local knowledge rather than foreign reselling. Over nearly three decades, we have evolved into a full-service operator curating everything from cultural heritage tours and city walks to high-altitude Himalayan treks, while ensuring every guide is local and every tour is handled with care.',
            'mission' => 'Connect travelers with the heart of Nepal through safe, locally-led tours, rich cultural exchanges, and memorable Himalayan adventures.',
            'vision' => 'To be the most reliable and trusted Nepal-based tour and travel company for travelers worldwide.',
            'why_choose_heading' => 'Why choose us',
            'why_choose_description' => 'No generic templates — just genuine local expertise that sets us apart.',
            'why_choose_items' => [
                'Licensed professional guides on every tour and trek',
                'Comprehensive packages covering cultural sights, wildlife, and trekking',
                '100% Nepal-based local team with deep regional knowledge',
                'Small groups and flexible tailormade itineraries',
                '24/7 dedicated support throughout your stay in Nepal'
            ],
            'years_experience' => 28,
            'travelers_served' => 4200,
            'destinations_covered' => 14,
            'local_guides' => 18,
            'average_rating' => 4.9,
            'cta_heading' => 'Ready to explore Nepal with us?',
            'cta_description' => 'Start planning your customized tour or Himalayan adventure with our local team.',
            'cta_button_text' => 'Browse our packages',
            'cta_button_url' => '/packages',
        ];

        foreach ($definitions as $defData) {
            // Create or get the field definition
            $definition = CustomFieldDefinition::updateOrCreate(
                ['key' => $defData['key']],
                [
                    'name' => $defData['name'],
                    'field_type' => $defData['field_type'],
                    'entity_type' => 'page',
                ]
            );

            // Seed the value if it exists for this key
            if (array_key_exists($defData['key'], $values)) {
                CustomFieldValue::updateOrCreate(
                    [
                        'custom_field_definition_id' => $definition->id,
                        'customizable_type' => Page::class,
                        'customizable_id' => $aboutPage->id,
                    ],
                    [
                        'value' => $values[$defData['key']] // The model mutator handles array-to-json encoding automatically!
                    ]
                );
            }
        }

        $this->command->info('About Us custom field definitions and values seeded successfully.');
    }
}