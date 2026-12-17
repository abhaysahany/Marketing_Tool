<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Shared Secret Key (must match Main Panel's SSO secret)
    |--------------------------------------------------------------------------
    */
    'shared_secret' => env('SSO_SHARED_SECRET', 'change-this-to-a-strong-64-char-secret-key'),

    /*
    |--------------------------------------------------------------------------
    | SSO Token Time-To-Live (in seconds)
    |--------------------------------------------------------------------------
    */
    'token_ttl' => (int) env('SSO_TOKEN_TTL', 60),

    /*
    |--------------------------------------------------------------------------
    | Main Panel URL & Optional Credential Verify Endpoint
    |--------------------------------------------------------------------------
    */
    'main_panel_url' => env('MAIN_PANEL_URL', 'http://localhost:8080'),
    'main_panel_verify_url' => env('MAIN_PANEL_VERIFY_URL', ''),

    /*
    |--------------------------------------------------------------------------
    | Marketing Tool Frontend URL
    |--------------------------------------------------------------------------
    */
    'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),

    /*
    |--------------------------------------------------------------------------
    | Root Admin Identifiers (comma-separated in .env)
    |--------------------------------------------------------------------------
    */
    'root_admin_ids' => array_values(array_filter(array_map('trim', explode(',', (string) env('ROOT_ADMIN_IDS', 'MEM-1001'))))),
    'root_admin_emails' => array_values(array_filter(array_map(
        fn ($email) => strtolower(trim($email)),
        explode(',', (string) env('ROOT_ADMIN_EMAILS', 'admin@mainpanel.test'))
    ))),
];
