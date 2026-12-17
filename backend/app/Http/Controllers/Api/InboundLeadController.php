<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ExternalApiKey;
use App\Models\InboundLead;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class InboundLeadController extends Controller
{
    public function ingest(Request $request): JsonResponse
    {
        $providedKey = (string) ($request->header('X-API-Key')
            ?: $request->bearerToken()
            ?: $request->input('api_key')
            ?: '');

        if ($providedKey === '') {
            return response()->json([
                'message' => 'Unauthorized. Missing API Key.',
            ], 401);
        }

        $matchedKey = ExternalApiKey::where('key_hash', hash('sha256', $providedKey))
            ->where('is_active', true)
            ->first();

        $envKey = (string) config('services.external_leads.api_key', '');
        $matchesEnv = $envKey !== '' && hash_equals($envKey, $providedKey);

        if (! $matchedKey && ! $matchesEnv) {
            return response()->json([
                'message' => 'Unauthorized. Invalid or inactive API Key.',
            ], 401);
        }

        if ($matchedKey) {
            $matchedKey->increment('requests_count');
            $matchedKey->update(['last_used_at' => now()]);
        }

        // Support both "mobile" and "phone" keys from external website forms
        $payload = $request->all();
        if (! isset($payload['mobile']) && isset($payload['phone'])) {
            $payload['mobile'] = $payload['phone'];
        }
        $request->merge($payload);

        $validated = $request->validate([
            'user_id' => ['required', 'max:80'],
            'name' => ['required', 'string', 'max:150'],
            'mobile' => ['required', 'string', 'max:30'],
            'email' => ['nullable', 'email', 'max:150'],
            'city' => ['nullable', 'string', 'max:100'],
            'state' => ['nullable', 'string', 'max:100'],
            'country' => ['nullable', 'string', 'max:100'],
            'requirement' => ['nullable', 'string', 'max:5000'],
        ]);

        $rawUserId = trim((string) $validated['user_id']);
        $matchedUser = $this->findMatchingUser($rawUserId);

        $lead = InboundLead::create([
            'matched_user_id' => $matchedUser?->id,
            'external_user_id' => $rawUserId,
            'name' => trim($validated['name']),
            'mobile' => trim($validated['mobile']),
            'email' => isset($validated['email']) ? trim($validated['email']) : null,
            'city' => isset($validated['city']) ? trim($validated['city']) : null,
            'state' => isset($validated['state']) ? trim($validated['state']) : null,
            'country' => isset($validated['country']) ? trim($validated['country']) : null,
            'requirement' => isset($validated['requirement']) ? trim($validated['requirement']) : null,
            'status' => 'New',
            'source_ip' => $request->ip(),
            'raw_payload' => $payload,
        ])->load('matchedUser:id,name,main_panel_user_id,email');

        return response()->json([
            'message' => 'Lead saved successfully.',
            'matched_user' => $matchedUser ? [
                'id' => $matchedUser->id,
                'name' => $matchedUser->name,
                'main_panel_user_id' => $matchedUser->main_panel_user_id,
            ] : null,
            'lead' => $lead,
        ], 201);
    }

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = InboundLead::with('matchedUser:id,name,main_panel_user_id,email')->latest('id');

        if (! $user->is_admin) {
            $query->where(function ($q) use ($user) {
                $q->where('matched_user_id', $user->id);
                if ($user->main_panel_user_id) {
                    $q->orWhere('external_user_id', $user->main_panel_user_id);
                }
            });
        } elseif ($request->filled('user_id')) {
            $filterUid = trim((string) $request->query('user_id'));
            $query->where(function ($q) use ($filterUid) {
                $q->where('external_user_id', $filterUid)
                    ->orWhere('matched_user_id', is_numeric($filterUid) ? (int) $filterUid : -1);
            });
        }

        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        if ($request->filled('search')) {
            $s = '%' . trim((string) $request->query('search')) . '%';
            $query->where(function ($q) use ($s) {
                $q->where('name', 'like', $s)
                    ->orWhere('mobile', 'like', $s)
                    ->orWhere('email', 'like', $s)
                    ->orWhere('city', 'like', $s)
                    ->orWhere('state', 'like', $s)
                    ->orWhere('country', 'like', $s)
                    ->orWhere('requirement', 'like', $s)
                    ->orWhere('external_user_id', 'like', $s);
            });
        }

        $response = [
            'leads' => $query->get(),
        ];

        if ($user->is_admin) {
            $response['api_info'] = [
                'endpoint' => url('/api/external/new-leads'),
                'api_key' => (string) config('services.external_leads.api_key', ''),
            ];
            $response['users'] = User::select('id', 'name', 'main_panel_user_id')->orderBy('name')->get();
        }

        return response()->json($response);
    }

    public function updateStatus(Request $request, InboundLead $inboundLead): JsonResponse
    {
        if (! $this->canAccess($request->user(), $inboundLead)) {
            abort(403, 'Forbidden.');
        }

        $validated = $request->validate([
            'status' => ['required', 'in:New,Contacted,Qualified,Converted,Closed'],
        ]);

        $inboundLead->update(['status' => $validated['status']]);

        return response()->json([
            'message' => 'Lead status updated.',
            'lead' => $inboundLead->load('matchedUser:id,name,main_panel_user_id,email'),
        ]);
    }

    public function destroy(Request $request, InboundLead $inboundLead): JsonResponse
    {
        if (! $this->canAccess($request->user(), $inboundLead)) {
            abort(403, 'Forbidden.');
        }

        $inboundLead->delete();

        return response()->json(['message' => 'Lead deleted.']);
    }

    private function findMatchingUser(string $rawUserId): ?User
    {
        $byMainId = User::where('main_panel_user_id', $rawUserId)->first();
        if ($byMainId) {
            return $byMainId;
        }

        if (ctype_digit($rawUserId)) {
            return User::find((int) $rawUserId);
        }

        return null;
    }

    private function canAccess(User $user, InboundLead $lead): bool
    {
        if ($user->is_admin) {
            return true;
        }
        if ($lead->matched_user_id === $user->id) {
            return true;
        }
        return $user->main_panel_user_id && $lead->external_user_id === $user->main_panel_user_id;
    }
}
