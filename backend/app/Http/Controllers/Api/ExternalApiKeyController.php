<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExternalApiKey;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ExternalApiKeyController extends Controller
{
    public function index(): JsonResponse
    {
        $keys = ExternalApiKey::with('creator:id,name')
            ->latest('id')
            ->get();

        return response()->json([
            'endpoint' => url('/api/external/new-leads'),
            'keys' => $keys,
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
        ]);

        $plainKey = 'mt_live_' . Str::random(36);
        $preview = substr($plainKey, 0, 12) . '...' . substr($plainKey, -4);

        $record = ExternalApiKey::create([
            'created_by' => $request->user()->id,
            'name' => trim($validated['name']),
            'key_hash' => hash('sha256', $plainKey),
            'key_preview' => $preview,
            'is_active' => true,
        ])->load('creator:id,name');

        return response()->json([
            'message' => 'API key generated successfully. Copy it now — it will not be shown again.',
            'plain_key' => $plainKey,
            'api_key' => $record,
        ], 201);
    }

    public function toggle(ExternalApiKey $externalApiKey): JsonResponse
    {
        $externalApiKey->update([
            'is_active' => ! $externalApiKey->is_active,
        ]);

        return response()->json([
            'message' => $externalApiKey->is_active ? 'API key activated.' : 'API key disabled.',
            'api_key' => $externalApiKey->load('creator:id,name'),
        ]);
    }

    public function destroy(ExternalApiKey $externalApiKey): JsonResponse
    {
        $externalApiKey->delete();

        return response()->json(['message' => 'API key revoked and deleted.']);
    }
}
