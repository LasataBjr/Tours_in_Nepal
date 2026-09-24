<?php

namespace Database\Seeders;

use App\Models\Destination;
use Illuminate\Database\Seeder;

class DestinationSeeder extends Seeder
{
    public function run(): void
    {
        $destinations = [
            [
                'name' => 'Everest Region',
                'slug' => 'everest-region',
                'short_description' => 'Home to Mount Everest and the iconic Sherpa heartland of Khumbu.',
                'description' => 'The Everest (Khumbu) region is premier trekking territory, offering rugged high-altitude landscapes, distinct Buddhist monasteries, and unparalleled panoramic views of the worlds highest peaks.',
                'country' => 'Nepal',
                'status' => true,
                'is_popular' => true, 
            ],
            [
                'name' => 'Annapurna Region',
                'slug' => 'annapurna-region',
                'short_description' => 'Diverse landscapes ranging from lush subtropical valleys to alpine rain-shadow massifs.',
                'description' => 'The Annapurna loop is famous for its cultural diversity, beautiful Gurung and Thakali mountain villages, and dramatic scenery spanning from deep gorges to alpine heights.',
                'country' => 'Nepal',
                'status' => true,
                'is_popular' => true, 
            ],
            [
                'name' => 'Pokhara Valley',
                'slug' => 'pokhara-valley',
                'short_description' => 'The serene lake city nestled beneath the magnificent Machhapuchhre massif.',
                'description' => 'Pokhara serves as the ultimate adventure hub and relaxation gateway, famous for paragliding, calm boating lakes, and acting as the starting point for Annapurna expeditions.',
                'country' => 'Nepal',
                'status' => true,
                'is_popular' => true, 
            ],
            [
                'name' => 'Kathmandu Valley',
                'slug' => 'kathmandu-valley',
                'short_description' => 'The historic cultural capital.',
                'description' => 'UNESCO World Heritage temples and ancient palaces.',
                'country' => 'Nepal',
                'status' => true,
                'is_popular' => false, 
            ]
        ];

        foreach ($destinations as $destination) {
            Destination::updateOrCreate(['slug' => $destination['slug']], $destination);
        }

        $this->command->info('Destination geographic layer seeded successfully.');
    }
}