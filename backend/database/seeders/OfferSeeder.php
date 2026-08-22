<?php

namespace Database\Seeders;

use App\Models\Offer; 
use App\Models\Package;
use Illuminate\Database\Seeder;

class OfferSeeder extends Seeder
{
    /** * Seed promotional offers and connect them to tour packages. */ 
    public function run(): void { 

        // Autumn Adventure Offer
       
        $everestPackage = Package::where( 'slug', 'everest-base-camp-trek-classic' )->firstOrFail(); 
        // Percentage-based discount
        $autumnOffer = Offer::updateOrCreate( [ 
                                'code' => 'AUTUMN10', 
                            ],
                            [ 
                                'name' => 'Autumn Adventure - 10% Off', 
                                'discount_type' => 'percentage', 
                                'discount_value' => 10, 
                                'start_date' => now()->subDays(7), 
                                'end_date' => now()->addMonths(2), 
                                'status' => true,
                             ] ); 
                                
                            $autumnOffer->packages()->syncWithoutDetaching(
                                [ $everestPackage->id, ]
                            );

        $earlyBirdOffer = Offer::updateOrCreate( 
            [ 'code' => 'EARLYBIRD100', ], 
            [ 
                'name' => 'Early Bird - $100 Off', 
                'discount_type' => 'fixed', 
                'discount_value' => 100, 
                'start_date' => now()->subDays(1), 
                'end_date' => now()->addMonths(3), 
                'status' => true, 
            ] ); 
            
            $earlyBirdOffer->packages()->syncWithoutDetaching(
                [ $everestPackage->id, ]
            );

        $this->command->info( 'Offer campaigns and package relationships seeded successfully.' );
    }
}
