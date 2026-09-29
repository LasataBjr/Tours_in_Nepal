<?php

namespace App\Http\Controllers\Api\V1\Public;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;

class TestimonialController extends Controller
{
    public function index(Request $request)
    {
        $query = Testimonial::where('status', true);

        if ($request->has('package_id')) {
            $query->where('package_id', $request->package_id);
        }

        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        return response()->json([
            'success' => true,
            'data' => $query->latest()->get(),
        ]);
    }
}