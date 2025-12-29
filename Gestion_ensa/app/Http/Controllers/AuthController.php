<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Kreait\Laravel\Firebase\Facades\Firebase;
use Illuminate\Support\Facades\Log;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        // 1. Validation: Make sure the frontend sent the token
        $request->validate([
            'firebase_token' => 'required',
        ]);

        $idToken = $request->input('firebase_token');

        try {
            // 2. VERIFY: Ask Google "Is this token real?"
            // If it's fake, this line will crash and go to 'catch'
            $verifiedIdToken = Firebase::auth()->verifyIdToken($idToken);
            
            // 3. EXTRACT: Get the user's info from the Google Token
            $uid = $verifiedIdToken->claims()->get('sub'); // Unique Google ID
            $email = $verifiedIdToken->claims()->get('email');
            $name = $verifiedIdToken->claims()->get('name');

            // 4. SYNC: Find the user in OUR database. If they don't exist, create them.
            // This handles both "Sign Up" and "Sign In" at the same time.
            $user = User::firstOrCreate(
                ['email' => $email], // Search by email
                [
                    'name' => $name,
                    'firebase_uid' => $uid,
                    'password' => null, // No password needed
                ]
            );

            // 5. TOKEN: Issue a Laravel Sanctum "VIP Wristband"
            // This is the token the frontend will use for future requests
            $token = $user->createToken('auth_token')->plainTextToken;

            // 6. RESPONSE: Send the token back to the frontend
            return response()->json([
                'message' => 'Login successful',
                'token' => $token,
                'user' => $user,
            ], 200);

        } catch (\Exception $e) {
            echo $e->getMessage();
            return response()->json(['error' => 'Invalid Token or Firebase Error'], 401);
        }
    }
    
    public function logout(Request $request)
    {
        // Delete the token that was used for this request
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out successfully']);
    }
}