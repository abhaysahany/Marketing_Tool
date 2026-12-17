<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;

class AuthController extends Controller
{
    /**
     * Register a new user directly on the Marketing Tool.
     */
    public function register(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'email', 'max:255', 'unique:users,email'],
            'phone' => ['nullable', 'string', 'max:30'],
            'role' => ['nullable', 'string', 'max:80'],
            'business_name' => ['nullable', 'string', 'max:150'],
            'password' => ['required', 'string', 'min:6'],
        ]);

        $user = User::create([
            'name' => $validated['name'],
            'email' => $validated['email'],
            'phone' => $validated['phone'] ?? null,
            'role' => $validated['role'] ?? 'Marketer',
            'business_name' => $validated['business_name'] ?? null,
            'password' => $validated['password'],
        ]);

        $user->syncRootAdminAccess();

        $token = $user->createToken('marketing-tool-auth')->plainTextToken;

        return response()->json([
            'message' => 'Registration successful.',
            'user' => $user,
            'token' => $token,
        ], 201);
    }

    /**
     * Log in with email & password (supports local DB + optional Main Panel fallback).
     */
    public function login(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'email' => ['required', 'string', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $validated['email'])->first();

        if ($user && Hash::check($validated['password'], $user->password)) {
            $user->syncRootAdminAccess();
            $user->syncRootAdminAccess();

        $token = $user->createToken('marketing-tool-auth')->plainTextToken;

            return response()->json([
                'message' => 'Login successful.',
                'user' => $user,
                'token' => $token,
            ]);
        }

        // Optional: Verify credentials against Main Panel API if configured
        $verifyUrl = config('sso.main_panel_verify_url');
        if (! empty($verifyUrl)) {
            $syncedUser = $this->verifyWithMainPanel(
                $validated['email'],
                $validated['password'],
                $verifyUrl
            );

            if ($syncedUser) {
                $syncedUser->syncRootAdminAccess();
                $token = $syncedUser->createToken('marketing-tool-auth')->plainTextToken;

                return response()->json([
                    'message' => 'Login successful (synced from Main Panel).',
                    'user' => $syncedUser,
                    'token' => $token,
                ]);
            }
        }

        return response()->json([
            'message' => 'Invalid email or password.',
        ], 401);
    }

    /**
     * Return the currently authenticated user.
     */
    public function me(Request $request): JsonResponse
    {
        return response()->json([
            'user' => $request->user(),
        ]);
    }

    /**
     * Revoke the current access token.
     */
    public function logout(Request $request): JsonResponse
    {
        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Logged out successfully.',
        ]);
    }

    /**
     * Fallback credential verification against Main Panel server-to-server endpoint.
     */
    private function verifyWithMainPanel(string $email, string $password, string $verifyUrl): ?User
    {
        try {
            $response = Http::timeout(5)
                ->withHeaders([
                    'X-SSO-Secret' => config('sso.shared_secret'),
                    'Accept' => 'application/json',
                ])
                ->post($verifyUrl, [
                    'email' => $email,
                    'password' => $password,
                ]);

            if (! $response->successful()) {
                return null;
            }

            $data = $response->json('user');
            if (! is_array($data) || empty($data['email'])) {
                return null;
            }

            return User::updateOrCreate(
                ['email' => $data['email']],
                [
                    'main_panel_user_id' => $data['id'] ?? null,
                    'name' => $data['name'] ?? explode('@', $email)[0],
                    'phone' => $data['phone'] ?? null,
                    'role' => $data['role'] ?? 'Marketer',
                    'business_name' => $data['business_name'] ?? null,
                    'password' => $password,
                ]
            );
        } catch (\Throwable) {
            return null;
        }
    }
}
