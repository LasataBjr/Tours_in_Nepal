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
use App\Http\Controllers\Api\V1\Admin\DashboardController ;
use App\Http\Controllers\Api\V1\Admin\PackageController as AdminPackageController;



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
    | Admin Infrastructure Namespace Group
    |-------------------------------------------------------------------------- 
    */ 
    Route::prefix('admin')->group(function () { 
        
        // Public administrative login gateway
        Route::post('/login', [AuthController::class, 'login']); 
            
        // Protected administrator endpoints: Fully guarded by Sanctum Middleware
        Route::middleware('auth:sanctum')->group(function () { 
            
            Route::get('/me', [AuthController::class, 'me']); 
            Route::post('/logout', [AuthController::class, 'logout']); 
            
            // Secure Dashboard Statistics Metric Pipeline Channel
            // Safely nested inside the security wall on an administration prefix layout
            Route::get('/dashboard', [DashboardController::class, 'index']); 
            
            // Secure Administrative Package Inventory Management Routes Channel
            Route::get('/packages', [AdminPackageController::class, 'index']);
            Route::get('/packages/{id}', [AdminPackageController::class, 'show']);
            Route::post('/packages', [AdminPackageController::class, 'store']);
            Route::match(['put', 'patch'], '/packages/{package}', [AdminPackageController::class, 'update']);
            Route::delete('/packages/{package}', [AdminPackageController::class, 'destroy']);

            // Secure Administrative Destination Management Routes Channel — ADDED HERE:
            Route::get('/destinations', [AdminDestinationController::class, 'index']);
            Route::get('/destinations/{id}', [AdminDestinationController::class, 'show']);
            Route::post('/destinations', [AdminDestinationController::class, 'store']);
            Route::match(['put', 'patch'], '/destinations/{destination}', [AdminDestinationController::class, 'update']);
            Route::delete('/destinations/{destination}', [AdminDestinationController::class, 'destroy']);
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