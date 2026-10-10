<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Setting;
use Illuminate\Http\JsonResponse;

class SettingController extends Controller
{
    /**
     * Public endpoint to fetch global site configurations for the storefront.
     * Accessible via: GET /api/v1/settings
     */
    public function index(): JsonResponse
    {
        // Pluck key-value map for frontend global consumption
        $settings = Setting::all()->pluck('value', 'key');

        return response()->json([
            'success' => true,
            'data' => $settings,
        ], 200);
    }
}