<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MarketingToolsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_uploads_content_and_user_generates_and_saves_to_libraries(): void
    {
        Storage::fake('public');

        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        $user = User::create([
            'name' => 'Normal User',
            'email' => 'user@mainpanel.test',
            'password' => 'user@123',
        ]);

        // Normal user cannot create category or upload content
        Sanctum::actingAs($user);
        $this->postJson('/api/mt/categories', [
            'name' => 'Blocked',
            'content_type' => 'both',
        ])->assertStatus(403);

        // Admin creates category, subcategory, text content & image content
        Sanctum::actingAs($admin);
        $catId = $this->postJson('/api/mt/categories', [
            'name' => 'Electrical Offers',
            'content_type' => 'both',
        ])->assertStatus(201)->json('category.id');

        $subId = $this->postJson('/api/mt/subcategories', [
            'category_id' => $catId,
            'name' => 'Earthing Safety',
        ])->assertStatus(201)->json('subcategory.id');

        $textContentId = $this->postJson('/api/mt/contents', [
            'category_id' => $catId,
            'subcategory_id' => $subId,
            'content_type' => 'text',
            'title' => 'Safety Intro Text',
            'text_body' => 'Why earthing matters for your home.',
        ])->assertStatus(201)->json('content.id');

        $imageContentId = $this->post('/api/mt/contents', [
            'category_id' => $catId,
            'subcategory_id' => $subId,
            'content_type' => 'image',
            'title' => 'Earthing Poster',
            'default_caption' => 'Protect your home!',
            'image' => UploadedFile::fake()->image('earthing.png', 500, 500),
        ], ['Accept' => 'application/json'])->assertStatus(201)->json('content.id');

        // Normal user views contents, modifies & saves to Text Library and Template Library
        Sanctum::actingAs($user);
        $this->getJson('/api/mt/contents')->assertStatus(200)->assertJsonCount(2, 'contents');

        $this->postJson('/api/mt/library', [
            'source_content_id' => $textContentId,
            'category_id' => $catId,
            'subcategory_id' => $subId,
            'content_type' => 'text',
            'title' => 'My Custom Safety Text',
            'text_body' => 'Custom earthing message for my customers.',
        ])->assertStatus(201);

        $samplePngBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
        $this->postJson('/api/mt/library', [
            'source_content_id' => $imageContentId,
            'category_id' => $catId,
            'subcategory_id' => $subId,
            'content_type' => 'image',
            'title' => 'My Custom Earthing Poster',
            'image_data' => $samplePngBase64,
        ])->assertStatus(201);

        $this->getJson('/api/mt/library?content_type=text')
            ->assertStatus(200)
            ->assertJsonCount(1, 'items')
            ->assertJsonPath('items.0.title', 'My Custom Safety Text');

        $this->getJson('/api/mt/library?content_type=image')
            ->assertStatus(200)
            ->assertJsonCount(1, 'items')
            ->assertJsonPath('items.0.title', 'My Custom Earthing Poster');
    }

    public function test_user_can_submit_youtube_or_text_for_admin_approval(): void
    {
        $admin = User::create([
            'main_panel_user_id' => 'MEM-1001',
            'name' => 'Root Admin',
            'email' => 'admin@mainpanel.test',
            'password' => 'root@123',
        ]);
        $admin->syncRootAdminAccess();

        $user = User::create([
            'name' => 'Creator User',
            'email' => 'creator@example.com',
            'password' => 'user@123',
        ]);

        Sanctum::actingAs($admin);
        $catId = $this->postJson('/api/mt/categories', [
            'name' => 'Videos',
            'content_type' => 'video',
        ])->assertStatus(201)->json('category.id');

        // User submits a YouTube video -> pending
        Sanctum::actingAs($user);
        $subId = $this->postJson('/api/mt/submissions', [
            'category_id' => $catId,
            'content_type' => 'video',
            'title' => 'Product Demo YT',
            'video_url' => 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        ])->assertStatus(201)
            ->assertJsonPath('submission.approval_status', 'pending')
            ->json('submission.id');

        // Not visible in approved contents yet
        $this->getJson('/api/mt/contents?content_type=video')
            ->assertStatus(200)
            ->assertJsonCount(0, 'contents');

        // Admin approves
        Sanctum::actingAs($admin);
        $this->postJson("/api/mt/approvals/{$subId}/approve")
            ->assertStatus(200)
            ->assertJsonPath('content.approval_status', 'approved');

        // Now visible to all users
        Sanctum::actingAs($user);
        $this->getJson('/api/mt/contents?content_type=video')
            ->assertStatus(200)
            ->assertJsonCount(1, 'contents')
            ->assertJsonPath('contents.0.title', 'Product Demo YT');
    }
}
