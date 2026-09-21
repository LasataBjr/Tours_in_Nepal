<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\Page;
use Illuminate\Database\Seeder;

class AboutMediaSeeder extends Seeder
{
    public function run(): void
    {
        $aboutPage = Page::where('slug', 'about-us')->first();

        if (!$aboutPage) {
            $this->command->error('About Us page not found. Run PageSeeder first.');
            return;
        }

        /*
        |--------------------------------------------------------------------------
        | About Hero Image (Banner Collection)
        |--------------------------------------------------------------------------
        */

        $heroImage = Media::updateOrCreate(
            ['file_name' => 'about-hero.jpg'],
            [
                'file_path' => 'pages/about/about-hero.jpg',
                'disk' => 'public',
                'mime_type' => 'image/jpeg',
                'file_size' => 850000,
                'alt_text' => 'Himalayan mountains in Nepal',
                'caption' => 'Discover Nepal with our local team.',
            ]
        );

        $aboutPage->mediaAttachments()->updateOrCreate(
            [
                'media_id' => $heroImage->id,
                'collection' => 'banner',
            ],
            [
                'sort_order' => 0,
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | About Introduction Slider Images (Introduction Collection)
        |--------------------------------------------------------------------------
        */

        $introductionImages = [
            [
                'file_name' => 'about-intro-1.jpg',
                'file_path' => 'pages/about/about-intro-1.jpg',
                'alt_text' => 'Swayambhunath Stupa (Monkey Temple) in Kathmandu',
                'caption' => 'Discovering ancient cultural heritage at Swayambhunath.',
                'file_size' => 720000,
            ],
            [
                'file_name' => 'about-intro-2.jpg',
                'file_path' => 'pages/about/about-intro-2.jpg',
                'alt_text' => 'Trekking through snowy Himalayan trails',
                'caption' => 'Challenging and rewarding Himalayan trekking in the snow.',
                'file_size' => 680000,
            ],
            [
                'file_name' => 'about-intro-3.jpg',
                'file_path' => 'pages/about/about-intro-3.jpg',
                'alt_text' => 'Clients group photo overlooking sunrise at Sarangkot',
                'caption' => 'Happy travelers enjoying panoramic sunrise views in Sarangkot.',
                'file_size' => 750000,
            ],
            [
                'file_name' => 'about-intro-4.jpg',
                'file_path' => 'pages/about/about-intro-4.jpg',
                'alt_text' => 'Clients enjoying a boat ride on the Rapti River',
                'caption' => 'Wildlife and river safari adventures in Chitwan along the Rapti River.',
                'file_size' => 790000,
            ],
            [
                'file_name' => 'about-intro-5.jpg',
                'file_path' => 'pages/about/about-intro-5.jpg',
                'alt_text' => 'Breathtaking view of Tilicho Lake',
                'caption' => 'Reaching one of the highest high-altitude lakes in the world at Tilicho.',
                'file_size' => 820000,
            ],
        ];

        foreach ($introductionImages as $index => $imageData) {
            $image = Media::updateOrCreate(
                ['file_name' => $imageData['file_name']],
                [
                    'file_path' => $imageData['file_path'],
                    'disk' => 'public',
                    'mime_type' => 'image/jpeg',
                    'file_size' => $imageData['file_size'],
                    'alt_text' => $imageData['alt_text'],
                    'caption' => $imageData['caption'],
                ]
            );

            $aboutPage->mediaAttachments()->updateOrCreate(
                [
                    'media_id' => $image->id,
                    'collection' => 'introduction',
                ],
                [
                    'sort_order' => $index + 1,
                ]
            );
        }

        $this->command->info('About Us media seeded successfully (idempotent).');
    }
}