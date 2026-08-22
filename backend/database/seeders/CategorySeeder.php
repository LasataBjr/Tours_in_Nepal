<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;

class CategorySeeder extends Seeder
{
    public function run(): void
    {
        $categories = [
            [
                'name' => 'Trekking in Nepal',
                'slug' => 'trekking-in-nepal',
                'description' => 'Explore the legendary high-altitude trails of the Himalayas, including Everest, Annapurna, and Langtang.',
                'status' => true,
            ],
            [
                'name' => 'Cultural & Sightseeing Tours',
                'slug' => 'cultural-sightseeing-tours',
                'description' => 'Discover ancient heritage sites, historic temples, and rich traditions within Kathmandu Valley and Pokhara.',
                'status' => true,
            ],
            [
                'name' => 'Peak Climbing & Expedition',
                'slug' => 'peak-climbing-expedition',
                'description' => 'Thrill-seeking mountaineering expeditions targeting famous trekking peaks like Island Peak and Mera Peak.',
                'status' => true,
            ]
        ];

        foreach ($categories as $category) {
            Category::updateOrCreate(['slug' => $category['slug']], $category);
        }

        $this->command->info('Category catalog layer seeded successfully.');
    }
}
