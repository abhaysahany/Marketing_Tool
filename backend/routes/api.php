<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ContactController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\ExternalApiKeyController;
use App\Http\Controllers\Api\InboundLeadController;
use App\Http\Controllers\Api\LeadGenerationController;
use App\Http\Controllers\Api\MarketingPlannerController;
use App\Http\Controllers\Api\MarketingStrategyController;
use App\Http\Controllers\Api\MarketingToolsController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ShortUrlController;
use App\Http\Controllers\Api\SsoController;
use App\Http\Controllers\Api\WhatsappGatewayController;
use App\Http\Controllers\Api\WhatsappMarketingController;
use App\Models\User;
use Illuminate\Support\Facades\Route;

Route::get('/settings', [SettingsController::class, 'show']);

Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/sso-verify', [SsoController::class, 'verify']);

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::prefix('sso')->group(function () {
    Route::post('/sync-user', [SsoController::class, 'syncUser']);
    Route::get('/test-link', [SsoController::class, 'testLink']);
});

Route::prefix('admin')->middleware(['auth:sanctum', 'admin'])->group(function () {
    Route::get('/overview', function () {
        return response()->json([
            'total_users' => User::count(),
            'admin_users' => User::where('is_admin', true)->count(),
            'sso_linked_users' => User::whereNotNull('main_panel_user_id')->count(),
        ]);
    });
    Route::post('/settings', [SettingsController::class, 'update']);

    // Root Admin-only External API Key Management
    Route::get('/api-keys', [ExternalApiKeyController::class, 'index']);
    Route::post('/api-keys', [ExternalApiKeyController::class, 'store']);
    Route::patch('/api-keys/{externalApiKey}/toggle', [ExternalApiKeyController::class, 'toggle']);
    Route::delete('/api-keys/{externalApiKey}', [ExternalApiKeyController::class, 'destroy']);
});

// Marketing Strategy -> Campaign -> Tactic System
Route::prefix('marketing')->middleware('auth:sanctum')->group(function () {
    // Read & Genealogy routes: accessible to ALL authenticated users
    Route::get('/overview', [MarketingStrategyController::class, 'overview']);
    Route::get('/genealogy', [MarketingStrategyController::class, 'genealogy']);
    Route::get('/strategies', [MarketingStrategyController::class, 'strategies']);
    Route::get('/campaigns', [MarketingStrategyController::class, 'campaigns']);
    Route::get('/tactics', [MarketingStrategyController::class, 'tactics']);

    // Create / Update / Delete routes: ONLY Admin (Root ID)
    Route::middleware('admin')->group(function () {
        Route::post('/strategies', [MarketingStrategyController::class, 'storeStrategy']);
        Route::put('/strategies/{strategy}', [MarketingStrategyController::class, 'updateStrategy']);
        Route::delete('/strategies/{strategy}', [MarketingStrategyController::class, 'destroyStrategy']);

        Route::post('/campaigns', [MarketingStrategyController::class, 'storeCampaign']);
        Route::put('/campaigns/{campaign}', [MarketingStrategyController::class, 'updateCampaign']);
        Route::delete('/campaigns/{campaign}', [MarketingStrategyController::class, 'destroyCampaign']);

        Route::post('/tactics', [MarketingStrategyController::class, 'storeTactic']);
        Route::put('/tactics/{tactic}', [MarketingStrategyController::class, 'updateTactic']);
        Route::delete('/tactics/{tactic}', [MarketingStrategyController::class, 'destroyTactic']);
    });
});

// Lead Generation System (User sees own leads; Root Admin sees all users' leads)
Route::prefix('leads')->middleware('auth:sanctum')->group(function () {
    Route::get('/dashboard', [LeadGenerationController::class, 'dashboard']);
    Route::get('/', [LeadGenerationController::class, 'index']);
    Route::post('/', [LeadGenerationController::class, 'store']);
    Route::put('/{lead}', [LeadGenerationController::class, 'update']);
    Route::delete('/{lead}', [LeadGenerationController::class, 'destroy']);

    Route::get('/activities', [LeadGenerationController::class, 'activities']);
    Route::post('/activities', [LeadGenerationController::class, 'storeActivity']);

    Route::get('/trackers', [LeadGenerationController::class, 'trackers']);
    Route::post('/trackers', [LeadGenerationController::class, 'storeTracker']);
});

// WhatsApp Marketing (All users view & customize; Root Admin creates categories/subcategories/templates)
Route::prefix('whatsapp')->middleware('auth:sanctum')->group(function () {
    Route::get('/categories', [WhatsappMarketingController::class, 'categories']);
    Route::get('/templates', [WhatsappMarketingController::class, 'templates']);

    Route::middleware('admin')->group(function () {
        Route::post('/categories', [WhatsappMarketingController::class, 'storeCategory']);
        Route::delete('/categories/{category}', [WhatsappMarketingController::class, 'destroyCategory']);

        Route::post('/subcategories', [WhatsappMarketingController::class, 'storeSubcategory']);
        Route::delete('/subcategories/{subcategory}', [WhatsappMarketingController::class, 'destroySubcategory']);

        Route::post('/templates', [WhatsappMarketingController::class, 'storeTemplate']);
        Route::delete('/templates/{template}', [WhatsappMarketingController::class, 'destroyTemplate']);
    });
});

// Marketing Tools (Admin uploads Categories, Subcategories, Text & Image Contents; Users generate & save to Library)
Route::prefix('mt')->middleware('auth:sanctum')->group(function () {
    Route::get('/categories', [MarketingToolsController::class, 'categories']);
    Route::get('/contents', [MarketingToolsController::class, 'contents']);
    Route::post('/contents', [MarketingToolsController::class, 'storeContent']);
    Route::get('/my-submissions', [MarketingToolsController::class, 'mySubmissions']);
    Route::post('/submissions', [MarketingToolsController::class, 'submitContent']);
    Route::get('/library', [MarketingToolsController::class, 'library']);
    Route::post('/library', [MarketingToolsController::class, 'saveToLibrary']);
    Route::post('/library/{savedContent}/share-link', [MarketingToolsController::class, 'createShareLink']);
    Route::delete('/library/{savedContent}', [MarketingToolsController::class, 'destroyLibraryItem']);

    Route::middleware('admin')->group(function () {
        Route::get('/approvals', [MarketingToolsController::class, 'approvals']);
        Route::post('/approvals/{content}/approve', [MarketingToolsController::class, 'approveContent']);
        Route::post('/approvals/{content}/reject', [MarketingToolsController::class, 'rejectContent']);

        Route::post('/categories', [MarketingToolsController::class, 'storeCategory']);
        Route::delete('/categories/{category}', [MarketingToolsController::class, 'destroyCategory']);

        Route::post('/subcategories', [MarketingToolsController::class, 'storeSubcategory']);
        Route::delete('/subcategories/{subcategory}', [MarketingToolsController::class, 'destroySubcategory']);

        Route::delete('/contents/{content}', [MarketingToolsController::class, 'destroyContent']);
    });
});

// Live Main Dashboard Overview
Route::get('/dashboard/overview', [DashboardController::class, 'overview'])->middleware('auth:sanctum');

// Contacts & Contact Lists (User isolation + Root Admin view all)
Route::prefix('contacts')->middleware('auth:sanctum')->group(function () {
    Route::get('/lists', [ContactController::class, 'lists']);
    Route::post('/lists', [ContactController::class, 'storeList']);
    Route::delete('/lists/{contactList}', [ContactController::class, 'destroyList']);

    Route::get('/', [ContactController::class, 'index']);
    Route::post('/', [ContactController::class, 'store']);
    Route::post('/bulk', [ContactController::class, 'bulkImport']);
    Route::put('/{contact}', [ContactController::class, 'update']);
    Route::post('/{contact}/mark-messaged', [ContactController::class, 'markMessaged']);
    Route::delete('/{contact}', [ContactController::class, 'destroy']);
});

// Marketing Planner
Route::prefix('planners')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [MarketingPlannerController::class, 'index']);
    Route::post('/', [MarketingPlannerController::class, 'store']);
    Route::put('/{planner}', [MarketingPlannerController::class, 'update']);
    Route::delete('/{planner}', [MarketingPlannerController::class, 'destroy']);
});

// URL Shortener
Route::prefix('short-urls')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [ShortUrlController::class, 'index']);
    Route::post('/', [ShortUrlController::class, 'store']);
    Route::delete('/{shortUrl}', [ShortUrlController::class, 'destroy']);
});

// Multi-Tenant WhatsApp QR Gateway
Route::prefix('whatsapp-gateway')->middleware('auth:sanctum')->group(function () {
    Route::get('/status', [WhatsappGatewayController::class, 'status']);
    Route::post('/connect', [WhatsappGatewayController::class, 'connect']);
    Route::post('/send', [WhatsappGatewayController::class, 'send']);
    Route::post('/logout', [WhatsappGatewayController::class, 'logout']);
    Route::get('/logs', [WhatsappGatewayController::class, 'logs']);
});

// External Website Inbound Leads API (Protected by X-API-Key / Bearer Token)
Route::post('/external/new-leads', [InboundLeadController::class, 'ingest']);

// New Leads Management (User sees own matched leads, Admin sees all)
Route::prefix('new-leads')->middleware('auth:sanctum')->group(function () {
    Route::get('/', [InboundLeadController::class, 'index']);
    Route::patch('/{inboundLead}/status', [InboundLeadController::class, 'updateStatus']);
    Route::delete('/{inboundLead}', [InboundLeadController::class, 'destroy']);
});
