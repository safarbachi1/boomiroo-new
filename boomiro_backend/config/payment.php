<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Default Payment Gateway
    |--------------------------------------------------------------------------
    |
    | This option controls the default payment gateway that will be used
    | when no specific gateway is requested.
    |
    */

    'default' => env('PAYMENT_DEFAULT_GATEWAY', 'mellat'),

    /*
    |--------------------------------------------------------------------------
    | Payment Gateways Configuration
    |--------------------------------------------------------------------------
    |
    | Here you may configure the credentials for each payment gateway.
    | Make sure to set these values in your .env file.
    |
    */

    'mellat' => [
        'terminal_id' => env('MELLAT_TERMINAL_ID'),
        'username' => env('MELLAT_USERNAME'),
        'password' => env('MELLAT_PASSWORD'),
        'enabled' => env('MELLAT_ENABLED', true),
    ],

    'sadad' => [
        'terminal_id' => env('SADAD_TERMINAL_ID'),
        'merchant_id' => env('SADAD_MERCHANT_ID'),
        'merchant_key' => env('SADAD_MERCHANT_KEY'),
        'api_url' => env('SADAD_API_URL', 'https://sadad.shaparak.ir/vpg/api/v0'),
        'payment_url' => env('SADAD_PAYMENT_URL', 'https://sadad.shaparak.ir/VPG/Purchase'),
        'timeout' => env('SADAD_TIMEOUT', 30),
        'verify_ssl' => env('SADAD_VERIFY_SSL', true),
        'enabled' => env('SADAD_ENABLED', true),
    ],

    'sep' => [
        'terminal_id' => env('SEP_TERMINAL_ID'),
        'merchant_id' => env('SEP_MERCHANT_ID'),
        'token_api_url' => env('SEP_TOKEN_API_URL', 'https://sep.shaparak.ir/onlinepg/onlinepg'),
        'payment_url' => env('SEP_PAYMENT_URL', 'https://sep.shaparak.ir/OnlinePG/SendToken'),
        'verify_url' => env('SEP_VERIFY_URL', 'https://sep.shaparak.ir/verifyTxnRandomSessionkey/ipg/VerifyTransaction'),
        'reverse_url' => env('SEP_REVERSE_URL', 'https://sep.shaparak.ir/verifyTxnRandomSessionkey/ipg/ReverseTransaction'),
        'timeout' => env('SEP_TIMEOUT', 30),
        'verify_ssl' => env('SEP_VERIFY_SSL', true),
        'callback_url' => env('SEP_CALLBACK_URL'),
        'enabled' => env('SEP_ENABLED', true),
    ],

    /*
    |--------------------------------------------------------------------------
    | Payment Callback URLs
    |--------------------------------------------------------------------------
    |
    | Here you may configure the callback URLs for payment verification.
    |
    */

    'callback_url' => env('PAYMENT_CALLBACK_URL', '/api/payment/callback'),

    /*
    |--------------------------------------------------------------------------
    | Payment Settings
    |--------------------------------------------------------------------------
    |
    | General payment settings
    |
    */

    'settings' => [
        'auto_settle' => env('PAYMENT_AUTO_SETTLE', false),
        'auto_settle_delay' => env('PAYMENT_AUTO_SETTLE_DELAY', 1440), // minutes (24 hours)
        'verify_timeout' => env('PAYMENT_VERIFY_TIMEOUT', 15), // minutes
        'reverse_timeout' => env('PAYMENT_REVERSE_TIMEOUT', 120), // minutes
    ],
];
