<?php

namespace App\Services\Payment;

use App\Contracts\PaymentGatewayInterface;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Throwable;

class SepGateway implements PaymentGatewayInterface
{
    public function __construct(
        private readonly string $terminalId,
        private readonly ?string $merchantId,
        private readonly string $tokenApiUrl,
        private readonly string $paymentUrl,
        private readonly string $verifyUrl,
        private readonly ?string $reverseUrl = null,
        private readonly int $timeout = 30,
        private readonly bool $verifySsl = true
    ) {}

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
                return ['success' => false, 'error' => 'مبلغ پرداخت نامعتبر است'];
            }

            if (!filter_var($callbackUrl, FILTER_VALIDATE_URL)) {
                return ['success' => false, 'error' => 'آدرس بازگشت نامعتبر است'];
            }

            $payload = [
                'Action' => 'Token',
                'TerminalId' => $this->terminalId,
                'Amount' => $amount,
                'ResNum' => (string) $orderId,
                'RedirectURL' => $callbackUrl,
            ];

            if (!empty($this->merchantId)) {
                $payload['MerchantId'] = $this->merchantId;
            }

            if (!empty($additionalData)) {
                $payload['Description'] = mb_substr($additionalData, 0, 250);
            }

            if (!empty($payerId)) {
                $payload['CustomerReferenceNumber'] = (string) $payerId;
            }

            $response = $this->postForm($this->tokenApiUrl, $payload);

            Log::info('SEP token response', ['response' => $response, 'order_id' => $orderId]);

            if (empty($response)) {
                return ['success' => false, 'error' => 'پاسخ معتبری از درگاه سامان دریافت نشد'];
            }

            $status = (string) Arr::get($response, 'status', Arr::get($response, 'Status', ''));

            if ($status === '1' || strtolower($status) === 'success') {
                $token = (string) (Arr::get($response, 'token') ?? Arr::get($response, 'Token') ?? '');
                if ($token === '') {
                    return ['success' => false, 'error' => 'توکن پرداخت از سمت درگاه سامان دریافت نشد'];
                }

                return [
                    'success' => true,
                    'ref_id' => $token,
                    'payment_url' => $this->buildPaymentUrl($token),
                    'token' => $token,
                    'res_code' => $status,
                ];
            }

            $message = Arr::get($response, 'message') ?? Arr::get($response, 'Message') ?? 'خطا در دریافت توکن از درگاه سامان';

            return ['success' => false, 'error' => $message, 'res_code' => $status];

        } catch (Throwable $exception) {
            Log::error('SEP token request exception', [
                'order_id' => $orderId,
                'amount' => $amount,
                'exception' => $exception->getMessage(),
            ]);

            return ['success' => false, 'error' => 'خطای غیرمنتظره در ارتباط با درگاه سامان'];
        }
    }

    /**
     * Verify payment transaction
     */
    public function verifyPayment(int|string $orderId, int|string $saleOrderId, int|string|null $saleReferenceId): array
    {
        try {
            if ($saleReferenceId === null || $saleReferenceId === '') {
                return ['success' => false, 'error' => 'شماره مرجع برای تأیید درگاه سامان یافت نشد'];
            }

            $payload = [
                'RefNum' => (string) $saleReferenceId,
                'TerminalNumber' => (int) $this->terminalId,
            ];

            $response = $this->postForm($this->verifyUrl, $payload);

            Log::info('SEP verify response', ['response' => $response, 'order_id' => $orderId]);

            if (empty($response)) {
                return ['success' => false, 'error' => 'پاسخ معتبری از سرویس تایید سامان دریافت نشد'];
            }

            $resultCode = Arr::get($response, 'ResultCode');
            $success = (bool) Arr::get($response, 'Success', false);

            if ($success && (int) $resultCode === 0) {
                $transactionDetail = Arr::get($response, 'TransactionDetail', []);

                return [
                    'success' => true,
                    'response_code' => (string) $resultCode,
                    'amount' => (int) Arr::get($transactionDetail, 'AffectiveAmount', 0),
                    'rrn' => Arr::get($transactionDetail, 'RRN'),
                    'ref_num' => Arr::get($transactionDetail, 'RefNum'),
                    'masked_pan' => Arr::get($transactionDetail, 'MaskedPan'),
                    'hashed_pan' => Arr::get($transactionDetail, 'HashedPan'),
                    'trace_no' => Arr::get($transactionDetail, 'StraceNo'),
                ];
            }

            return [
                'success' => false,
                'response_code' => (string) $resultCode,
                'error' => Arr::get($response, 'ResultDescription', 'تایید تراکنش سامان ناموفق بود'),
            ];

        } catch (Throwable $exception) {
            Log::error('SEP verify exception', [
                'order_id' => $orderId,
                'sale_reference_id' => $saleReferenceId,
                'exception' => $exception->getMessage(),
            ]);

            return ['success' => false, 'error' => 'خطا در تایید تراکنش سامان'];
        }
    }

    public function settlePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        return $this->verifyPayment($orderId, $saleOrderId, $saleReferenceId);
    }

    public function inquirePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        return $this->verifyPayment($orderId, $saleOrderId, $saleReferenceId);
    }

    public function reversePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        if (empty($this->reverseUrl)) {
            return ['success' => false, 'error' => 'سرویس بازگشت وجه برای درگاه سامان پیکربندی نشده است'];
        }

        try {
            $payload = [
                'RefNum' => (string) $saleReferenceId,
                'TerminalNumber' => (int) $this->terminalId,
            ];

            $response = $this->postForm($this->reverseUrl, $payload);

            if (empty($response)) {
                return ['success' => false, 'error' => 'پاسخ معتبری از سرویس بازگشت وجه سامان دریافت نشد'];
            }

            $resultCode = Arr::get($response, 'ResultCode');
            $success = (bool) Arr::get($response, 'Success', false);

            if ($success && (int) $resultCode === 0) {
                return ['success' => true, 'response_code' => (string) $resultCode];
            }

            return [
                'success' => false,
                'response_code' => (string) $resultCode,
                'error' => Arr::get($response, 'ResultDescription', 'بازگشت وجه سامان ناموفق بود'),
            ];

        } catch (Throwable $exception) {
            Log::error('SEP reverse exception', [
                'order_id' => $orderId,
                'sale_reference_id' => $saleReferenceId,
                'exception' => $exception->getMessage(),
            ]);

            return ['success' => false, 'error' => 'خطا در بازگشت وجه سامان'];
        }
    }

    public function getName(): string
    {
        return 'sep';
    }

    /**
     * Send form request to SEP API.
     */
    private function postForm(string $url, array $payload): ?array
    {
        $request = Http::timeout($this->timeout)
            ->withHeaders(['Accept' => 'application/json']);

        if (! $this->verifySsl) {
            $request = $request->withoutVerifying();
        }

        try {
            $response = $request->asForm()->post($url, $payload)->throw();
            return $response->json();
        } catch (Throwable $exception) {
            Log::error('SEP API request failed', [
                'url' => $url,
                'payload' => $payload,
                'message' => $exception->getMessage(),
                'body' => method_exists($exception, 'response') ? optional($exception->response)->json() : null,
            ]);
            return null;
        }
    }

    private function buildPaymentUrl(string $token): string
    {
        return rtrim($this->paymentUrl, '/') . "?Token={$token}";
    }
}
