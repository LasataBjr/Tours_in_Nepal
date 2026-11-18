<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\CustomTripInquiry;
use App\Models\ContactInquiry;
use App\Models\Customer;
use App\Models\Package;
use App\Models\Payment;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    /**
     * Return comprehensive dashboard statistics and recent operational activity.
     * Accessible via: GET /api/v1/admin/dashboard
     */
    public function index(): JsonResponse
    {
        // ---------------------------------------------------------
        // CORE COUNTS
        // ---------------------------------------------------------
        $stats = [
            'packages' => Package::where('status', 'active')->count(),
            'customers' => Customer::count(),
            'bookings' => Booking::count(),
            'pending_bookings' => Booking::whereIn('status', [
                'pending',
                'awaiting_payment',
            ])->count(),
            'confirmed_bookings' => Booking::where('status', 'confirmed')->count(),
            'pending_payments' => Payment::where('status', 'pending')->count(),
            'new_inquiries' => CustomTripInquiry::where('status', 'new')->count(),
            'contact_inquiries' => ContactInquiry::count(),
            'new_contact_inquiries' => ContactInquiry::where('status', 'new')->count(),
        ];

        // ---------------------------------------------------------
        // AUTHORITATIVE REVENUE SUMS
        // ---------------------------------------------------------
        $revenue = Payment::where('status', 'completed')->sum('amount');

        // ---------------------------------------------------------
        // RECENT BOOKINGS (Stream data optimized for React lists)
        // ---------------------------------------------------------
        $recentBookings = Booking::with([
                'customer:id,first_name,last_name,email',
                'package:id,title,slug',
            ])
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'status' => $booking->status,
                    'traveller_count' => $booking->traveller_count,
                    'total_amount' => $booking->total_amount,
                    'currency' => $booking->currency,
                    
                    'customer' => $booking->customer ? [
                        'id' => $booking->customer->id,
                        'name' => trim($booking->customer->first_name . ' ' . $booking->customer->last_name),
                        'email' => $booking->customer->email,
                    ] : null,

                    'package' => $booking->package ? [
                        'id' => $booking->package->id,
                        'title' => $booking->package->title,
                        'slug' => $booking->package->slug,
                    ] : null,

                    'created_at' => $booking->created_at,
                ];
            });

        // ---------------------------------------------------------
        // RECENT CUSTOM TRIP INQUIRIES
        // ---------------------------------------------------------
        $recentInquiries = CustomTripInquiry::with([
                'customer:id,first_name,last_name,email',
                'package:id,title,slug',
            ])
            ->latest()
            ->limit(5)
            ->get()
            ->map(function ($inquiry) {
                return [
                    'id' => $inquiry->id,
                    'status' => $inquiry->status,
                    'travel_date' => $inquiry->travel_date,
                    'flexible_date' => $inquiry->flexible_date,
                    'traveller_count' => $inquiry->traveller_count,
                    'budget' => $inquiry->budget,
                    'budget_currency' => $inquiry->budget_currency,

                    'customer' => $inquiry->customer ? [
                        'id' => $inquiry->customer->id,
                        'name' => trim($inquiry->customer->first_name . ' ' . $inquiry->customer->last_name),
                        'email' => $inquiry->customer->email,
                    ] : null,

                    'package' => $inquiry->package ? [
                        'id' => $inquiry->package->id,
                        'title' => $inquiry->package->title,
                        'slug' => $inquiry->package->slug,
                    ] : null,

                    'created_at' => $inquiry->created_at,
                ];
            });

        // ---------------------------------------------------------
        // UPCOMING CONFIRMED TOUR GROUPS
        // ---------------------------------------------------------
        $upcomingBookings = Booking::with([
                'customer:id,first_name,last_name',
                'package:id,title',
                'departure:id,package_id,start_date,end_date',
            ])
            ->where('status', 'confirmed')
            ->whereHas('departure', function ($query) {
                $query->where('start_date', '>=', now()->toDateString());
            })
            ->limit(5)
            ->get()
            ->map(function ($booking) {
                return [
                    'id' => $booking->id,
                    'booking_reference' => $booking->booking_reference,
                    'traveller_count' => $booking->traveller_count,
                    'customer_name' => $booking->customer ? trim($booking->customer->first_name . ' ' . $booking->customer->last_name) : null,
                    'package' => $booking->package?->title,
                    'departure' => $booking->departure ? [
                        'start_date' => $booking->departure->start_date,
                        'end_date' => $booking->departure->end_date,
                    ] : null,
                ];
            });

        // ---------------------------------------------------------
        // JSON DELIVERY
        // ---------------------------------------------------------
        return response()->json([
            'success' => true,
            'data' => [
                'stats' => array_merge($stats, ['revenue' => (float) $revenue]),
                'recent_bookings' => $recentBookings,
                'recent_inquiries' => $recentInquiries,
                'upcoming_bookings' => $upcomingBookings,
            ],
        ], 200);
    }
}
