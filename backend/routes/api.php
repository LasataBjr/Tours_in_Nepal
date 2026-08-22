<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

//Public
use App\Http\Controllers\Api\V1\Public\PackageController;
use App\Http\Controllers\Api\V1\Public\DestinationController;
use App\Http\Controllers\Api\V1\Public\CategoryController;
use App\Http\Controllers\Api\V1\Public\PageController;
use App\Http\Controllers\Api\V1\Public\CustomTripInquiryController;
use App\Http\Controllers\Api\V1\Public\BookingController;
use App\Http\Controllers\Api\V1\Public\PaymentController;
use App\Http\Controllers\Api\V1\Public\OfferController;

//Admin
use App\Http\Controllers\Api\V1\Admin\AuthController;



Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::prefix('v1')->group(function () {

    Route::get('/test', function () {
        return response()->json([
            'success' => true,
            'message' => 'Tours in Nepal API is working.',
        ]);
    });

    /* 
    |-------------------------------------------------------------------------- 
    | Admin Authentication 
    |-------------------------------------------------------------------------- */ 
    Route::prefix('admin')->group(function () { 
        // Public admin login 
        Route::post('/login', 
            [ AdminAuthController::class, 
              'login' 
            ]); 
            
        // Protected administrator endpoints 
        Route::middleware('auth:sanctum')->group(function () { 
            Route::get('/me', [ 
                AdminAuthController::class, 
                'me' 
            ]); 
            
            Route::post('/logout', [ 
                AdminAuthController::class, 
                'logout' 
            ]); 
        });
    }); 

     /*
    |--------------------------------------------------------------------------
    | Public Routes
    |--------------------------------------------------------------------------
    */
    //Packages
    Route::get('/packages', [PackageController::class, 'index']);
    Route::get('/packages/{slug}', [PackageController::class, 'show']);

    // Public Destination Catalog Routes
    Route::get('/destinations', [DestinationController::class, 'index']);
    Route::get('/destinations/{slug}', [DestinationController::class, 'show']);
    
    // Categories
    Route::get('/categories', [CategoryController::class, 'index']);
    Route::get('/categories/{slug}', [CategoryController::class, 'show']);

    // Public Write Gateways: Lead Acquisition Pipeline
    Route::post('/custom-trip-inquiries', [CustomTripInquiryController::class, 'store']);

    //Booking
    Route::post('/bookings', [BookingController::class, 'store']);

    //Financial Gateway Communication Channels
    Route::post('/payments/initiate', [PaymentController::class, 'initiate']);
    Route::post('/payments/verify', [PaymentController::class, 'verify']);

    //Offer Promotion
    Route::get('/offers', [OfferController::class, 'index']);
    Route::get('/offers/verify', [OfferController::class, 'verify']);

    //Pages
    Route::get('/pages/{slug}', [PageController::class, 'show']);
});