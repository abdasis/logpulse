<?php

return [
    'connection' => env('LOGPULSE_DB_CONNECTION', null),

    'prefix' => 'cat-admin/logpulse',

    'middleware' => ['web', 'auth.admin'],

    'log_paths' => [
        storage_path('logs'),
    ],

    'log_pattern' => 'laravel*.log',

    'position_file' => storage_path('logpulse/scanner-positions.json'),

    'retention_days' => 30,
];
