<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    /**
     * Seed the initial static CMS pages.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | About Us
        |--------------------------------------------------------------------------
        */

        Page::updateOrCreate(
            [
                'slug' => 'about-us',
            ],
            [
                'title' => 'About Us',
                'content' => '<h2>Discover Nepal With Us</h2>
                    <p>We are a Nepal-based travel company dedicated to creating memorable journeys across the Himalayas. From trekking and cultural experiences to customized adventures, we help travelers discover Nepal safely and comfortably.</p>',
                'meta_title' => 'About Us | Tours in Nepal',
                'meta_description' => 'Learn more about Tours in Nepal and our mission to create unforgettable travel experiences across Nepal.',
                'status' => 'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Destinations
        |--------------------------------------------------------------------------
        */
        Page::updateOrCreate(
            [
                'slug' => 'destinations',
            ],
            [
                'title' => 'Explore Destinations',
                'content' => '<h2>Discover Your Next Himalayan Adventure</h2>
                    <p>Explore our curated regions across Nepal, from the majestic peaks of Everest and Annapurna to the tranquil lakes of Pokhara and the cultural heritage of Kathmandu.</p>',
                'meta_title' => 'Explore Destinations | Tours in Nepal',
                'meta_description' => 'Discover the best travel destinations, regions, and trekking areas in Nepal with Tours in Nepal.',
                'status' => 'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Contact Us
        |--------------------------------------------------------------------------
        */

        Page::updateOrCreate(
            [
                'slug' => 'contact-us',
            ],
            [
                'title' => 'Contact Us',
                'content' => '<h2>Get In Touch</h2>
                    <p>Have a question about a tour, destination, booking, or custom trip? Our travel team is ready to help you plan your journey through Nepal.</p>',
                'meta_title' => 'Contact Us | Tours in Nepal',
                'meta_description' => 'Contact Tours in Nepal for tour inquiries, bookings, customized trips, and travel assistance.',
                'status' => 'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Terms & Conditions
        |--------------------------------------------------------------------------
        */

        Page::updateOrCreate(
            [
                'slug' => 'terms-and-conditions',
            ],
            [
                'title' => 'Terms & Conditions',
                'content' => '<h2>Terms & Conditions</h2>
                    <p>These terms and conditions outline the rules and guidelines governing bookings and travel services provided by Tours in Nepal.</p>
                    <h3>Bookings</h3>
                    <p>All bookings are subject to availability and confirmation by our travel team.</p>
                    <h3>Payments</h3>
                    <p>Payment requirements depend on the selected package and applicable booking conditions.</p>',
                'meta_title' => 'Terms & Conditions | Tours in Nepal',
                'meta_description' => 'Read the booking, payment, cancellation, and travel terms and conditions for Tours in Nepal.',
                'status' => 'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Privacy Policy
        |--------------------------------------------------------------------------
        */

        Page::updateOrCreate(
            [
                'slug' => 'privacy-policy',
            ],
            [
                'title' => 'Privacy Policy',
                'content' => '<h2>Privacy Policy</h2>
                    <p>We respect your privacy and are committed to protecting the information you provide when using our website and travel services.</p>
                    <h3>Information We Collect</h3>
                    <p>We may collect information necessary to process inquiries, bookings, payments, and customer communications.</p>
                    <h3>How We Use Information</h3>
                    <p>Information is used to provide travel services, communicate with customers, process bookings, and improve our services.</p>',
                'meta_title' => 'Privacy Policy | Tours in Nepal',
                'meta_description' => 'Read the privacy policy explaining how Tours in Nepal collects and uses customer information.',
                'status' => 'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Cancellation Policy
        |--------------------------------------------------------------------------
        */

        Page::updateOrCreate(
            [
                'slug' => 'cancellation-policy',
            ],
            [
                'title' => 'Cancellation Policy',
                'content' => '<h2>Cancellation Policy</h2>
                    <p>Cancellation terms may vary depending on the selected tour package, departure date, suppliers, and timing of the cancellation request.</p>
                    <p>Please contact our travel team before making cancellation arrangements so that we can explain the applicable conditions for your booking.</p>',
                'meta_title' => 'Cancellation Policy | Tours in Nepal',
                'meta_description' => 'Review the cancellation policy and conditions applicable to Tours in Nepal bookings.',
                'status' =>'published',
            ]
        );

        /*
        |--------------------------------------------------------------------------
        | Inactive Test Page
        |--------------------------------------------------------------------------
        |
        | Useful later when testing the public PageController's
        | status filtering.
        |
        */

        Page::updateOrCreate(
            [
                'slug' => 'internal-test-page',
            ],
            [
                'title' => 'Internal Test Page',
                'content' => '<p>This page is intentionally inactive and should not be returned by the public API.</p>',
                'meta_title' => 'Internal Test Page',
                'meta_description' => 'Internal development page.',
                'status' => 'draft',
            ]
        );

        $this->command->info(
            'Static CMS pages seeded successfully.'
        );
    }
}

