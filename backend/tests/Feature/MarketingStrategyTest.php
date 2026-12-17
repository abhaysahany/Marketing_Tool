<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MarketingStrategyTest extends TestCase
{
    use RefreshDatabase;

    public function test_normal_user_can_view_genealogy_but_cannot_create_strategy_campaign_or_tactic(): void
    {
        $this->seed();

        $user = User::where('email', 'user@mainpanel.test')->firstOrFail();
        Sanctum::actingAs($user);

        $this->getJson('/api/marketing/overview')->assertStatus(200);
        $this->getJson('/api/marketing/genealogy')->assertStatus(200)
            ->assertJsonCount(2, 'genealogy');

        $this->postJson('/api/marketing/strategies', [
            'name' => 'Unauthorized Strategy',
            'primary_goal' => 'Leads',
            'owner' => 'Marketing',
            'status' => 'Planned',
        ])->assertStatus(403);

        $this->postJson('/api/marketing/campaigns', [
            'strategy_id' => 1,
            'name' => 'Unauthorized Campaign',
            'channel' => 'LinkedIn',
            'funnel_stage' => 'Conversion',
            'owner' => 'Marketing',
            'status' => 'Planned',
        ])->assertStatus(403);

        $this->postJson('/api/marketing/tactics', [
            'campaign_id' => 1,
            'title' => 'Unauthorized Tactic',
            'owner' => 'Marketing',
            'priority' => 'High',
            'status' => 'Not Started',
        ])->assertStatus(403);
    }

    public function test_root_admin_can_create_strategy_campaign_and_tactic_and_see_in_genealogy(): void
    {
        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        Sanctum::actingAs($admin);

        $strategyRes = $this->postJson('/api/marketing/strategies', [
            'name' => 'Q1 Growth Strategy',
            'primary_goal' => 'Leads',
            'kpi_metric' => 'Qualified leads',
            'target_value' => 100,
            'owner' => 'Marketing',
            'status' => 'Active',
        ])->assertStatus(201);

        $strategyId = $strategyRes->json('strategy.id');

        $campaignRes = $this->postJson('/api/marketing/campaigns', [
            'strategy_id' => $strategyId,
            'name' => 'WhatsApp Broadcast',
            'channel' => 'WhatsApp',
            'funnel_stage' => 'Conversion',
            'budget' => 12000,
            'owner' => 'Marketing',
            'status' => 'Active',
        ])->assertStatus(201);

        $campaignId = $campaignRes->json('campaign.id');

        $this->postJson('/api/marketing/tactics', [
            'campaign_id' => $campaignId,
            'title' => 'Prepare 500 customer list',
            'owner' => 'Marketing',
            'priority' => 'High',
            'status' => 'In Progress',
            'effort_hours' => 3.5,
        ])->assertStatus(201);

        $this->getJson('/api/marketing/genealogy')
            ->assertStatus(200)
            ->assertJsonPath('genealogy.0.name', 'Q1 Growth Strategy')
            ->assertJsonPath('genealogy.0.campaigns.0.name', 'WhatsApp Broadcast')
            ->assertJsonPath('genealogy.0.campaigns.0.tactics.0.title', 'Prepare 500 customer list');
    }
}
