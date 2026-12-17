<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ContactsAndDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_contacts_user_isolation_and_live_dashboard_overview(): void
    {
        $userA = User::create([
            'name' => 'User A',
            'email' => 'a@example.com',
            'password' => 'secret123',
        ]);
        $userB = User::create([
            'name' => 'User B',
            'email' => 'b@example.com',
            'password' => 'secret123',
        ]);
        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        Sanctum::actingAs($userA);
        $listId = $this->postJson('/api/contacts/lists', [
            'name' => 'VIP Buyers',
        ])->assertStatus(201)->json('list.id');

        $contactId = $this->postJson('/api/contacts', [
            'contact_list_id' => $listId,
            'name' => 'Rahul',
            'phone' => '+919876543210',
        ])->assertStatus(201)->json('contact.id');

        $this->postJson('/api/contacts/bulk', [
            'contact_list_id' => $listId,
            'contacts' => [
                ['name' => 'Priya', 'phone' => '+919988776655'],
                ['name' => 'Amit', 'phone' => '+919112233445'],
            ],
        ])->assertStatus(201)->assertJsonPath('created', 2);

        $this->postJson("/api/contacts/{$contactId}/mark-messaged")
            ->assertStatus(200);

        $this->getJson('/api/dashboard/overview')
            ->assertStatus(200)
            ->assertJsonPath('metrics.total_contacts', 3);

        // User B cannot see or delete User A's contacts
        Sanctum::actingAs($userB);
        $this->getJson('/api/contacts')
            ->assertStatus(200)
            ->assertJsonCount(0, 'contacts');

        $this->deleteJson("/api/contacts/{$contactId}")
            ->assertStatus(403);

        // Root Admin sees all 3 contacts
        Sanctum::actingAs($admin);
        $this->getJson('/api/contacts')
            ->assertStatus(200)
            ->assertJsonCount(3, 'contacts');
    }
}
