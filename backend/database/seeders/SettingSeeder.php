<?php

namespace Database\Seeders;

use App\Models\Setting;
use Illuminate\Database\Seeder;

class SettingSeeder extends Seeder
{
    public function run(): void
    {
        $defaultSettings = [
            // General Group
            ['group' => 'general', 'key' => 'site_title', 'value' => 'Tours in Nepal', 'type' => 'string'],
            ['group' => 'general', 'key' => 'site_tagline', 'value' => 'Explore Culture & Himalayan Beauty', 'type' => 'string'],
            ['group' => 'general', 'key' => 'currency_symbol', 'value' => '$', 'type' => 'string'],
            
            // Contact Group
            ['group' => 'contact', 'key' => 'company_name', 'value' => 'All Nepal Tours & Travels', 'type' => 'string'],
            ['group' => 'contact', 'key' => 'contact_email', 'value' => 'info@allnepaltour.com', 'type' => 'string'],
            ['group' => 'contact', 'key' => 'contact_phone', 'value' => '+977-1-4123456', 'type' => 'string'],
            ['group' => 'contact', 'key' => 'office_address', 'value' => 'Thamel, Kathmandu, Nepal', 'type' => 'string'],

            // Social Group
            ['group' => 'social', 'key' => 'facebook_url', 'value' => 'https://www.facebook.com/allnepaltour', 'type' => 'string'],
            ['group' => 'social', 'key' => 'instagram_url', 'value' => 'https://instagram.com', 'type' => 'string'],
        ];

        foreach ($defaultSettings as $setting) {
            Setting::updateOrCreate(['key' => $setting['key']], $setting);
        }
    }
}