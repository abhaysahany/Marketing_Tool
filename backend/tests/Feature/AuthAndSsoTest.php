<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class AuthAndSsoTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_register_login_and_fetch_profile(): void
    {
        $registerResponse = $this->postJson('/api/auth/register', [
            'name' => 'Abhay Sahany',
            'email' => 'abhay@example.com',
            'phone' => '8439992660',
            'role' => 'Marketer',
            'business_name' => 'Sargi Boutique',
            'password' => 'secret123',
        ]);

        $registerResponse->assertStatus(201)
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);

        $loginResponse = $this->postJson('/api/auth/login', [
            'email' => 'abhay@example.com',
            'password' => 'secret123',
        ]);

        $loginResponse->assertStatus(200)
            ->assertJsonStructure(['user' => ['id', 'email'], 'token']);

        $token = $loginResponse->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/auth/me')
            ->assertStatus(200)
            ->assertJsonPath('user.email', 'abhay@example.com');
    }

    public function test_sso_verify_logs_in_user_and_blocks_replay_and_bad_signature(): void
    {
        $payloadData = [
            'user_id' => 'MP-999',
            'name' => 'Main Panel User',
            'email' => 'sso@mainpanel.test',
            'phone' => '+91 99999 88888',
            'business_name' => 'Main Panel Corp',
            'nonce' => Str::random(24),
            'exp' => now()->addSeconds(60)->timestamp,
        ];

        $payload = rtrim(strtr(base64_encode(json_encode($payloadData)), '+/', '-_'), '=');
        $sig = hash_hmac('sha256', $payload, (string) config('sso.shared_secret'));

        // First SSO verification succeeds
        $this->postJson('/api/auth/sso-verify', [
            'payload' => $payload,
            'sig' => $sig,
        ])
            ->assertStatus(200)
            ->assertJsonPath('user.main_panel_user_id', 'MP-999')
            ->assertJsonStructure(['token']);

        // Replay of the same nonce fails
        $this->postJson('/api/auth/sso-verify', [
            'payload' => $payload,
            'sig' => $sig,
        ])->assertStatus(401);

        // Tampered signature fails
        $this->postJson('/api/auth/sso-verify', [
            'payload' => $payload,
            'sig' => 'invalid-signature',
        ])->assertStatus(401);
    }

    public function test_dev_sso_test_link_and_redirect_work_for_member_details(): void
    {
        $response = $this->getJson('/api/sso/test-link?member_id=MEM-42&name=Ravi&email=ravi@example.com');
        $response->assertStatus(200)->assertJsonStructure(['sso_url', 'expires_in_seconds']);
        $this->assertStringContainsString('/sso-login?payload=', $response->json('sso_url'));

        $redirect = $this->get('/sso-test-redirect?member_id=MEM-42&email=ravi@example.com');
        $redirect->assertStatus(302);
        $this->assertStringContainsString('/sso-login?payload=', (string) $redirect->headers->get('Location'));
    }

    public function test_regular_user_is_blocked_from_admin_overview(): void
    {
        $regular = $this->postJson('/api/auth/register', [
            'name' => 'Normal User',
            'email' => 'normal@example.com',
            'password' => 'secret123',
        ]);
        $regularToken = $regular->json('token');
        $this->assertFalse($regular->json('user.is_admin'));

        $this->withHeader('Authorization', "Bearer {$regularToken}")
            ->getJson('/api/admin/overview')
            ->assertStatus(403);
    }

    public function test_root_id_gets_admin_permissions_and_access(): void
    {
        $payloadData = [
            'member_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'root@mainpanel.test',
            'nonce' => Str::random(24),
            'exp' => now()->addSeconds(60)->timestamp,
        ];
        $payload = rtrim(strtr(base64_encode(json_encode($payloadData)), '+/', '-_'), '=');
        $sig = hash_hmac('sha256', $payload, (string) config('sso.shared_secret'));

        $sso = $this->postJson('/api/auth/sso-verify', [
            'payload' => $payload,
            'sig' => $sig,
        ]);

        $sso->assertStatus(200)
            ->assertJsonPath('user.is_admin', true);

        $adminToken = $sso->json('token');

        $this->withHeader('Authorization', "Bearer {$adminToken}")
            ->getJson('/api/admin/overview')
            ->assertStatus(200)
            ->assertJsonPath('admin_users', 1);
    }
}
