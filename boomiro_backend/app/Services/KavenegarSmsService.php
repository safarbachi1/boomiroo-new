<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class KavenegarSmsService
{
    private string $apiKey;
    private string $baseUrl;
    private ?string $sender;

    public function __construct()
    {
        $this->apiKey = config('services.kavenegar.api_key');
        $this->baseUrl = config('services.kavenegar.base_url', 'https://api.kavenegar.com/v1');
        $this->sender = config('services.kavenegar.sender');
    }

    /**
     * Send simple SMS to guest
     */
    public function sendSms(string $receptor, string $message): bool
    {
        $normalizedReceptor = $this->normalizeReceptor($receptor);

        if ($normalizedReceptor === null) {
            Log::warning('Kavenegar SMS skipped: invalid receptor', [
                'receptor' => $receptor,
            ]);

            return false;
        }

        $receptor = $normalizedReceptor;

        try {
            $response = Http::asForm()->post("{$this->baseUrl}/{$this->apiKey}/sms/send.json", [
                'receptor' => $receptor,
                'sender' => $this->sender,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info("Kavenegar SMS sent successfully", [
                      "receiver" => $receptor,
                      "message" => $message,
                  ]);
                return true;
            }

            Log::error("Kavenegar SMS failed", [
                'receptor' => $receptor,
                'response' => $response->body()
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error("Kavenegar SMS exception: " . $e->getMessage(), [
                'receptor' => $receptor,
                'message' => $message
            ]);

            return false;
        }
    }


    /**
     * Normalize Iranian mobile numbers before sending.
     */
    private function normalizeReceptor(string $receptor): ?string
    {
        $receptor = strtr(trim($receptor), [
            '۰' => '0', '۱' => '1', '۲' => '2', '۳' => '3', '۴' => '4',
            '۵' => '5', '۶' => '6', '۷' => '7', '۸' => '8', '۹' => '9',
            '٠' => '0', '١' => '1', '٢' => '2', '٣' => '3', '٤' => '4',
            '٥' => '5', '٦' => '6', '٧' => '7', '٨' => '8', '٩' => '9',
        ]);

        $digits = preg_replace('/\D+/', '', $receptor) ?? '';

        if (preg_match('/^09\d{9}$/', $digits)) {
            return $digits;
        }

        if (preg_match('/^9\d{9}$/', $digits)) {
            return '0' . $digits;
        }

        if (preg_match('/^989\d{9}$/', $digits)) {
            return '0' . substr($digits, 2);
        }

        if (preg_match('/^00989\d{9}$/', $digits)) {
            return '0' . substr($digits, 4);
        }

        return null;
    }


    /**
     * Send SMS using lookup (template) method
     */
    public function sendLookup(string $receptor, string $template, array $tokens = []): bool
    {
        try {
            $params = [
                'receptor' => $receptor,
                'template' => $template,
            ];

            // Add tokens dynamically
            foreach ($tokens as $key => $value) {
                $params["token{$key}"] = $value;
            }

            $response = Http::post("{$this->baseUrl}/{$this->apiKey}/verify/lookup.json", $params);

            if ($response->successful()) {
                Log::info("Kavenegar lookup SMS sent successfully to {$receptor}");
                return true;
            }

            Log::error("Kavenegar lookup SMS failed", [
                'receptor' => $receptor,
                'template' => $template,
                'response' => $response->body()
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error("Kavenegar lookup SMS exception: " . $e->getMessage(), [
                'receptor' => $receptor,
                'template' => $template,
                'tokens' => $tokens
            ]);

            return false;
        }
    }
}