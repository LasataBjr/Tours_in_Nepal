<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\ContactInquiry;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class ContactInquiryController extends Controller
{
    /**
     * Display a paginated list of contact inquiries.
     */
    public function index(Request $request)
    {
        $query = ContactInquiry::query()
            ->latest();

        // Filter by inquiry status, if provided.
        if ($request->filled('status')) {
            $request->validate([
                'status' => [
                    'string',
                    Rule::in(['new', 'read', 'replied', 'closed']),
                ],
            ]);

            $query->where('status', $request->status);
        }

        // Filter by inquiry type, if provided.
        if ($request->filled('inquiry_type')) {
            $query->where('inquiry_type', $request->inquiry_type);
        }

        // Search by name, email, or subject.
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($subQuery) use ($search) {
                $subQuery->where('name', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%")
                    ->orWhere('subject', 'like', "%{$search}%");
            });
        }

        $inquiries = $query->paginate(15);

        return response()->json([
            'success' => true,
            'message' => 'Contact inquiries retrieved successfully.',
            'data' => $inquiries,
        ]);
    }

    /**
     * Display one contact inquiry.
     */
    public function show(string $id)
    {
        $inquiry = ContactInquiry::findOrFail($id);

        return response()->json([
            'success' => true,
            'message' => 'Contact inquiry retrieved successfully.',
            'data' => $inquiry,
        ]);
    }

    /**
     * Update the status of a contact inquiry.
     */
    public function update(Request $request, string $id)
    {
        $validated = $request->validate([
            'status' => [
                'required',
                'string',
                Rule::in(['new', 'read', 'replied', 'closed']),
            ],
        ]);

        $inquiry = ContactInquiry::findOrFail($id);

        $inquiry->update($validated);

        return response()->json([
            'success' => true,
            'message' => 'Contact inquiry status updated successfully.',
            'data' => $inquiry->fresh(),
        ]);
    }
}