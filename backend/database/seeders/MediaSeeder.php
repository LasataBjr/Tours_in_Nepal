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
        /*
        |--------------------------------------------------------------------------
        | Find Existing Parent Records
        |--------------------------------------------------------------------------
        |
        | We attach sample media to existing Package, Destination and Page
        | records instead of creating duplicate parent records.
        |
        */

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
            'file_path' => 'C:\Users\champ\Downloads\everest-cover.jpg',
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
            'file_path' => 'C:\Users\champ\Downloads\himalayan-landscape.jpg',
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
            'file_path' => 'C:\Users\champ\Downloads\pokhara-lake.jpg',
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
            'file_path' => 'C:\Users\champ\Downloads\nepal-travel-banner.jpg',
            'disk' => 'public',
            'mime_type' => 'image/jpeg',
            'file_size' => 845210,
            'alt_text' => 'Travel through Nepal',
            'caption' => 'Discover the mountains, culture and landscapes of Nepal.',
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
        | Destination Attachment
        |--------------------------------------------------------------------------
        */

        if ($destination) {

            $destination->mediaAttachments()->create([
                'media_id' => $pokharaImage->id,
                'collection' => 'cover',
                'sort_order' => 0,
            ]);
        }

        /*
        |--------------------------------------------------------------------------
        | Page Attachment
        |--------------------------------------------------------------------------
        */

        if ($page) {

            $page->mediaAttachments()->create([
                'media_id' => $nepalBanner->id,
                'collection' => 'banner',
                'sort_order' => 0,
            ]);
        }
    }
}