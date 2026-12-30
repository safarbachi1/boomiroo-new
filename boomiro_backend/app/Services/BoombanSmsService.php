<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class BoombanSmsService
{
    private string $apiKey;
    private string $baseUrl;
    private string $sender;

    public function __construct()
    {
        $this->apiKey = config('services.booman.api_key');
        $this->baseUrl = config('services.booman.base_url', 'https://api.booman.ir/v1');
        $this->sender = config('services.booman.sender', '10008663');
    }

    /**
     * Send SMS to Boombaan/TourLeader
     */
    public function sendSms(string $receptor, string $message): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/sms/send", [
                'sender' => $this->sender,
                'receptor' => $receptor,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info("Booman SMS sent successfully to {$receptor}");
                return true;
            }

            Log::error("Booman SMS failed", [
                'receptor' => $receptor,
                'response' => $response->body()
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error("Booman SMS exception: " . $e->getMessage(), [
                'receptor' => $receptor,
                'message' => $message
            ]);

            return false;
        }
    }

    /**
     * Send bulk SMS to multiple Boombaan/TourLeaders
     */
    public function sendBulkSms(array $receptors, string $message): bool
    {
        try {
            $response = Http::withHeaders([
                'Authorization' => "Bearer {$this->apiKey}",
                'Content-Type' => 'application/json',
            ])->post("{$this->baseUrl}/sms/send-bulk", [
                'sender' => $this->sender,
                'receptors' => $receptors,
                'message' => $message,
            ]);

            if ($response->successful()) {
                Log::info("Booman bulk SMS sent successfully", ['count' => count($receptors)]);
                return true;
            }

            Log::error("Booman bulk SMS failed", [
                'receptors' => $receptors,
                'response' => $response->body()
            ]);

            return false;
        } catch (\Exception $e) {
            Log::error("Booman bulk SMS exception: " . $e->getMessage(), [
                'receptors' => $receptors,
                'message' => $message
            ]);

            return false;
        }
    }
}