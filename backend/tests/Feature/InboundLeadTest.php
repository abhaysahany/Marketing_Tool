<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InboundLeadTest extends TestCase
{
    use RefreshDatabase;

    public function test_external_api_requires_valid_api_key(): void
    {
        $this->postJson('/api/external/new-leads', [
            'user_id' => 'MEM-1002',
            'name' => 'Test Lead',
            'mobile' => '9876543210',
        ])->assertUnauthorized();

        $this->withHeader('X-API-Key', 'wrong-key')
            ->postJson('/api/external/new-leads', [
                'user_id' => 'MEM-1002',
                'name' => 'Test Lead',
                'mobile' => '9876543210',
            ])->assertUnauthorized();
    }

    public function test_external_api_saves_lead_and_scopes_visibility_by_user_and_admin(): void
    {
        $admin = User::factory()->create(['is_admin' => true, 'role' => 'admin', 'main_panel_user_id' => 'MEM-1001']);
        $userA = User::factory()->create(['is_admin' => false, 'main_panel_user_id' => 'MEM-1002']);
        $userB = User::factory()->create(['is_admin' => false, 'main_panel_user_id' => 'MEM-1003']);

        $apiKey = (string) config('services.external_leads.api_key');

        $this->withHeader('X-API-Key', $apiKey)
            ->postJson('/api/external/new-leads', [
                'user_id' => 'MEM-1002',
                'name' => 'Amit Kumar',
                'mobile' => '9876543210',
                'email' => 'amit@example.com',
                'city' => 'Jaipur',
                'state' => 'Rajasthan',
                'country' => 'India',
                'requirement' => 'Need ERP software',
            ])
            ->assertCreated()
            ->assertJsonPath('matched_user.id', $userA->id);

        $this->withHeader('X-API-Key', $apiKey)
            ->postJson('/api/external/new-leads', [
                'user_id' => 'MEM-1003',
                'name' => 'Neha Verma',
                'mobile' => '9988776655',
                'city' => 'Pune',
                'state' => 'Maharashtra',
                'country' => 'India',
                'requirement' => 'Need CRM app',
            ])
            ->assertCreated();

        // User A sees only Amit Kumar
        $this->actingAs($userA, 'sanctum')
            ->getJson('/api/new-leads')
            ->assertOk()
            ->assertJsonCount(1, 'leads')
            ->assertJsonPath('leads.0.name', 'Amit Kumar')
            ->assertJsonMissingPath('api_info');

        // User B sees only Neha Verma
        $this->actingAs($userB, 'sanctum')
            ->getJson('/api/new-leads')
            ->assertOk()
            ->assertJsonCount(1, 'leads')
            ->assertJsonPath('leads.0.name', 'Neha Verma');

        // Admin sees both + api_info
        $this->actingAs($admin, 'sanctum')
            ->getJson('/api/new-leads')
            ->assertOk()
            ->assertJsonCount(2, 'leads')
            ->assertJsonPath('api_info.api_key', $apiKey);
    }
}
