<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ShortUrlTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_create_short_url_redirect_increments_clicks_and_isolates_users(): void
    {
        $userA = User::create([
            'name' => 'User A',
            'email' => 'shorta@example.com',
            'password' => 'secret123',
        ]);
        $userB = User::create([
            'name' => 'User B',
            'email' => 'shortb@example.com',
            'password' => 'secret123',
        ]);

        Sanctum::actingAs($userA);
        $res = $this->postJson('/api/short-urls', [
            'original_url' => 'https://example.com/weekend-offer?utm_source=whatsapp',
            'custom_code' => 'diwali-26',
            'title' => 'Diwali Offer',
        ])->assertStatus(201);

        $id = $res->json('short_url.id');
        $this->assertEquals('diwali-26', $res->json('short_url.short_code'));

        // Public redirect increments clicks
        $this->get('/s/diwali-26')
            ->assertStatus(302)
            ->assertRedirect('https://example.com/weekend-offer?utm_source=whatsapp');

        $this->getJson('/api/short-urls')
            ->assertStatus(200)
            ->assertJsonPath('short_urls.0.clicks', 1);

        // User B cannot see or delete User A's short URL
        Sanctum::actingAs($userB);
        $this->getJson('/api/short-urls')
            ->assertStatus(200)
            ->assertJsonCount(0, 'short_urls');

        $this->deleteJson("/api/short-urls/{$id}")
            ->assertStatus(403);
    }
}
