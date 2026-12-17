<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WhatsappMarketingTest extends TestCase
{
    use RefreshDatabase;

    public function test_normal_user_can_view_templates_but_cannot_create_categories_or_upload(): void
    {
        $this->seed();

        $user = User::where('email', 'user@mainpanel.test')->firstOrFail();
        Sanctum::actingAs($user);

        $this->getJson('/api/whatsapp/categories')
            ->assertStatus(200)
            ->assertJsonCount(4, 'categories');

        $this->getJson('/api/whatsapp/templates')
            ->assertStatus(200)
            ->assertJsonCount(6, 'templates');

        $this->postJson('/api/whatsapp/categories', ['name' => 'Blocked Cat'])
            ->assertStatus(403);

        $this->postJson('/api/whatsapp/subcategories', ['category_id' => 1, 'name' => 'Blocked Sub'])
            ->assertStatus(403);

        $this->postJson('/api/whatsapp/templates', [
            'category_id' => 1,
            'title' => 'Blocked Template',
            'image_url' => '/whatsapp-samples/good-morning.svg',
        ])->assertStatus(403);
    }

    public function test_root_admin_can_create_category_subcategory_and_upload_template(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        Sanctum::actingAs($admin);

        $catRes = $this->postJson('/api/whatsapp/categories', [
            'name' => 'Festivals',
            'icon' => 'sparkles',
        ])->assertStatus(201);

        $catId = $catRes->json('category.id');

        $subRes = $this->postJson('/api/whatsapp/subcategories', [
            'category_id' => $catId,
            'name' => 'Diwali Offers',
        ])->assertStatus(201);

        $subId = $subRes->json('subcategory.id');

        $tplRes = $this->post('/api/whatsapp/templates', [
            'category_id' => $catId,
            'subcategory_id' => $subId,
            'title' => 'Diwali 25% Discount',
            'default_additional_text' => 'Flat 25% Off this Diwali!',
            'image' => UploadedFile::fake()->image('diwali.png', 400, 400),
        ], ['Accept' => 'application/json'])->assertStatus(201);

        $this->assertStringStartsWith('/storage/whatsapp-templates/', $tplRes->json('template.image_path'));

        $this->getJson("/api/whatsapp/templates?category_id={$catId}&subcategory_id={$subId}")
            ->assertStatus(200)
            ->assertJsonCount(1, 'templates')
            ->assertJsonPath('templates.0.title', 'Diwali 25% Discount');
    }
}
