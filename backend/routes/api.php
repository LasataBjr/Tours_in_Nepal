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
use App\Http\Controllers\Api\V1\Public\BlogCategoryController;
use App\Http\Controllers\Api\V1\Public\BlogPostController;
use App\Http\Controllers\Api\V1\Public\ContactInquiryController;
use App\Http\Controllers\Api\V1\Public\TestimonialController;
use App\Http\Controllers\Api\V1\Public\SettingController;


//Admin
use App\Http\Controllers\Api\V1\Admin\AuthController;
use App\Http\Controllers\Api\V1\Admin\DashboardController ;
use App\Http\Controllers\Api\V1\Admin\PackageController as AdminPackageController;
use App\Http\Controllers\Api\V1\Admin\DestinationController as AdminDestinationController;
use App\Http\Controllers\Api\V1\Admin\CategoryController as AdminCategoryController;
use App\Http\Controllers\Api\V1\Admin\ItineraryController as AdminItineraryController;
use App\Http\Controllers\Api\V1\Admin\PackageDepartureController as AdminDepartureController;
use App\Http\Controllers\Api\V1\Admin\PackagePricingController as AdminPackagePricingController;
use App\Http\Controllers\Api\V1\Admin\OfferController as AdminOfferController;
use App\Http\Controllers\Api\V1\Admin\BookingController as AdminBookingController;
use App\Http\Controllers\Api\V1\Admin\CustomTripInquiryController as AdminInquiryController;
use App\Http\Controllers\Api\V1\Admin\PageController as AdminPageController;
use App\Http\Controllers\Api\V1\Admin\CustomerController as AdminCustomerController;
use App\Http\Controllers\Api\V1\Admin\PaymentController as AdminPaymentController;
use App\Http\Controllers\Api\V1\Admin\CustomFieldController as AdminCustomFieldController;
use App\Http\Controllers\Api\V1\Admin\MediaController as AdminMediaController;
use App\Http\Controllers\Api\V1\Admin\BlogCategoryController as AdminBlogCategoryController;
use App\Http\Controllers\Api\V1\Admin\BlogPostController as AdminBlogPostController;
use App\Http\Controllers\Api\V1\Admin\TestimonialController as AdminTestimonialController;
use App\Http\Controllers\Api\V1\Admin\ContactInquiryController as AdminContactInquiryController;
use App\Http\Controllers\Api\V1\Admin\SettingController as AdminSettingController;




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

            Route::put('/change-password', [AuthController::class, 'changePassword']);
            
            // Secure Dashboard Statistics Metric Pipeline Channel
            // Safely nested inside the security wall on an administration prefix layout
            Route::get('/dashboard', [DashboardController::class, 'index']); 
            
            // Secure Administrative Package Inventory Management Routes Channel
            Route::get('/packages', [AdminPackageController::class, 'index']);
            Route::get('/packages/{id}', [AdminPackageController::class, 'show']);
            Route::post('/packages', [AdminPackageController::class, 'store']);
            Route::match(['put', 'patch'], '/packages/{package}', [AdminPackageController::class, 'update']);
            Route::delete('/packages/{package}', [AdminPackageController::class, 'destroy']);

            // Secure Administrative Destination Management Routes Channel 
            Route::get('/destinations', [AdminDestinationController::class, 'index']);
            Route::get('/destinations/{id}', [AdminDestinationController::class, 'show']);
            Route::post('/destinations', [AdminDestinationController::class, 'store']);
            Route::match(['put', 'patch'], '/destinations/{destination}', [AdminDestinationController::class, 'update']);
            Route::delete('/destinations/{destination}', [AdminDestinationController::class, 'destroy']);

            // Secure Administrative Category Management Routes Channel
            Route::get('/categories', [AdminCategoryController::class, 'index']);
            Route::get('/categories/{id}', [AdminCategoryController::class, 'show']);
            Route::post('/categories', [AdminCategoryController::class, 'store']);
            Route::match(['put', 'patch'], '/categories/{category}', [AdminCategoryController::class, 'update']);
            Route::delete('/categories/{category}', [AdminCategoryController::class, 'destroy']);

            // Secure Administrative Package Pricing Management Routes
            Route::get('/packages/{package}/pricings', [AdminPackagePricingController::class, 'index']);
            Route::post('/packages/{package}/pricings', [AdminPackagePricingController::class, 'store']);
            Route::get('/pricings/{pricing}', [AdminPackagePricingController::class, 'show']);
            Route::match(['put', 'patch'], '/pricings/{pricing}', [AdminPackagePricingController::class, 'update']);
            Route::delete('/pricings/{pricing}', [AdminPackagePricingController::class, 'destroy']);

             // Secure Administrative Itinerary Sub-Logistics Management Channel 
            Route::get('/packages/{package}/itineraries', [AdminItineraryController::class, 'index']);
            Route::post('/packages/{package}/itineraries', [AdminItineraryController::class, 'store']);
            Route::get('/itineraries/{itinerary}', [AdminItineraryController::class, 'show']);
            Route::match(['put', 'patch'], '/itineraries/{itinerary}', [AdminItineraryController::class, 'update']);
            Route::delete('/itineraries/{itinerary}', [AdminItineraryController::class, 'destroy']);

            // Secure Administrative Package Departures Inventory Calendar Channel
            Route::get('/packages/{package}/departures', [AdminDepartureController::class, 'index']);
            Route::post('/packages/{package}/departures', [AdminDepartureController::class, 'store']);
            Route::get('/departures/{departure}', [AdminDepartureController::class, 'show']);
            Route::match(['put', 'patch'], '/departures/{departure}', [AdminDepartureController::class, 'update']);
            Route::delete('/departures/{departure}', [AdminDepartureController::class, 'destroy']);
        
            // Secure Administrative Marketing Coupon Engine Channel
            Route::get('/offers', [AdminOfferController::class, 'index']);
            Route::get('/offers/{id}', [AdminOfferController::class, 'show']);
            Route::post('/offers', [AdminOfferController::class, 'store']);
            Route::match(['put', 'patch'], '/offers/{id}', [AdminOfferController::class, 'update']);
            Route::delete('/offers/{id}', [AdminOfferController::class, 'destroy']);

             // Secure Administrative Booking and Transaction Management Channel 
            Route::get('/bookings', [AdminBookingController::class, 'index']);
            Route::get('/bookings/{id}', [AdminBookingController::class, 'show']);
            Route::post('/bookings', [AdminBookingController::class, 'store']); // Admin-side booking initialization gate
            Route::patch('/bookings/{id}/status', [AdminBookingController::class, 'updateStatus']); // State lane switch driver
            Route::get('/bookings/{id}/payments', [AdminBookingController::class, 'payments']);

            // Secure Administrative CRM Custom Trip Inquiry Channel 
            Route::get('/custom-trip-inquiries', [AdminInquiryController::class, 'index']);
            Route::get('/custom-trip-inquiries/{id}', [AdminInquiryController::class, 'show']);
            Route::patch('/custom-trip-inquiries/{id}', [AdminInquiryController::class, 'update']);

            // Secure Administrative Headless CMS Pages Management Channel
            Route::get('/pages', [AdminPageController::class, 'index']);
            Route::get('/pages/{id}', [AdminPageController::class, 'show']);
            Route::match(['put', 'patch'], '/pages/{page}', [AdminPageController::class, 'update']);

             // Secure Administrative CRM Customer Profile Directory Channel 
            Route::get('/customers', [AdminCustomerController::class, 'index']);
            Route::get('/customers/{id}', [AdminCustomerController::class, 'show']);
            Route::match(['put', 'patch'], '/customers/{id}', [AdminCustomerController::class, 'update']);

            // Secure Administrative Financial Payment Auditing Channel 
            Route::get('/payments', [AdminPaymentController::class, 'index']);
            Route::get('/payments/{id}', [AdminPaymentController::class, 'show']);
            Route::patch('/payments/{id}/status', [AdminPaymentController::class, 'updateStatus']); // Super Admin Override Gateway
            Route::patch('/payments/{id}/approve-manual', [AdminPaymentController::class, 'approveManualPayment']); // Approve a manual payment transaction
            Route::patch('/payments/{id}/reject-manual', [AdminPaymentController::class, 'rejectManualPayment']);

             // Secure Administrative Advanced Custom Fields (ACF) Engine Layer Channel
            Route::get('/custom-fields', [AdminCustomFieldController::class, 'index']);
            Route::get('/custom-fields/{id}', [AdminCustomFieldController::class, 'show']);
            Route::post('/custom-fields', [AdminCustomFieldController::class, 'store']); // Super Admin blueprint rule writer
            Route::match(['put', 'patch'], '/custom-fields/{id}', [AdminCustomFieldController::class, 'update']);
            Route::post('/custom-fields/sync-values', [AdminCustomFieldController::class, 'syncValues']); // Core EAV Value Synchronization worker
            Route::delete('/custom-fields/{id}', [AdminCustomFieldController::class, 'destroy']); // Super Admin cascade metadata purger

            // Secure Administrative Media Management Layer
            Route::prefix('media')->group(function () {
                Route::get('/', [AdminMediaController::class, 'index']); // Media library                
                Route::post('/', [AdminMediaController::class, 'store']);// Upload media               
                Route::post('/attachments', [AdminMediaController::class, 'attach']); // Attach existing media to Package/Destination/Page
                Route::patch('/attachments/{id}', [AdminMediaController::class, 'updateAttachment']);
                Route::delete('/attachments/{id}', [AdminMediaController::class, 'detach']);
                Route::get('/{id}', [AdminMediaController::class, 'show']);
                Route::delete('/{id}', [AdminMediaController::class, 'destroy']);
            });           
            
            //Secure Administrative Blog Categories
            Route::get('/blog-categories', [AdminBlogCategoryController::class, 'index']);
            Route::post('/blog-categories', [AdminBlogCategoryController::class, 'store']);
            Route::get('/blog-categories/{id}', [AdminBlogCategoryController::class, 'show']);
            Route::match(['put', 'patch'], '/blog-categories/{id}', [AdminBlogCategoryController::class, 'update']);
            Route::delete('/blog-categories/{id}', [AdminBlogCategoryController::class, 'destroy']);

            // Secure Administrative Blog Posts
            Route::get('/blog-posts', [AdminBlogPostController::class, 'index']);
            Route::post('/blog-posts', [AdminBlogPostController::class, 'store']);
            Route::get('/blog-posts/{id}', [AdminBlogPostController::class, 'show']);
            Route::match(['put', 'patch'], '/blog-posts/{id}', [AdminBlogPostController::class, 'update']);
            Route::delete('/blog-posts/{id}', [AdminBlogPostController::class, 'destroy']);

            
            Route::get('/contact-inquiries', [AdminContactInquiryController::class, 'index']);
            Route::get('/contact-inquiries/{id}', [AdminContactInquiryController::class, 'show']);
            Route::patch('/contact-inquiries/{id}', [AdminContactInquiryController::class, 'update']);

            // Testimonials
            Route::get('/testimonials', [AdminTestimonialController::class, 'index']);
            Route::get('/testimonials/{testimonial}', [AdminTestimonialController::class, 'show']);
            Route::post('/testimonials', [AdminTestimonialController::class, 'store']);
            Route::match(['put', 'patch'], '/testimonials/{testimonial}', [AdminTestimonialController::class, 'update']);
            Route::delete('/testimonials/{testimonial}', [AdminTestimonialController::class, 'destroy']);

            // Secure Administrative System Settings Management Channel
            Route::get('/settings', [AdminSettingController::class, 'index']);
            Route::match(['put', 'patch'], '/settings', [AdminSettingController::class, 'update']); 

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
    Route::get('/bookings/{bookingReference}/payment', [BookingController::class, 'paymentDetails']);
    Route::get('/bookings/{bookingReference}/confirmation', [BookingController::class, 'paymentConfirmation']);

    //Financial Gateway Communication Channels
    Route::prefix('payments')->middleware('throttle:10,1')->group(function () {
        Route::post('/initiate', [PaymentController::class, 'initiate']);
        Route::post('/verify', [PaymentController::class, 'verify']);
        Route::post('/manual', [PaymentController::class, 'createManualPayment']);
        Route::post('/manual/proof', [PaymentController::class, 'submitManualPaymentProof']);
    });

    // Gateway callback
    Route::get('/payments/khalti/callback', [PaymentController::class, 'khaltiCallback'])->name('payments.khalti.callback');

    //Offer Promotion
    Route::get('/offers', [OfferController::class, 'index']);
    Route::get('/offers/verify', [OfferController::class, 'verify']);

    //Pages
    Route::get('/pages/{slug}', [PageController::class, 'show']);

    //Contact Inquiry
    Route::post('/contact-inquiries', [ContactInquiryController::class, 'store']);

    //Blog Post
    Route::get('/blog', [BlogPostController::class, 'index']);
    Route::get('/blog/{slug}', [BlogPostController::class, 'show']);    // Blog Categories
    Route::get('/blog-categories', [BlogCategoryController::class, 'index']);
    Route::get('/blog-categories/{slug}', [BlogCategoryController::class, 'show']);

    Route::get('/testimonials', [TestimonialController::class, 'index']);

    //Settings
    Route::get('/settings', [SettingController::class, 'index']);
});
