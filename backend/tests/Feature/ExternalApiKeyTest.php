<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ExternalApiKeyTest extends TestCase
{
    use RefreshDatabase;

    public function test_non_admin_cannot_manage_api_keys(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user, 'sanctum')
            ->getJson('/api/admin/api-keys')
            ->assertForbidden();

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/api-keys', ['name' => 'Site A'])
            ->assertForbidden();
    }

    public function test_admin_can_generate_use_toggle_and_revoke_api_key(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'role' => 'admin', 'main_panel_user_id' => 'MEM-1001']);
        $member = User::factory()->create(['is_admin' => false, 'main_panel_user_id' => 'MEM-1002']);

        $createRes = $this->actingAs($admin, 'sanctum')
            ->postJson('/api/admin/api-keys', ['name' => 'Client Website'])
            ->assertCreated();

        $plainKey = $createRes->json('plain_key');
        $keyId = $createRes->json('api_key.id');
        $this->assertStringStartsWith('mt_live_', $plainKey);

        // Generated key works on external lead ingest endpoint
        $this->withHeader('X-API-Key', $plainKey)
            ->postJson('/api/external/new-leads', [
                'user_id' => 'MEM-1002',
                'name' => 'API Lead',
                'mobile' => '9876543210',
                'requirement' => 'Website inquiry',
            ])
            ->assertCreated()
            ->assertJsonPath('matched_user.id', $member->id);

        // Disable key -> ingest rejects with 401
        $this->actingAs($admin, 'sanctum')
            ->patchJson("/api/admin/api-keys/{$keyId}/toggle")
            ->assertOk()
            ->assertJsonPath('api_key.is_active', false);

        $this->withHeader('X-API-Key', $plainKey)
            ->postJson('/api/external/new-leads', [
                'user_id' => 'MEM-1002',
                'name' => 'Blocked Lead',
                'mobile' => '9876543210',
            ])
            ->assertUnauthorized();

        // Revoke key
        $this->actingAs($admin, 'sanctum')
            ->deleteJson("/api/admin/api-keys/{$keyId}")
            ->assertOk();
    }
}
