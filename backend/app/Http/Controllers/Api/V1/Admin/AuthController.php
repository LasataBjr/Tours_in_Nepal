<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    /**
     * Authenticate administrative users and issue stateful Sanctum tokens.
     * Accessible via: POST /api/v1/admin/login
     */
    public function login(Request $request): JsonResponse
    {
        // Validate the incoming input formats from the React form payload
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|max:100',
            'password' => 'required|string|min:8',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'Validation error',
                'errors' => $validator->errors()
            ], 422);
        }

        // Look up the administrative user by their unique email anchor
        $user = User::where('email', $request->input('email'))->first();

        // Verify user presence and evaluate cryptographically secure password hashes
        if (!$user || !Hash::check($request->input('password'), $user->password)) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid administrative credentials provided.'
            ], 401); // 401 Unauthorized is the exact HTTP standard for invalid logins
        }

        // CRITICAL STATE CHECK: Enforce your exact 'active'/'inactive' system rules
        if ($user->status !== 'active') {
            return response()->json([
                'success' => false,
                'message' => 'This account has been deactivated. Access denied.'
            ], 403); // 403 Forbidden halts deactivated staff members instantly
        }

        // Update the administrative audit trail metric timestamp
        $user->update([
            'last_login_at' => now()
        ]);

        // Issue the token. We embed the 'role' string as a Sanctum ability token parameter.
        // This gives us bulletproof role authorization hooks downstream inside our route guards!
        $token = $user->createToken('admin_auth_token', [$user->role])->plainTextToken;

        return response()->json([
            'success' => true,
            'message' => 'Administrative authentication successful.',
            'data' => [
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role, // Relays 'admin' or 'super_admin' directly to React state
                    'status' => $user->status, 
                    'last_login_at' => $user->last_login_at,                
                ]
            ]
        ], 200);
    }

     /**
     * Retrieve the authenticated administrator's current profile state.
     * Accessible via: GET /api/v1/admin/me
     */
    public function me(Request $request): JsonResponse
    {
        // Sanctum automatically resolves the logged-in user through the Bearer token header
        $user = $request->user();

        return response()->json([
            'success' => true,
            'data' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'status' => $user->status,
                'last_login_at' => $user->last_login_at,
            ]
        ], 200);
    }

    
    /**
     * Revoke tokens and destroy the current administrative API session footprint safely.
     * Accessible via: POST /api/v1/admin/logout
     */
    public function logout(Request $request): JsonResponse
    {
        // Force-delete the explicit bearer token string that initialized this specific request thread
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Tokens revoked and logged out successfully.'
        ], 200);
    }
}
