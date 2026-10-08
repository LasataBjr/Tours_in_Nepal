<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Testimonial;
use Illuminate\Http\Request;

class TestimonialController extends Controller
{
    public function index()
    {
        return response()->json([
            'success' => true,
            'data' => Testimonial::with('package')->latest()->get(),
        ]);
    }

    public function show(Testimonial $testimonial)
    {
        // Load the package relationship just like index() if needed
        $testimonial->load('package');

        return response()->json([
            'success' => true,
            'data' => $testimonial,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'package_id' => 'nullable|exists:packages,id',
            'author_name' => 'required|string|max:255',
            'author_avatar' => 'nullable|string|max:2048',
            'author_country' => 'required|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'content' => 'required|string',
            'travel_date' => 'nullable|date',
            'is_featured' => 'boolean',
            'status' => 'boolean',
        ]);

        $testimonial = Testimonial::create($validated);

        return response()->json([
            'success' => true,
            'message' => 'Testimonial created successfully.',
            'data' => $testimonial,
        ], 201);
    }

    public function update(Request $request, Testimonial $testimonial)
    {
        $validated = $request->validate([
            'package_id' => 'nullable|exists:packages,id',
            'author_name' => 'required|string|max:255',
            'author_avatar' => 'nullable|string|max:2048',
            'author_country' => 'required|string|max:255',
            'rating' => 'required|integer|min:1|max:5',
            'content' => 'required|string',
            'travel_date' => 'nullable|date',
            'is_featured' => 'boolean',
            'status' => 'boolean',
        ]);

        $testimonial->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Testimonial updated successfully.',
            'data' => $testimonial,
        ]);
    }

    public function destroy(Testimonial $testimonial)
    {
        $testimonial->delete();

        return response()->json([
            'success' => true,
            'message' => 'Testimonial deleted successfully.',
        ]);
    }
}