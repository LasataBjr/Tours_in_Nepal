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
            PageSeeder::class,
            MediaSeeder::class,
            AboutSeeder::class,
            AboutMediaSeeder::class,            
            BlogSeeder::class,
            ContactPageSeeder::class, 
            TestimonialSeeder::class
        ]);
    }
}