<?php

namespace App\Services\Payment;

use App\Contracts\PaymentGatewayInterface;
use App\Models\ReservationOnlinePayment;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class SadadGateway implements PaymentGatewayInterface
{
    private const PAYMENT_REQUEST_ENDPOINT = '/Request/PaymentRequest';

    private const PAYMENT_VERIFY_ENDPOINT = '/Advice/Verify';

    private const PAYMENT_SETTLE_ENDPOINT = '/Advice/Settle';

    private const PAYMENT_INQUIRY_ENDPOINT = '/Advice/Inquiry';

    private const PAYMENT_REVERSE_ENDPOINT = '/Advice/Reverse';

    public function __construct(
        private readonly string $terminalId,
        private readonly string $merchantId,
        private readonly string $merchantKey,
        private readonly string $apiBaseUrl,
        private readonly string $purchaseBaseUrl,
        private readonly int $timeout = 30,
        private readonly bool $verifySsl = true
    ) {
    }

    /**
     * Initialize payment request
     */
    public function initiatePayment(
        int $orderId,
        int $amount,
        string $callbackUrl,
        ?string $additionalData = null,
        ?int $payerId = null
    ): array {
        try {
            if ($amount <= 0) {
                return [
                    'success' => false,
                    'error' => 'مبلغ پرداخت نامعتبر است',
                ];
            }

            $signData = $this->encryptPkcs7("{$this->terminalId};{$orderId};{$amount}");

            $payload = [
                'TerminalId' => $this->terminalId,
                'MerchantId' => $this->merchantId,
                'Amount' => $amount,
                'SignData' => $signData,
                'ReturnUrl' => $callbackUrl,
                'LocalDateTime' => now()->format('m/d/Y g:i:s a'),
                'OrderId' => (string) $orderId,
            ];

            if (! empty($additionalData)) {
                $payload['AdditionalData'] = $additionalData;
            }

            $response = $this->post(self::PAYMENT_REQUEST_ENDPOINT, $payload);

            if (empty($response)) {
                return [
                    'success' => false,
                    'error' => 'پاسخ معتبری از درگاه سداد دریافت نشد',
                ];
            }

            $resCode = (string) Arr::get($response, 'ResCode', '');

            if ($resCode === '0') {
                $token = (string) Arr::get($response, 'Token', '');

                return [
                    'success' => true,
                    'ref_id' => $token,
                    'payment_url' => $this->buildPurchaseUrl($token),
                    'res_code' => $resCode,
                ];
            }

            Log::warning('Sadad payment initiation failed', [
                'order_id' => $orderId,
                'response' => $response,
            ]);

            return [
                'success' => false,
                'error' => Arr::get($response, 'Description', 'خطا در اتصال به درگاه سداد'),
                'res_code' => $resCode,
            ];
        } catch (Throwable $exception) {
            Log::error('Sadad payment initiation exception', [
                'order_id' => $orderId,
                'amount' => $amount,
                'exception' => $exception->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در ارتباط با درگاه سداد',
            ];
        }
    }

    /**
     * Verify payment transaction
     */
    public function verifyPayment(int|string $orderId, int|string $saleOrderId, int|string|null $saleReferenceId): array
    {
        try {
            // For Sadad, the real token is stored in ref_id, not sale_reference_id
            // We need to fetch it from database
            $payment = ReservationOnlinePayment::where('sale_order_id', $saleOrderId)
                ->where('gateway', 'sadad')
                ->first();

            $token = $payment?->ref_id;

            if (empty($token)) {
                Log::error('Sadad payment verification: Token not found in ref_id', [
                    'sale_order_id' => $saleOrderId,
                    'payment_id' => $payment?->id,
                    'ref_id' => $payment?->ref_id,
                    'sale_reference_id' => $payment?->sale_reference_id,
                ]);

                return [
                    'success' => false,
                    'error' => 'توکن پرداخت برای تأیید درگاه سداد یافت نشد',
                ];
            }

            Log::info('Sadad payment verification: Using token from ref_id', [
                'sale_order_id' => $saleOrderId,
                'payment_id' => $payment->id,
                'token_length' => strlen($token),
                'token_preview' => substr($token, 0, 20) . '...',
            ]);

            $payload = [
                'Token' => $token,
                'SignData' => $this->encryptPkcs7($token),
            ];

            $response = $this->post(self::PAYMENT_VERIFY_ENDPOINT, $payload);

            if (empty($response)) {
                return [
                    'success' => false,
                    'error' => 'پاسخ معتبری از درگاه سداد دریافت نشد',
                ];
            }

            $resCode = (string) Arr::get($response, 'ResCode', '');

            if ($resCode === '0') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                    'system_trace_no' => Arr::get($response, 'SystemTraceNo'),
                    'retrieval_ref_no' => Arr::get($response, 'RetrivalRefNo'),
                    'card_pan' => Arr::get($response, 'MaskedPan'),
                    'order_id' => Arr::get($response, 'OrderId', $saleOrderId),
                ];
            }

            Log::warning('Sadad payment verification failed', [
                'order_id' => $orderId,
                'token' => $token,
                'response' => $response,
            ]);

            return [
                'success' => false,
                'error' => Arr::get($response, 'Description', 'تأیید پرداخت سداد ناموفق بود'),
                'response_code' => $resCode,
            ];
        } catch (Throwable $exception) {
            Log::error('Sadad payment verification exception', [
                'order_id' => $orderId,
                'token' => $saleReferenceId,
                'exception' => $exception->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در تأیید تراکنش سداد',
            ];
        }
    }

    /**
     * Settle payment transaction
     */
    public function settlePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        return $this->postAdviceRequest(
            endpoint: self::PAYMENT_SETTLE_ENDPOINT,
            orderId: $orderId,
            saleReferenceId: $saleReferenceId
        );
    }

    /**
     * Inquiry payment transaction status
     */
    public function inquirePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        return $this->postAdviceRequest(
            endpoint: self::PAYMENT_INQUIRY_ENDPOINT,
            orderId: $orderId,
            saleReferenceId: $saleReferenceId
        );
    }

    /**
     * Reverse payment transaction
     */
    public function reversePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        return $this->postAdviceRequest(
            endpoint: self::PAYMENT_REVERSE_ENDPOINT,
            orderId: $orderId,
            saleReferenceId: $saleReferenceId
        );
    }

    public function getName(): string
    {
        return 'sadad';
    }

    /**
     * Send POST request to Sadad API
     *
     * @return array<string, mixed>|null
     */
    private function post(string $endpoint, array $payload): ?array
    {
        $url = rtrim($this->apiBaseUrl, '/') . $endpoint;

        $request = Http::withHeaders([
            'Accept' => 'application/json',
            'Content-Type' => 'application/json; charset=utf-8',
        ])
            ->timeout($this->timeout);

        if (! $this->verifySsl) {
            $request = $request->withoutVerifying();
        }

        try {
            $response = $request->post($url, $payload)->throw();

            return $response->json();
        } catch (RequestException $exception) {
            Log::error('Sadad API request failed', [
                'url' => $url,
                'payload' => $payload,
                'status' => optional($exception->response)->status(),
                'body' => optional($exception->response)->json(),
                'message' => $exception->getMessage(),
            ]);

            return null;
        } catch (Throwable $exception) {
            Log::error('Sadad API unexpected error', [
                'url' => $url,
                'payload' => $payload,
                'message' => $exception->getMessage(),
            ]);

            return null;
        }
    }

    private function postAdviceRequest(string $endpoint, int|string $orderId, int|string $saleReferenceId): array
    {
        try {
            // For Sadad, the real token is stored in ref_id, not sale_reference_id
            // We need to fetch it from database
            $payment = ReservationOnlinePayment::where('sale_order_id', $orderId)
                ->where('gateway', 'sadad')
                ->first();

            $token = $payment?->ref_id;

            if (empty($token)) {
                Log::error('Sadad advice request: Token not found in ref_id', [
                    'endpoint' => $endpoint,
                    'order_id' => $orderId,
                    'payment_id' => $payment?->id,
                    'ref_id' => $payment?->ref_id,
                    'sale_reference_id' => $payment?->sale_reference_id,
                ]);

                return [
                    'success' => false,
                    'error' => 'توکن یا شناسه پیگیری برای درخواست سداد موجود نیست',
                ];
            }

            Log::info('Sadad advice request: Using token from ref_id', [
                'endpoint' => $endpoint,
                'order_id' => $orderId,
                'payment_id' => $payment->id,
                'token_length' => strlen($token),
            ]);

            $payload = [
                'Token' => $token,
                'SignData' => $this->encryptPkcs7($token),
            ];

            $response = $this->post($endpoint, $payload);

            if (empty($response)) {
                return [
                    'success' => false,
                    'error' => 'پاسخ معتبری از درگاه سداد دریافت نشد',
                ];
            }

            $resCode = (string) Arr::get($response, 'ResCode', '');

            if ($resCode === '0') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                ];
            }

            Log::warning('Sadad advice request failed', [
                'endpoint' => $endpoint,
                'order_id' => $orderId,
                'token' => $token,
                'response' => $response,
            ]);

            return [
                'success' => false,
                'error' => Arr::get($response, 'Description', 'پاسخ ناموفق از درگاه سداد'),
                'response_code' => $resCode,
            ];
        } catch (Throwable $exception) {
            Log::error('Sadad advice request exception', [
                'endpoint' => $endpoint,
                'order_id' => $orderId,
                'token' => $saleReferenceId,
                'exception' => $exception->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در ارتباط با درگاه سداد',
            ];
        }
    }

    private function encryptPkcs7(string $value): string
    {
        $decodedKey = base64_decode($this->merchantKey, true);

        if ($decodedKey === false) {
            throw new \RuntimeException('Sadad merchant key is invalid');
        }

        $cipherText = openssl_encrypt($value, 'DES-EDE3', $decodedKey, OPENSSL_RAW_DATA);

        if ($cipherText === false) {
            throw new \RuntimeException('Sadad encryption failed');
        }

        return base64_encode($cipherText);
    }

    private function buildPurchaseUrl(string $token): string
    {
        $baseUrl = rtrim($this->purchaseBaseUrl, '/');

        return "{$baseUrl}?Token={$token}";
    }
}




