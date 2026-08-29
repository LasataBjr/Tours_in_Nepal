<?php

namespace Database\Seeders;

use App\Models\BlogCategory;
use App\Models\BlogPost;
use App\Models\Media;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class BlogSeeder extends Seeder
{
    /**
     * Seed blog categories and blog posts.
     */
    public function run(): void
    {
        /*
        |--------------------------------------------------------------------------
        | Find an existing admin user
        |--------------------------------------------------------------------------
        |
        | We reuse an existing user instead of creating duplicate admin users
        | every time this seeder is executed.
        |
        */

        $author = User::query()
            ->whereIn('role', ['super_admin', 'admin'])
            ->first();

        if (!$author) {
            $this->command->warn(
                'No admin user found. Blog seeding skipped.'
            );

            return;
        }

        /*
        |--------------------------------------------------------------------------
        | Optional Media
        |--------------------------------------------------------------------------
        |
        | If media already exists, use the first available media record as
        | featured media. If there is no media yet, blog posts will simply
        | have a NULL featured_media_id.
        |
        */

        $media = Media::query()->first();

        /*
        |--------------------------------------------------------------------------
        | Blog Categories
        |--------------------------------------------------------------------------
        */

        $categories = [];

        $categoryData = [
            [
                'name' => 'Travel Guides',
                'slug' => 'travel-guides',
                'description' => 'Useful travel guides, tips and practical information for exploring Nepal.',
                'sort_order' => 1,
            ],
            [
                'name' => 'Trekking',
                'slug' => 'trekking',
                'description' => 'Trekking routes, preparation guides and experiences from the Himalayas.',
                'sort_order' => 2,
            ],
            [
                'name' => 'Nepal Travel Tips',
                'slug' => 'nepal-travel-tips',
                'description' => 'Helpful tips for planning a safe, comfortable and memorable trip to Nepal.',
                'sort_order' => 3,
            ],
            [
                'name' => 'Culture & Heritage',
                'slug' => 'culture-heritage',
                'description' => 'Discover Nepalese culture, traditions, heritage sites and local experiences.',
                'sort_order' => 4,
            ],
        ];

        foreach ($categoryData as $data) {
            $categories[$data['slug']] = BlogCategory::updateOrCreate(
                [
                    'slug' => $data['slug'],
                ],
                [
                    'name' => $data['name'],
                    'description' => $data['description'],
                    'is_active' => true,
                    'sort_order' => $data['sort_order'],
                ]
            );
        }

        /*
        |--------------------------------------------------------------------------
        | Blog Posts
        |--------------------------------------------------------------------------
        */

        $posts = [
            [
                'title' => 'Best Time to Visit Nepal',
                'slug' => 'best-time-to-visit-nepal',
                'excerpt' => 'Discover the best seasons to visit Nepal for trekking, sightseeing, culture and adventure.',
                'content' => <<<'HTML'
<h2>Best Time to Visit Nepal</h2>

<p>Nepal can be visited throughout the year, but the ideal time depends on the type of experience you are looking for.</p>

<h3>Autumn</h3>

<p>Autumn is one of the most popular seasons for trekking. The skies are generally clear and mountain visibility is excellent.</p>

<h3>Spring</h3>

<p>Spring brings warmer temperatures and colorful rhododendron forests, making it another excellent season for trekking.</p>

<h3>Winter</h3>

<p>Lower-altitude destinations can be pleasant during winter, although high-altitude trekking routes can become very cold.</p>

<h3>Monsoon</h3>

<p>The monsoon season brings rain to much of Nepal. However, some regions such as Upper Mustang remain suitable for travel.</p>
HTML,
                'status' => 'published',
                'published_at' => now()->subDays(12),
                'meta_title' => 'Best Time to Visit Nepal | Tours in Nepal',
                'meta_description' => 'Learn about the best seasons for trekking, sightseeing and travelling around Nepal.',
                'categories' => [
                    'travel-guides',
                    'nepal-travel-tips',
                ],
            ],

            [
                'title' => 'Everest Base Camp Trek: Complete Guide',
                'slug' => 'everest-base-camp-trek-complete-guide',
                'excerpt' => 'Everything you need to know before starting the Everest Base Camp trek.',
                'content' => <<<'HTML'
<h2>Everest Base Camp Trek</h2>

<p>The Everest Base Camp trek is one of Nepal's most famous Himalayan adventures.</p>

<p>The journey combines mountain scenery, Sherpa culture, Buddhist monasteries and spectacular Himalayan landscapes.</p>

<h3>Preparation</h3>

<p>Good physical preparation is important before beginning the trek. You should also understand altitude sickness and the importance of gradual acclimatization.</p>

<h3>What to Pack</h3>

<p>Warm clothing, trekking boots, a sleeping bag, water bottles, sun protection and basic medical supplies are among the important items to consider.</p>

<h3>Acclimatization</h3>

<p>Allowing enough time for acclimatization is one of the most important aspects of a successful high-altitude trek.</p>
HTML,
                'status' => 'published',
                'published_at' => now()->subDays(8),
                'meta_title' => 'Everest Base Camp Trek Complete Guide',
                'meta_description' => 'A practical guide to preparing for the Everest Base Camp trek in Nepal.',
                'categories' => [
                    'trekking',
                    'travel-guides',
                ],
            ],

            [
                'title' => '10 Things to Know Before Travelling to Nepal',
                'slug' => '10-things-to-know-before-travelling-to-nepal',
                'excerpt' => 'Planning your first trip to Nepal? Here are ten practical things you should know.',
                'content' => <<<'HTML'
<h2>10 Things to Know Before Travelling to Nepal</h2>

<p>Nepal is a diverse destination with mountains, cities, temples, wildlife and unique cultural experiences.</p>

<ol>
<li>Carry some Nepalese currency for smaller purchases.</li>
<li>Respect local customs and traditions.</li>
<li>Prepare appropriately for changing weather.</li>
<li>Allow extra travel time on mountain roads.</li>
<li>Stay hydrated while trekking.</li>
<li>Take altitude seriously.</li>
<li>Keep copies of important travel documents.</li>
<li>Try local Nepalese cuisine.</li>
<li>Respect religious sites.</li>
<li>Travel responsibly and protect the environment.</li>
</ol>
HTML,
                'status' => 'published',
                'published_at' => now()->subDays(5),
                'meta_title' => '10 Things to Know Before Travelling to Nepal',
                'meta_description' => 'Practical Nepal travel tips for first-time visitors.',
                'categories' => [
                    'nepal-travel-tips',
                    'travel-guides',
                ],
            ],

            [
                'title' => 'Exploring the Cultural Heritage of Kathmandu Valley',
                'slug' => 'exploring-cultural-heritage-kathmandu-valley',
                'excerpt' => 'Explore temples, courtyards and historic cities across the Kathmandu Valley.',
                'content' => <<<'HTML'
<h2>Cultural Heritage of Kathmandu Valley</h2>

<p>The Kathmandu Valley is home to some of Nepal's most important cultural and historical landmarks.</p>

<p>Visitors can explore ancient temples, traditional courtyards, monasteries and historic royal cities.</p>

<h3>Heritage Sites</h3>

<p>The valley contains numerous important heritage sites and offers travelers a unique opportunity to experience Nepalese history and architecture.</p>

<p>Taking time to explore local neighborhoods beyond the main tourist attractions can also provide a deeper understanding of Kathmandu Valley culture.</p>
HTML,
                'status' => 'published',
                'published_at' => now()->subDays(2),
                'meta_title' => 'Cultural Heritage of Kathmandu Valley',
                'meta_description' => 'Discover the history, architecture and cultural heritage of Kathmandu Valley.',
                'categories' => [
                    'culture-heritage',
                    'travel-guides',
                ],
            ],

            /*
            |--------------------------------------------------------------------------
            | Draft Post
            |--------------------------------------------------------------------------
            |
            | This MUST NOT appear in the Public API.
            |
            */

            [
                'title' => 'Upcoming Nepal Trekking Routes',
                'slug' => 'upcoming-nepal-trekking-routes',
                'excerpt' => 'A preview of new trekking routes that will be featured on Tours in Nepal.',
                'content' => <<<'HTML'
<h2>Upcoming Nepal Trekking Routes</h2>

<p>This article is currently being prepared by our editorial team.</p>

<p>More information about upcoming trekking routes will be published soon.</p>
HTML,
                'status' => 'draft',
                'published_at' => null,
                'meta_title' => 'Upcoming Nepal Trekking Routes',
                'meta_description' => 'Preview of upcoming trekking routes in Nepal.',
                'categories' => [
                    'trekking',
                ],
            ],

            /*
            |--------------------------------------------------------------------------
            | Archived Post
            |--------------------------------------------------------------------------
            |
            | This MUST NOT appear in the Public API.
            |
            */

            [
                'title' => 'Nepal Travel Update 2024',
                'slug' => 'nepal-travel-update-2024',
                'excerpt' => 'An older Nepal travel update kept for historical reference.',
                'content' => <<<'HTML'
<h2>Nepal Travel Update 2024</h2>

<p>This article contains historical travel information and is no longer actively published.</p>
HTML,
                'status' => 'archived',
                'published_at' => now()->subYears(2),
                'meta_title' => 'Nepal Travel Update 2024',
                'meta_description' => 'Historical Nepal travel information.',
                'categories' => [
                    'nepal-travel-tips',
                ],
            ],
        ];

        /*
        |--------------------------------------------------------------------------
        | Create / Update Posts
        |--------------------------------------------------------------------------
        */

        foreach ($posts as $postData) {
            $postCategories = $postData['categories'];

            unset($postData['categories']);

            $post = BlogPost::updateOrCreate(
                [
                    'slug' => $postData['slug'],
                ],
                [
                    'title' => $postData['title'],
                    'excerpt' => $postData['excerpt'],
                    'content' => $postData['content'],
                    'status' => $postData['status'],
                    'published_at' => $postData['published_at'],
                    'author_id' => $author->id,
                    'meta_title' => $postData['meta_title'],
                    'meta_description' => $postData['meta_description'],
                    'featured_media_id' => $media?->id,
                ]
            );

            /*
            |--------------------------------------------------------------------------
            | Sync Categories
            |--------------------------------------------------------------------------
            */

            $categoryIds = [];

            foreach ($postCategories as $categorySlug) {
                if (isset($categories[$categorySlug])) {
                    $categoryIds[] = $categories[$categorySlug]->id;
                }
            }

            $post->categories()->sync($categoryIds);
        }

        /*
        |--------------------------------------------------------------------------
        | Seeder Summary
        |--------------------------------------------------------------------------
        */

        $this->command->info('Blog seeding completed successfully.');

        $this->command->info(
            'Categories created/updated: ' . count($categories)
        );

        $this->command->info(
            'Blog posts created/updated: ' . count($posts)
        );

        $this->command->info(
            'Author used: ' . $author->name . ' (ID: ' . $author->id . ')'
        );

        if ($media) {
            $this->command->info(
                'Featured media used: Media ID ' . $media->id
            );
        } else {
            $this->command->warn(
                'No media record found. Blog posts were created without featured images.'
            );
        }
    }
}