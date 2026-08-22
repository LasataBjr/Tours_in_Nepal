<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class AdminSeeder extends Seeder
{
    /**
     * Run the database seeds to initialize administrative access layers.
     */
    public function run(): void
    {
        // Generate the master Super Admin account
        User::updateOrCreate(
            ['email' => 'superadmin@toursinnepal.com'], // Lock lookups by unique email target
            [
                'name' => 'Super Admin',
                'password' => Hash::make('SuperSecret2026!'), // Secure initial text hash keys
                'role' => 'super_admin',
                'status' => 'active',
                'last_login_at' => null,
            ]
        );

        // Generate a standard daily Admin operator account
        User::updateOrCreate(
            ['email' => 'admin@toursinnepal.com'],
            [
                'name' => 'Admin',
                'password' => Hash::make('AdminSecret2026!'),
                'role' => 'admin',
                'status' => 'active',
                'last_login_at' => null,
            ]
        );

        $this->command->info('Administrative users layer seeded successfully.');
        $this->command->warn('Credentials compiled: superadmin@toursinnepal.com / admin@toursinnepal.com');
    }
}
