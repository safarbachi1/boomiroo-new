<?php

namespace App\Services\Payment;

use App\Contracts\PaymentGatewayInterface;
use Illuminate\Support\Facades\Log;
use SoapClient;
use SoapFault;

class BankMellatGateway implements PaymentGatewayInterface
{
    private const WSDL_URL = 'https://bpm.shaparak.ir/pgwchannel/services/pgw?wsdl';

    private const PAYMENT_URL = 'https://bpm.shaparak.ir/pgwchannel/startpay.mellat';

    private const TIMEOUT = 30;

    public function __construct(
        private readonly string $terminalId,
        private readonly string $username,
        private readonly string $password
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
            $localDate = now()->format('Ymd');
            $localTime = now()->format('His');
            // Ensure terminalId is Long type
            $terminalId = (int) $this->terminalId;

            // Ensure orderId is valid (max 10 digits for Long type, min 6 digits)
            $orderId = (int) $orderId;
            
            // Check if orderId is too small (minimum 6 digits recommended)
            if ($orderId < 100000) {
                Log::warning('Bank Mellat OrderId is too small', [
                    'order_id' => $orderId,
                    'minimum_recommended' => 100000,
                ]);
            }
            
            if ($orderId > 9999999999) {
                // If orderId is too large, use modulo to fit in Long range
                $orderId = $orderId % 10000000000;
                Log::warning('Bank Mellat OrderId was too large, truncated', [
                    'original_order_id' => $orderId,
                    'truncated_order_id' => $orderId,
                ]);
            }
            
            // Ensure orderId is positive
            if ($orderId <= 0) {
                return [
                    'success' => false,
                    'error' => 'OrderId باید عدد مثبت باشد',
                ];
            }

            // Ensure amount is positive
            $amount = (int) $amount;
            if ($amount <= 0) {
                return [
                    'success' => false,
                    'error' => 'مبلغ باید بیشتر از صفر باشد',
                ];
            }

            // Ensure callbackUrl is absolute URL and uses Domain (not IP)
            if (! filter_var($callbackUrl, FILTER_VALIDATE_URL)) {
                // If relative URL, make it absolute
                $callbackUrl = url($callbackUrl);
            }
            
            // Important: Mellat requires Domain name, not IP address
            // Extract host and check if it's an IP
            $parsedUrl = parse_url($callbackUrl);
            if (isset($parsedUrl['host']) && filter_var($parsedUrl['host'], FILTER_VALIDATE_IP)) {
                Log::warning('Bank Mellat Callback URL uses IP instead of Domain', [
                    'callback_url' => $callbackUrl,
                    'note' => 'Mellat requires Domain name, not IP address',
                ]);
            }
            
            // Ensure callback URL doesn't have problematic characters
            $callbackUrl = trim($callbackUrl);
            
            // Remove query parameters if any (Mellat will add its own)
            $callbackUrl = strtok($callbackUrl, '?');

            // Truncate additionalData if too long (max 1000 chars)
            $additionalData = "wallet_{$orderId}";


            // Ensure payerId is valid
            $payerId = $payerId ?? 0;
            $payerId = (int) $payerId;

            Log::info('Bank Mellat Payment Request', [
                'terminal_id' => $terminalId,
                'terminal_id_type' => gettype($terminalId),
                'order_id' => $orderId,
                'order_id_length' => strlen((string) $orderId),
                'amount' => $amount,
                'local_date' => $localDate,
                'local_date_format' => 'YYYYMMDD',
                'local_time' => $localTime,
                'local_time_format' => 'HH:MM:SS',
                'callback_url' => $callbackUrl,
                'callback_url_length' => strlen($callbackUrl),
                'additional_data_length' => mb_strlen($additionalData),
                'payer_id' => $payerId,
            ]);

            $client = $this->createSoapClient();

            // Prepare request parameters exactly as Mellat expects
            // Note: terminalId, orderId, amount, payerId should be Long (integer)
            // userName, userPassword, localDate, localTime, additionalData, callBackUrl should be String
            $requestParams = [
                'terminalId' => $terminalId, // Long
                'userName' => $this->username, // String
                'userPassword' => $this->password, // String
                'orderId' => $orderId, // Long
                'amount' => $amount, // Long
                'localDate' => $localDate, // String (YYYYMMDD)
                'localTime' => $localTime, // String (HH:MM:SS)
                'additionalData' => $additionalData, // String
                'callBackUrl' => $callbackUrl, // String
                'payerId' => $payerId, // Long
            ];

            Log::info('Bank Mellat SOAP Request Parameters', [
                'terminalId' => $terminalId,
                'userName' => $this->username,
                'userPassword' => '***',
                'orderId' => $orderId,
                'amount' => $amount,
                'localDate' => $localDate,
                'localTime' => $localTime,
                'additionalData' => $additionalData,
                'callBackUrl' => $callbackUrl,
                'payerId' => $payerId,
            ]);

            $result = $client->bpPayRequest($requestParams);

            $response = $result->return ?? '';

            if (empty($response)) {
                Log::error('Bank Mellat Empty Response', [
                    'order_id' => $orderId,
                    'terminal_id' => $terminalId,
                    'request_params' => [
                        'terminalId' => $terminalId,
                        'orderId' => $orderId,
                        'amount' => $amount,
                        'localDate' => $localDate,
                        'localTime' => $localTime,
                    ],
                ]);

                return [
                    'success' => false,
                    'error' => 'پاسخ خالی از درگاه دریافت شد',
                ];
            }

            $responseParts = explode(',', $response);
            $resCode = $responseParts[0] ?? '';

            Log::info('Bank Mellat Payment Response', [
                'order_id' => $orderId,
                'response_code' => $resCode,
                'full_response' => $response,
            ]);

            if ($resCode === '0') {
                $refId = $responseParts[1] ?? '';

                return [
                    'success' => true,
                    'ref_id' => $refId,
                    'payment_url' => self::PAYMENT_URL,
                    'res_code' => $resCode,
                ];
            }

            Log::error('Bank Mellat Payment Error', [
                'order_id' => $orderId,
                'response_code' => $resCode,
                'error_message' => $this->getErrorMessage($resCode),
                'request_params' => [
                    'terminalId' => $terminalId,
                    'orderId' => $orderId,
                    'amount' => $amount,
                    'localDate' => $localDate,
                    'localTime' => $localTime,
                    'callbackUrl_length' => strlen($callbackUrl),
                    'additionalData_length' => mb_strlen($additionalData),
                ],
            ]);

            return [
                'success' => false,
                'error' => $this->getErrorMessage($resCode),
                'res_code' => $resCode,
            ];
        } catch (SoapFault $e) {
            Log::error('Bank Mellat SOAP Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطا در ارتباط با درگاه پرداخت',
            ];
        } catch (\Exception $e) {
            Log::error('Bank Mellat Payment Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در پردازش درخواست',
            ];
        }
    }

    /**
     * Verify payment transaction
     */
    public function verifyPayment(int|string $orderId, int|string $saleOrderId, int|string|null $saleReferenceId): array
    {
        try {
            $orderId = (int) $orderId;
            $saleOrderId = (int) $saleOrderId;
            // For Mellat, saleReferenceId can be null in initial verify
            // It will be received from verify response
            $saleReferenceId = $saleReferenceId !== null ? (int) $saleReferenceId : 0;

            $client = $this->createSoapClient();

            $result = $client->bpVerifyRequest([
                'terminalId' => $this->terminalId,
                'userName' => $this->username,
                'userPassword' => $this->password,
                'orderId' => $orderId,
                'saleOrderId' => $saleOrderId,
                'saleReferenceId' => $saleReferenceId,
            ]);

            $resCode = $result->return ?? '';

            if ($resCode === '0') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                ];
            }

            return [
                'success' => false,
                'error' => $this->getErrorMessage($resCode),
                'response_code' => $resCode,
            ];
        } catch (SoapFault $e) {
            Log::error('Bank Mellat Verify SOAP Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
                'sale_order_id' => $saleOrderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطا در ارتباط با درگاه پرداخت برای تأیید تراکنش',
            ];
        } catch (\Exception $e) {
            Log::error('Bank Mellat Verify Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در تأیید تراکنش',
            ];
        }
    }

    /**
     * Settle payment transaction
     */
    public function settlePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        try {
            $orderId = (int) $orderId;
            $saleOrderId = (int) $saleOrderId;
            $saleReferenceId = (int) $saleReferenceId;

            $client = $this->createSoapClient();

            $result = $client->bpSettleRequest([
                'terminalId' => $this->terminalId,
                'userName' => $this->username,
                'userPassword' => $this->password,
                'orderId' => $orderId,
                'saleOrderId' => $saleOrderId,
                'saleReferenceId' => $saleReferenceId,
            ]);

            $resCode = $result->return ?? '';

            // Code 0 or 45 means successful settlement
            if ($resCode === '0' || $resCode === '45') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                ];
            }

            return [
                'success' => false,
                'error' => $this->getErrorMessage($resCode),
                'response_code' => $resCode,
            ];
        } catch (SoapFault $e) {
            Log::error('Bank Mellat Settle SOAP Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
                'sale_order_id' => $saleOrderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطا در ارتباط با درگاه پرداخت برای واریز وجه',
            ];
        } catch (\Exception $e) {
            Log::error('Bank Mellat Settle Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در واریز وجه',
            ];
        }
    }

    /**
     * Inquiry payment transaction status
     */
    public function inquirePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        try {
            $orderId = (int) $orderId;
            $saleOrderId = (int) $saleOrderId;
            $saleReferenceId = (int) $saleReferenceId;

            $client = $this->createSoapClient();

            $result = $client->bpInquiryRequest([
                'terminalId' => $this->terminalId,
                'userName' => $this->username,
                'userPassword' => $this->password,
                'orderId' => $orderId,
                'saleOrderId' => $saleOrderId,
                'saleReferenceId' => $saleReferenceId,
            ]);

            $resCode = $result->return ?? '';

            if ($resCode === '0') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                ];
            }

            return [
                'success' => false,
                'error' => $this->getErrorMessage($resCode),
                'response_code' => $resCode,
            ];
        } catch (SoapFault $e) {
            Log::error('Bank Mellat Inquiry SOAP Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطا در ارتباط با درگاه پرداخت برای استعلام',
            ];
        } catch (\Exception $e) {
            Log::error('Bank Mellat Inquiry Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در استعلام تراکنش',
            ];
        }
    }

    /**
     * Reverse payment transaction
     */
    public function reversePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array
    {
        try {
            $orderId = (int) $orderId;
            $saleOrderId = (int) $saleOrderId;
            $saleReferenceId = (int) $saleReferenceId;

            $client = $this->createSoapClient();

            $result = $client->bpReversalRequest([
                'terminalId' => $this->terminalId,
                'userName' => $this->username,
                'userPassword' => $this->password,
                'orderId' => $orderId,
                'saleOrderId' => $saleOrderId,
                'saleReferenceId' => $saleReferenceId,
            ]);

            $resCode = $result->return ?? '';

            if ($resCode === '0') {
                return [
                    'success' => true,
                    'response_code' => $resCode,
                ];
            }

            return [
                'success' => false,
                'error' => $this->getErrorMessage($resCode),
                'response_code' => $resCode,
            ];
        } catch (SoapFault $e) {
            Log::error('Bank Mellat Reverse SOAP Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطا در ارتباط با درگاه پرداخت برای برگشت وجه',
            ];
        } catch (\Exception $e) {
            Log::error('Bank Mellat Reverse Error', [
                'message' => $e->getMessage(),
                'order_id' => $orderId,
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در برگشت وجه',
            ];
        }
    }

    /**
     * Get gateway name
     */
    public function getName(): string
    {
        return 'mellat';
    }

    /**
     * Create SOAP client with SSL bypass for development
     */
    private function createSoapClient(): SoapClient
    {
        $context = stream_context_create([
            'ssl' => [
                'verify_peer' => false,
                'verify_peer_name' => false,
                'allow_self_signed' => true,
            ],
            'http' => [
                'timeout' => self::TIMEOUT,
            ],
        ]);

        return new SoapClient(self::WSDL_URL, [
            'soap_version' => SOAP_1_1,
            'exceptions' => true,
            'stream_context' => $context,
            'cache_wsdl' => WSDL_CACHE_NONE,
            'trace' => true,
        ]);
    }

    /**
     * Get error message based on response code
     */
    private function getErrorMessage(string $resCode): string
    {
        return match ($resCode) {
            '11' => 'شماره کارت نامعتبر است',
            '12' => 'موجودی کافی نیست',
            '13' => 'رمز نادرست است',
            '14' => 'تعداد دفعات وارد کردن رمز بیش از حد مجاز است',
            '15' => 'کارت نامعتبر است',
            '16' => 'دفعات برداشت وجه بیش از حد مجاز است',
            '17' => 'کاربر از انجام تراکنش منصرف شده است',
            '18' => 'تاریخ انقضای کارت گذشته است',
            '19' => 'مبلغ برداشت وجه بیش از حد مجاز است',
            '111' => 'صادرکننده کارت نامعتبر است',
            '112' => 'خطای سویچ صادرکننده کارت',
            '113' => 'پاسخی از صادرکننده کارت دریافت نشد',
            '114' => 'دارنده کارت مجاز به انجام این تراکنش نیست',
            '21' => 'پذیرنده نامعتبر است',
            '23' => 'خطای امنیتی رخ داده است',
            '24' => 'اطلاعات کاربری پذیرنده نامعتبر است',
            '25' => 'مبلغ نامعتبر است',
            '31' => 'پاسخ نامعتبر است',
            '32' => 'فرمت اطلاعات وارد شده صحیح نمی‌باشد',
            '33' => 'حساب نامعتبر است',
            '34' => 'خطای سیستمی',
            '35' => 'تاریخ نامعتبر است',
            '41' => 'شماره درخواست تکراری است',
            '42' => 'تراکنش Sale یافت نشد',
            '43' => 'قبلاً درخواست Verify داده شده است',
            '44' => 'درخواست Verify یافت نشد',
            '45' => 'تراکنش Settle شده است',
            '46' => 'تراکنش Settle نشده است',
            '47' => 'تراکنش Settle یافت نشد',
            '48' => 'تراکنش Reverse شده است',
            '49' => 'تراکنش Refund یافت نشد',
            '412' => 'شناسه قبض نادرست است',
            '413' => 'شناسه پرداخت نادرست است',
            '414' => 'سازمان صادرکننده قبض نامعتبر است',
            '415' => 'زمان جلسه کاری به پایان رسیده است',
            '416' => 'خطا در ثبت اطلاعات',
            '417' => 'شناسه پرداخت‌کننده نامعتبر است',
            '418' => 'اشکال در تعریف اطلاعات مشتری',
            '419' => 'تعداد دفعات ورود اطلاعات از حد مجاز گذشته است',
            '421' => 'IP نامعتبر است',
            '51' => 'تراکنش تکراری است',
            '54' => 'تراکنش مرجع موجود نیست',
            '55' => 'تراکنش نامعتبر است',
            '61' => 'خطا در واریز',
            default => "خطای نامشخص با کد: {$resCode}",
        };
    }
}
