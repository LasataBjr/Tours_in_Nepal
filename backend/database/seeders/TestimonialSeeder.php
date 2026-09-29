<?php

namespace Database\Seeders;

use App\Models\Package;
use App\Models\Testimonial;
use Illuminate\Database\Seeder;

class TestimonialSeeder extends Seeder
{
    public function run(): void
    {
        $ebcPackage = Package::where('slug', 'everest-base-camp-trek-classic')->first();

        Testimonial::create([
            'package_id' => $ebcPackage?->id,
            'author_name' => 'Sarah Jenkins',
            'author_country' => 'United Kingdom',
            'rating' => 4,
            'content' => 'Doing the Everest Base Camp trek with Tours in Nepal was the adventure of a lifetime! Our guide Mingma was exceptionally professional, attentive to safety, and kept us laughing the whole way up.',
            'travel_date' => 'October 2025',
            'is_featured' => true,
            'status' => true,
        ]);

        Testimonial::create([
            'package_id' => $ebcPackage?->id,
            'author_name' => 'Liam O’Connor',
            'author_country' => 'Italy',
            'rating' => 4,
            'content' => 'Flawless organization from the airport pickup in Kathmandu to the final tea house. Highly recommend their services if you want a reliable and well-supported trek.',
            'travel_date' => 'January 2026',
            'is_featured' => true,
            'status' => true,
        ]);
    }
}