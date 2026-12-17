<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Contact;
use App\Models\WhatsappMessageLog;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;

class WhatsappGatewayController extends Controller
{
    private function gatewayUrl(): string
    {
        return rtrim((string) config('services.whatsapp_gateway.url', 'http://127.0.0.1:3001'), '/');
    }

    private function gatewayKey(): string
    {
        return (string) config('services.whatsapp_gateway.key', '');
    }

    private function tenantId(): string
    {
        return (string) config('services.whatsapp_gateway.tenant_id', 'default');
    }

    private function gatewayClient()
    {
        $headers = ['Accept' => 'application/json'];
        if ($this->gatewayKey() !== '') {
            $headers['x-api-key'] = $this->gatewayKey();
        }

        return Http::timeout(15)->withHeaders($headers);
    }

    public function status(Request $request): JsonResponse
    {
        try {
            $res = $this->gatewayClient()->get($this->gatewayUrl() . '/session/status', [
                'tenant_id' => $this->tenantId(),
                'user_id' => $request->user()->id,
            ]);

            if (! $res->successful()) {
                return response()->json([
                    'gateway_online' => false,
                    'status' => 'disconnected',
                    'message' => $res->json('message') ?? 'WhatsApp Gateway error.',
                ]);
            }

            return response()->json(array_merge(
                ['gateway_online' => true],
                $res->json() ?? []
            ));
        } catch (ConnectionException) {
            return response()->json([
                'gateway_online' => false,
                'status' => 'gateway_offline',
                'message' => 'WhatsApp Gateway service is offline.',
            ]);
        }
    }

    public function connect(Request $request): JsonResponse
    {
        try {
            $res = $this->gatewayClient()->post($this->gatewayUrl() . '/session/start', [
                'tenant_id' => $this->tenantId(),
                'user_id' => $request->user()->id,
            ]);

            if (! $res->successful()) {
                return response()->json([
                    'gateway_online' => false,
                    'message' => $res->json('message') ?? 'Could not start WhatsApp QR session.',
                ], $res->status());
            }

            return response()->json(array_merge(
                ['gateway_online' => true],
                $res->json() ?? []
            ));
        } catch (ConnectionException) {
            return response()->json([
                'gateway_online' => false,
                'status' => 'gateway_offline',
                'message' => 'WhatsApp Gateway server is not running on ' . $this->gatewayUrl() . '. Please start whatsapp-gateway.',
            ], 503);
        }
    }

    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'phone' => ['required', 'string', 'max:30'],
            'message' => ['nullable', 'string', 'max:4000'],
            'contact_id' => ['nullable', 'integer'],
            'image_path' => ['nullable', 'string', 'max:500'],
        ]);

        $imageBase64 = null;
        if (! empty($validated['image_path'])) {
            $imageBase64 = $this->resolveImageAsBase64($validated['image_path']);
        }

        if (! $imageBase64 && empty(trim((string) ($validated['message'] ?? '')))) {
            return response()->json(['message' => 'Message text or image is required.'], 422);
        }

        try {
            $res = $this->gatewayClient()->post($this->gatewayUrl() . '/session/send', [
                'tenant_id' => $this->tenantId(),
                'user_id' => $request->user()->id,
                'phone' => $validated['phone'],
                'message' => $validated['message'] ?? '',
                'image_base64' => $imageBase64,
            ]);

            if (! $res->successful()) {
                WhatsappMessageLog::create([
                    'user_id' => $request->user()->id,
                    'contact_id' => $validated['contact_id'] ?? null,
                    'recipient_phone' => $validated['phone'],
                    'message_text' => $validated['message'] ?? null,
                    'media_path' => $validated['image_path'] ?? null,
                    'status' => 'failed',
                    'error_message' => $res->json('message') ?? 'Gateway send failed',
                    'sent_at' => now(),
                ]);

                return response()->json([
                    'code' => $res->json('code'),
                    'message' => $res->json('message') ?? 'Failed to send WhatsApp message.',
                ], $res->status());
            }

            $data = $res->json();

            WhatsappMessageLog::create([
                'user_id' => $request->user()->id,
                'contact_id' => $validated['contact_id'] ?? null,
                'recipient_phone' => $data['recipient'] ?? $validated['phone'],
                'message_text' => $validated['message'] ?? null,
                'media_path' => $validated['image_path'] ?? null,
                'status' => 'sent',
                'gateway_message_id' => $data['message_id'] ?? null,
                'sent_at' => now(),
            ]);

            if (! empty($validated['contact_id'])) {
                $contact = Contact::find($validated['contact_id']);
                if ($contact && ($request->user()->is_admin || $contact->user_id === $request->user()->id)) {
                    $contact->update([
                        'last_messaged_at' => now(),
                    ]);
                }
            }

            return response()->json([
                'message' => 'WhatsApp message sent directly!',
                'recipient' => $data['recipient'] ?? $validated['phone'],
                'message_id' => $data['message_id'] ?? null,
            ]);
        } catch (ConnectionException) {
            return response()->json([
                'message' => 'WhatsApp Gateway server is offline.',
            ], 503);
        }
    }

    public function logout(Request $request): JsonResponse
    {
        try {
            $this->gatewayClient()->post($this->gatewayUrl() . '/session/logout', [
                'tenant_id' => $this->tenantId(),
                'user_id' => $request->user()->id,
            ]);

            return response()->json(['status' => 'disconnected', 'message' => 'WhatsApp disconnected.']);
        } catch (ConnectionException) {
            return response()->json(['status' => 'disconnected', 'message' => 'Gateway offline.']);
        }
    }

    public function logs(Request $request): JsonResponse
    {
        $logs = WhatsappMessageLog::where('user_id', $request->user()->id)
            ->latest('id')
            ->limit(50)
            ->get();

        return response()->json(['logs' => $logs]);
    }

    private function resolveImageAsBase64(string $imagePath): ?string
    {
        if (str_starts_with($imagePath, 'data:image/')) {
            $parts = explode(',', $imagePath, 2);
            return $parts[1] ?? null;
        }

        $relative = null;
        if (str_starts_with($imagePath, '/storage/')) {
            $relative = substr($imagePath, strlen('/storage/'));
        } elseif (str_contains($imagePath, '/storage/')) {
            $pos = strpos($imagePath, '/storage/');
            $relative = substr($imagePath, $pos + strlen('/storage/'));
        }

        if ($relative && Storage::disk('public')->exists($relative)) {
            return base64_encode(Storage::disk('public')->get($relative));
        }

        return null;
    }
}
