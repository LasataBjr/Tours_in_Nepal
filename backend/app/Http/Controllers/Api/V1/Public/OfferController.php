<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Offer;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class OfferController extends Controller
{
    /**
     * Display a listing of all currently active public promotions.
     * Privately screens out coupon codes to prevent broad scraping.
     * Accessible via: GET /api/v1/offers
     */
    public function index(): JsonResponse
    {
        $currentDate = now();
        $offers = Offer::where('status', true)
            ->where(function ($query) use ($currentDate) {
                $query->whereNull('start_date')
                      ->orWhere('start_date', '<=', $currentDate);
            })
            ->where(function ($query) use ($currentDate) {
                $query->whereNull('end_date')
                      ->orWhere('end_date', '>=', $currentDate);
            })
            ->orderBy('created_at', 'desc')
            // CODE STRIPPED: Excludes raw promo keys from the open storefront catalog index loop
            ->get(['id', 'name', 'discount_type', 'discount_value', 'start_date', 'end_date']);

        return response()->json([
            'success' => true,
            'data' => $offers
        ], 200);
    }

    /**
     * Look up and validate a specific promo/coupon code typed by a customer at checkout.
     * Accessible via: GET /api/v1/offers/verify?code=AUTUMN10
     */
    public function verify(Request $request): JsonResponse
    {
        $code = $request->query('code');

        if (empty($code)) {
            return response()->json([
                'success' => false,
                'message' => 'Promo code parameter is missing from the request URL.'
            ], 400);
        }

        $currentDate = now();
        $offer = Offer::where('code', strtoupper($code))
            ->where('status', true)
            ->where(function ($query) use ($currentDate) {
                $query->whereNull('start_date')
                      ->orWhere('start_date', '<=', $currentDate);
            })
            ->where(function ($query) use ($currentDate) {
                $query->whereNull('end_date')
                      ->orWhere('end_date', '>=', $currentDate);
            })
            ->with(['packages:id,title,slug']) 
            ->first();

        if (!$offer) {
            return response()->json([
                'success' => false,
                'message' => 'This promo code is invalid, expired, or does not exist.'
            ], 404);
        }

        // Returns configuration parameters solely because the customer provided the token
        return response()->json([
            'success' => true,
            'message' => 'Promo code applied successfully.',
            'data' => [
                'id' => $offer->id,
                'name' => $offer->name,
                'code' => $offer->code,
                'discount_type' => $offer->discount_type,
                'discount_value' => (float) $offer->discount_value, 
                'applicable_packages' => $offer->packages->map(fn($p) => [
                    'id' => $p->id,
                    'title' => $p->title,
                    'slug' => $p->slug,
                ])
            ]
        ], 200);
    }
}
