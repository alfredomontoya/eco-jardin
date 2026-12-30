
<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing
    |--------------------------------------------------------------------------
    |
    | Toborochi permite solicitudes desde Patujú en producción y desarrollo.
    | La autenticación SPA utiliza cookies HTTP-only mediante Sanctum.
    |
    */

    'paths' => [
        'api/*',
        'sanctum/csrf-cookie',
    ],

    'allowed_methods' => ['*'],

    'allowed_origins' => explode(
        ',',
        env(
            'CORS_ALLOWED_ORIGINS',
            'http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,https://ojitos.sofcruz.com'
        )
    ),

    'allowed_origins_patterns' => [
        // Acceso desde equipos de la red local durante desarrollo.
        '#^https?://(192\.168\.[0-9]+\.[0-9]+|10\.[0-9]+\.[0-9]+\.[0-9]+|172\.(1[6-9]|2[0-9]|3[01])\.[0-9]+\.[0-9]+)(:[0-9]+)?$#',
    ],

    'allowed_headers' => ['*'],

    'exposed_headers' => [],

    'max_age' => 0,

    'supports_credentials' => (bool) env(
        'CORS_SUPPORTS_CREDENTIALS',
        true
    ),

];
