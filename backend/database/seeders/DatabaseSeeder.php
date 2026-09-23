<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Register the Admin initialization routine chronologically first
        $this->call([
            AdminSeeder::class,
            CategorySeeder::class,
            DestinationSeeder::class,
            PackageSeeder::class,
            OfferSeeder::class,
            BookingSeeder::class,
            CustomerSeeder::class,
            CustomFieldDefinitionSeeder::class,
            MediaSeeder::class,
            PageSeeder::class,
            BlogCategorySeeder::class,
            BlogPostSeeder::class,
            ContactInquirySeeder::class, 
        ]);
    }
}