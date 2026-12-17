<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class LeadGenerationTest extends TestCase
{
    use RefreshDatabase;

    public function test_users_only_see_their_own_leads_while_root_admin_sees_all(): void
    {
        $userA = User::create([
            'name' => 'User A',
            'email' => 'usera@example.com',
            'password' => 'secret123',
        ]);

        $userB = User::create([
            'name' => 'User B',
            'email' => 'userb@example.com',
            'password' => 'secret123',
        ]);

        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        // User A creates a lead and logs an activity
        Sanctum::actingAs($userA);
        $leadA = $this->postJson('/api/leads', [
            'company_name' => 'Alpha Corp',
            'contact_name' => 'Alice',
            'estimated_deal_value' => 3000,
            'source_type' => 'LinkedIn',
            'lead_status' => 'New',
        ])->assertStatus(201);

        $leadAId = $leadA->json('lead.id');

        $this->postJson('/api/leads/activities', [
            'lead_id' => $leadAId,
            'activity_type' => 'Phone Call',
            'outcome' => 'Interested',
            'next_follow_up_date' => '2026-12-20',
            'notes' => 'Good intro call',
        ])->assertStatus(201);

        // User B creates a lead
        Sanctum::actingAs($userB);
        $this->postJson('/api/leads', [
            'company_name' => 'Beta LLC',
            'estimated_deal_value' => 5000,
            'source_type' => 'Upwork',
            'lead_status' => 'Qualified',
        ])->assertStatus(201);

        // User B only sees Beta LLC (1 lead), and gets 403 trying to edit User A's lead
        $this->getJson('/api/leads')
            ->assertStatus(200)
            ->assertJsonCount(1, 'leads')
            ->assertJsonPath('leads.0.company_name', 'Beta LLC');

        $this->putJson("/api/leads/{$leadAId}", ['lead_status' => 'Won'])
            ->assertStatus(403);

        // Root Admin sees ALL leads (2 leads) and can filter by user_id
        Sanctum::actingAs($admin);
        $this->getJson('/api/leads')
            ->assertStatus(200)
            ->assertJsonCount(2, 'leads');

        $this->getJson('/api/leads/dashboard')
            ->assertStatus(200)
            ->assertJsonPath('summary.total_leads', 2);

        $this->getJson("/api/leads?user_id={$userA->id}")
            ->assertStatus(200)
            ->assertJsonCount(1, 'leads')
            ->assertJsonPath('leads.0.company_name', 'Alpha Corp');
    }
}
