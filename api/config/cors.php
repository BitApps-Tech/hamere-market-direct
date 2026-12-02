<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure your settings for cross-origin resource sharing
    | or "CORS". This determines what cross-origin operations may execute
    | in web browsers. You are free to adjust these settings as needed.
    |
    | To learn more: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
    |
    */

    'paths' => ['api/*'],

    'allowed_methods' => ['*'],

    'allowed_origins' => [
        'https://hananeelpastry.com',
        'https://www.hananeelpastry.com',
        'https://admin.hananeelpastry.com',
        'https://api.hananeelpastry.com',
        'http://localhost:8080',
        'http://127.0.0.1:8080',
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'http://localhost:3001',
        'http://127.0.0.1:3001',
        'http://localhost:5173',
        'http://127.0.0.1:5173',
        'http://localhost:4173',
        'http://127.0.0.1:4173',
    ],

    // Allow any HTTPS subdomains of the production domain (preview/staging, www vs apex edge cases)
    'allowed_origins_patterns' => [
        '#^https://([a-z0-9-]+\.)*hananeelpastry\.com$#i',
        '#^https://([a-z0-9-]+\.)*hamermarket\.com$#i',
        '#^http://localhost:\d+$#i',
        '#^http://127\.0\.0\.1:\d+$#i',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => false,

];
