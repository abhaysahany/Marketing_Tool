<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'whatsapp_gateway' => [
        'url' => env('WHATSAPP_GATEWAY_URL', 'http://127.0.0.1:3001'),
        'key' => env('WHATSAPP_GATEWAY_KEY', 'mt_gateway_dev_key_change_in_prod'),
        'tenant_id' => env('WHATSAPP_TENANT_ID', 'marketing_tool_local'),
    ],

    'external_leads' => [
        'api_key' => env('EXTERNAL_LEADS_API_KEY', 'mt_ext_leads_key_2026_change_in_prod'),
    ],

];
