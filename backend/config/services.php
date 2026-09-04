<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Mailgun, Postmark, AWS and more. This file provides the de facto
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

    'esewa' => [
        'environment'  => env('ESEWA_ENVIRONMENT', 'uat'),
        'product_code' => env('ESEWA_PRODUCT_CODE', 'EPAYTEST'),
        'secret_key'   => env('ESEWA_SECRET_KEY'),
        'payment_url'  => env('ESEWA_PAYMENT_URL', 'https://rc-epay.esewa.com.np/api/epay/main/v2/form'),
        'status_url'   => env('ESEWA_STATUS_URL', 'https://rc.esewa.com.np/api/epay/transaction/status/'),
    ],

    'khalti' => [

        'secret_key' => env('KHALTI_SECRET_KEY'),

        'initiate_url' => env(
            'KHALTI_INITIATE_URL',
            'https://dev.khalti.com/api/v2/epayment/initiate/'
        ),

        'lookup_url' => env(
            'KHALTI_LOOKUP_URL',
            'https://dev.khalti.com/api/v2/epayment/lookup/'
        ),

    ],

    //The 150 is only a development fallback, not a claim that today's USD/NPR rate is 150.
    'currency' => [
        'api_key'  => env('CURRENCY_API_KEY'),
        'base_url' => env('CURRENCY_API_BASE_URL', 'https://v6.exchangerate-api.com/v6'),
        'timeout'  => env('CURRENCY_API_TIMEOUT', 5), // HTTP timeout in seconds
        'cache_ttl_seconds' => env('CURRENCY_CACHE_TTL', 86400), // Cache rates for 24 hours
        'fx_buffer_percent' => env('FX_BUFFER_PERCENT', 1.0),
        'rates' => [
            'USD_TO_NPR' => env('USD_TO_NPR_RATE', 150.00), // Fallback rate if API is unavailable
        ],
    ],

    // Payment-related configuration for expiry time of payment attempts. This is used to determine how long a payment attempt remains valid before it expires.
    'payments' => [
        'attempt_expiry_minutes' => env('PAYMENT_ATTEMPT_EXPIRY_MINUTES', 15),
    ],
];
