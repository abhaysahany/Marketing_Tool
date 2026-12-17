<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class SettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_public_can_fetch_default_settings(): void
    {
        $this->getJson('/api/settings')
            ->assertOk()
            ->assertJsonPath('settings.project_name', 'Marketing Suite');
    }

    public function test_non_admin_cannot_update_project_settings(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/admin/settings', ['project_name' => 'Hacked Name'])
            ->assertForbidden();
    }

    public function test_admin_can_update_project_name_and_logo(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['is_admin' => true, 'role' => 'admin']);

        $res = $this->actingAs($admin, 'sanctum')
            ->post('/api/admin/settings', [
                'project_name' => 'Client Alpha Suite',
                'project_tagline' => 'Custom client marketing hub',
                'support_email' => 'help@alpha.test',
                'logo' => UploadedFile::fake()->image('logo.png', 120, 120),
            ], ['Accept' => 'application/json']);

        $res->assertOk()
            ->assertJsonPath('settings.project_name', 'Client Alpha Suite')
            ->assertJsonPath('settings.support_email', 'help@alpha.test');

        $logoUrl = $res->json('settings.logo_url');
        $this->assertStringStartsWith('/storage/branding/', $logoUrl);
    }
}
