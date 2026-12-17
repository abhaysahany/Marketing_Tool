<?php

namespace Tests\Feature;

use App\Models\Contact;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class WhatsappGatewayTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_check_status_connect_and_send_message(): void
    {
        $user = User::factory()->create();
        $contact = Contact::create([
            'user_id' => $user->id,
            'name' => 'Rahul',
            'phone' => '9876543210',
        ]);

        Http::fake([
            '*/session/status*' => Http::response([
                'status' => 'connected',
                'phone' => '919988776655',
                'name' => 'Demo Business',
            ], 200),
            '*/session/start' => Http::response([
                'status' => 'qr_ready',
                'qr_data_url' => 'data:image/png;base64,iVBORw0KGgo=',
            ], 200),
            '*/session/send' => Http::response([
                'ok' => true,
                'recipient' => '919876543210',
                'message_id' => 'wa_msg_123',
            ], 200),
        ]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/whatsapp-gateway/status')
            ->assertOk()
            ->assertJsonPath('gateway_online', true)
            ->assertJsonPath('status', 'connected');

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/whatsapp-gateway/connect')
            ->assertOk()
            ->assertJsonPath('status', 'qr_ready');

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/whatsapp-gateway/send', [
                'phone' => '9876543210',
                'message' => 'Hello from Marketing Suite!',
                'contact_id' => $contact->id,
            ])
            ->assertOk()
            ->assertJsonPath('message_id', 'wa_msg_123');

        $this->assertDatabaseHas('whatsapp_message_logs', [
            'user_id' => $user->id,
            'contact_id' => $contact->id,
            'recipient_phone' => '919876543210',
            'status' => 'sent',
        ]);

        $this->assertNotNull($contact->fresh()->last_messaged_at);
    }
}
