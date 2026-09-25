<?php

namespace Database\Seeders;

use App\Models\Media;
use App\Models\Package;
use App\Models\Destination;
use App\Models\Page;
use Illuminate\Database\Seeder;

class MediaSeeder extends Seeder
{
    /**
     * Seed the media library and sample media attachments.
     */
    public function run(): void
    {
        $package = Package::query()->first();
        $destination = Destination::query()->first();
        $page = Page::query()->first();

        /*
        |--------------------------------------------------------------------------
        | Media Asset #1
        |--------------------------------------------------------------------------
        */

        $everestCover = Media::create([
            'file_name' => 'everest-cover.jpg',
            'file_path' => 'packages/everest-cover.jpg', // ✅ Fixed relative path
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 485920,
            'alt_text' => 'Mount Everest panorama',
            'caption' => 'A panoramic view of Mount Everest.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Media Asset #2
        |--------------------------------------------------------------------------
        */

        $himalayanGallery = Media::create([
            'file_name' => 'himalayan-landscape.jpg',
            'file_path' => 'packages/himalayan-landscape.jpg', // ✅ Fixed relative path
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 728540,
            'alt_text' => 'Himalayan mountain landscape',
            'caption' => 'Beautiful Himalayan landscape during a trekking journey.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Media Asset #3
        |--------------------------------------------------------------------------
        */

        $pokharaImage = Media::create([
            'file_name' => 'pokhara-lake.jpg',
            'file_path' => 'destinations/pokhara-lake.jpg', // ✅ Fixed relative path
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 612430,
            'alt_text' => 'Phewa Lake in Pokhara',
            'caption' => 'Phewa Lake with the Himalayan mountains in the background.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Media Asset #4
        |--------------------------------------------------------------------------
        */

        $nepalBanner = Media::create([
            'file_name' => 'nepal-travel-banner.jpg',
            'file_path' => 'pages/nepal-travel-banner.jpg', 
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 845210,
            'alt_text' => 'Travel through Nepal',
            'caption' => 'Discover the mountains, culture and landscapes of Nepal.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Media Asset #5 (Unique for Destinations Page)
        |--------------------------------------------------------------------------
        */

        $destinationHeroImage = Media::create([
            'file_name' => 'destination-hero.jpg',
            'file_path' => 'pages/destination-hero.jpg',
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 912400,
            'alt_text' => 'Himalayan mountain ranges and trekking trails',
            'caption' => 'Explore the majestic mountain regions of Nepal.',
        ]);

        /*
        |--------------------------------------------------------------------------
        | Package Attachments
        |--------------------------------------------------------------------------
        */

        if ($package) {
            $package->mediaAttachments()->create([
                'media_id' => $everestCover->id,
                'collection' => 'cover',
                'sort_order' => 0,
            ]);

            $package->mediaAttachments()->create([
                'media_id' => $himalayanGallery->id,
                'collection' => 'gallery',
                'sort_order' => 0,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Destinations Page Attachment
        |--------------------------------------------------------------------------
        */

        $destinationsPage = Page::where('slug', 'destinations')->first();
        if ($destinationsPage) {
            $destinationsPage->mediaAttachments()->create([
                'media_id' => $destinationHeroImage->id, 
                'collection' => 'banner',
                'sort_order' => 0,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | About Page Attachment
        |--------------------------------------------------------------------------
        */

        $homePage = Page::where('slug', 'home')->first();
        if ($homePage) {
            $homePage->mediaAttachments()->create([
                'media_id' => $nepalBanner->id,
                'collection' => 'banner',
                'sort_order' => 0,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Contact Page Attachment
        |--------------------------------------------------------------------------
        */

        $contactPage = Page::where('slug', 'contact-us')->first();
        if ($contactPage) {
            $contactPage->mediaAttachments()->create([
                'media_id' => $nepalBanner->id, // Reusing the Nepal travel banner or a new one
                'collection' => 'banner',
                'sort_order' => 0,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Policy Pages Attachments (Terms, Privacy, Cancellation)
        |--------------------------------------------------------------------------
        */

        $policySlugs = [
            'terms-and-conditions',
            'privacy-policy',
            'cancellation-policy',
        ];

        foreach ($policySlugs as $slug) {
            $policyPage = Page::where('slug', $slug)->first();
            
            if ($policyPage) {
                // Avoid duplicate attachments if re-running seeders
                $policyPage->mediaAttachments()->updateOrCreate(
                    ['collection' => 'banner'],
                    [
                        'media_id' => $nepalBanner->id,
                        'sort_order' => 0,
                    ]
                );
            }
        }


    }


}