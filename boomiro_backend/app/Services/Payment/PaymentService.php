<?php

namespace App\Services\Payment;

use App\Contracts\PaymentGatewayInterface;
use App\Models\AccommodationReservation;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use App\Models\ReservationOnlinePayment;
use App\Models\TourReservation;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class PaymentService
{
    public function __construct()
    {
    }

    /**
     * Initialize payment for reservation or wallet
     *
     * @param  string  $type Type: accommodation, tour, wallet
     * @param  int  $id Reservation or Transaction ID
     * @param  string  $gateway Gateway name (default: mellat)
     * @return array{success: bool, payment_url?: string, error?: string}
     */
    public function initiatePayment(string $type, int $id, string $gateway): array
    {
        try {
            DB::beginTransaction();

            // Get the payment gateway
            $paymentGateway = PaymentGatewayFactory::create($gateway);

            // Get the reservation or transaction
            $reservation = $this->getReservationOrTransaction($type, $id);

            if (! $reservation) {
                return [
                    'success' => false,
                    'error' => 'رزرو یا تراکنش یافت نشد',
                ];
            }

            // Validate payment eligibility
            $validation = $this->validatePaymentEligibility($reservation, $type);
            if (! $validation['valid']) {
                return [
                    'success' => false,
                    'error' => $validation['error'],
                ];
            }

            // Get amount
            $amount = $this->getAmount($reservation, $type);
            $passengerId = $this->getPassengerId($reservation, $type);

            // Create or get payment record
            $paymentRecord = ReservationOnlinePayment::firstOrCreate(
                [
                    'reservationable_id' => $id,
                    'reservationable_type' => get_class($reservation),
                ],
                [
                    'gateway' => $gateway,
                    'amount' => $amount,
                    'state' => 1,
                    'complete' => false,
                    'verify' => false,
                    'settled' => false,
                ]
            );

            // Update payment record if exists
            if (! $paymentRecord->wasRecentlyCreated) {
                $paymentRecord->update([
                    'gateway' => $gateway,
                    'amount' => $amount,
                    'state' => 1,
                ]);
            }

            // Generate unique order ID (must be unique and not exceed Long limit)
            $orderId = $this->generateUniqueOrderId($paymentRecord->id);

            // Prepare callback URL (must be absolute and use Domain not IP)
            $callbackUrl = route('payment_callback');

            $gatewayConfig = config("payment.{$gateway}", []);
            $fallbackCallback = config('payment.callback_url');
            $configuredCallback = $gatewayConfig['callback_url'] ?? $fallbackCallback;

            if (! empty($configuredCallback)) {
                $callbackUrl = $configuredCallback;
            }

            // Ensure callback URL is absolute
            if (! str_starts_with($callbackUrl, 'http')) {
                $callbackUrl = url($callbackUrl);
            }

            // Important: Gateways require Domain, not IP address
            // Replace IP with domain if callback URL contains IP
            $parsedUrl = parse_url($callbackUrl);
            if (isset($parsedUrl['host']) && filter_var($parsedUrl['host'], FILTER_VALIDATE_IP)) {
                // If host is IP, try to get domain from config
                $domain = config('app.url');
                if ($domain && ! filter_var(parse_url($domain, PHP_URL_HOST), FILTER_VALIDATE_IP)) {
                    $callbackUrl = str_replace($parsedUrl['scheme'] . '://' . $parsedUrl['host'], $domain, $callbackUrl);
                }
            }

            // Ensure callback URL doesn't contain query parameters that might cause issues
            $callbackUrl = strtok($callbackUrl, '?');

            // Prepare additional data
            $additionalData = "wallet_{$reservation->id}";

            // Initiate payment
            $result = $paymentGateway->initiatePayment(
                orderId: $orderId,
                amount: $amount, // Amount is already in Rials (based on system design)
                callbackUrl: $callbackUrl,
                additionalData: $additionalData,
                payerId: $passengerId
            );

            if (! $result['success']) {
                DB::rollBack();
                
                Log::error('Payment Initiation Failed', [
                    'type' => $type,
                    'id' => $id,
                    'gateway' => $gateway,
                    'order_id' => $orderId,
                    'amount' => $amount,
                    'error' => $result['error'] ?? 'Unknown error',
                    'res_code' => $result['res_code'] ?? null,
                ]);

                return [
                    'success' => false,
                    'error' => $result['error'] ?? 'خطا در اتصال به درگاه پرداخت',
                    'res_code' => $result['res_code'] ?? null,
                ];
            }

            // Update payment record with ref_id
            $paymentRecord->update([
                'ref_id' => $result['ref_id'],
                'authority' => $result['ref_id'], // For compatibility
                'sale_order_id' => $orderId,
                'state' => 2, // ورود به درگاه پرداخت
                'additional_data' => $additionalData,
                'payer_id' => (string) $passengerId,
            ]);

            DB::commit();

            return [
                'success' => true,
                'payment_url' => $result['payment_url'],
                'ref_id' => $result['ref_id'],
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Payment Initiation Error', [
                'type' => $type,
                'id' => $id,
                'gateway' => $gateway,
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return [
                'success' => false,
                'error' => 'خطای غیرمنتظره در پردازش درخواست',
            ];
        }
    }

    /**
     * Handle payment callback
     *
     * @param  array  $callbackData Callback data from gateway
     * @return array{success: bool, payment?: ReservationOnlinePayment, error?: string}
     */
    public function handleCallback(array $callbackData): array
    {
        try {
            // Extract data based on gateway (Mellat uses RefId, ResCode, saleOrderId, saleReferenceId)
            $refId = $callbackData['RefId']
                ?? $callbackData['refId']
                ?? $callbackData['ref_id']
                ?? $callbackData['RefNum']
                ?? $callbackData['Token']
                ?? $callbackData['token']
                ?? null;

            $resCode = $callbackData['ResCode']
                ?? $callbackData['resCode']
                ?? $callbackData['res_code']
                ?? $callbackData['Status']
                ?? null;

            $saleOrderId = $callbackData['SaleOrderId']
                ?? $callbackData['saleOrderId']
                ?? $callbackData['sale_order_id']
                ?? $callbackData['OrderId']
                ?? $callbackData['ResNum']
                ?? null;

            // IMPORTANT: Prioritize Token (case-insensitive) as the primary saleReference for Sadad
            $saleReferenceId = $callbackData['Token']
                ?? $callbackData['token']
                ?? $callbackData['SaleReferenceId']
                ?? $callbackData['saleReferenceId']
                ?? $callbackData['sale_reference_id']
                ?? $callbackData['SystemTraceNo']
                ?? $callbackData['RetrivalRefNo']
                ?? $callbackData['TraceNo']
                ?? $callbackData['RefNum']
                ?? null;

            $gatewayState = $callbackData['State'] ?? null;
            $gatewayStatus = $callbackData['Status'] ?? null;
            $gatewayRrn = $callbackData['RRN'] ?? $callbackData['Rrn'] ?? null;

            // For SEP, we might not have refId but we have ResNum (sale_order_id)
            // So we need to check both
            $gatewayNameFromCallback = strtolower((string) ($callbackData['gateway'] ?? ''));

            // Find payment record - try multiple methods
            $payment = null;
            $searchMethod = '';

            if ($refId) {
                $payment = ReservationOnlinePayment::where('ref_id', $refId)
                    ->orWhere('authority', $refId)
                    ->first();
                if ($payment) {
                    $searchMethod = 'ref_id/authority';
                }
            }

            // Fallback: For SEP and other gateways, try with sale_order_id
            if (! $payment && $saleOrderId) {
                $payment = ReservationOnlinePayment::where('sale_order_id', $saleOrderId)
                    ->first();
                if ($payment) {
                    $searchMethod = 'sale_order_id';
                }
            }

            // Additional fallback: For SEP, try with ResNum as ref_id if it's different from RefNum
            if (! $payment && $gatewayNameFromCallback === 'sep' && isset($callbackData['ResNum'])) {
                $payment = ReservationOnlinePayment::where('sale_order_id', $callbackData['ResNum'])
                    ->orWhere('ref_id', $callbackData['ResNum'])
                    ->first();
                if ($payment) {
                    $searchMethod = 'ResNum (SEP fallback)';
                }
            }

            if (! $payment) {
                Log::error('Payment callback: Payment record not found', [
                    'ref_id' => $refId,
                    'sale_order_id' => $saleOrderId,
                    'gateway' => $gatewayNameFromCallback,
                    'ResNum' => $callbackData['ResNum'] ?? null,
                    'callback_data' => $callbackData,
                ]);

                return [
                    'success' => false,
                    'error' => 'تراکنش پرداخت یافت نشد',
                ];
            }

            Log::info('Payment found in handleCallback', [
                'payment_id' => $payment->id,
                'search_method' => $searchMethod,
                'ref_id' => $refId,
                'sale_order_id' => $saleOrderId,
                'gateway' => $gatewayNameFromCallback,
            ]);

            // Check if already verified to prevent duplicate processing
            if ($payment->verify && $payment->state === '100') {
                Log::info('Payment callback: Already verified, skipping duplicate processing', [
                    'payment_id' => $payment->id,
                    'ref_id' => $refId,
                ]);

                return [
                    'success' => true,
                    'payment' => $payment->refresh(),
                ];
            }

            // Update payment record with callback data
            $gatewayName = strtolower((string) ($payment->gateway ?? ''));

            if ($gatewayName === 'sadad') {
                // priority: token (from callback) - this is the REAL token for Sadad
                $token = $callbackData['Token'] ?? $callbackData['token'] ?? null;

                if (! empty($saleOrderId)) {
                    $payment->sale_order_id = $saleOrderId;
                }

                if (! empty($token)) {
                    // ذخیره توکن واقعی در ref_id (این همان توکن اصلی است)
                    $payment->ref_id = $token;
                    $payment->authority = $token;
                    // sale_reference_id می‌تواند کوتاه باشد (مثل 1172) - این OK است
                    // اما برای verify باید از ref_id استفاده کنیم
                    if (empty($payment->sale_reference_id)) {
                        // اگر sale_reference_id خالی است، می‌توانیم SystemTraceNo یا مقدار کوتاه را ذخیره کنیم
                        $payment->sale_reference_id = $callbackData['SystemTraceNo'] ?? $saleReferenceId ?? null;
                    }
                } elseif (! empty($saleReferenceId)) {
                    // فقط در صورت نبود token، fallback کن
                    $payment->sale_reference_id = $saleReferenceId;
                }

                Log::info('Payment updated after Sadad callback', [
                    'payment_id' => $payment->id,
                    'ref_id' => $payment->ref_id,
                    'ref_id_length' => $payment->ref_id ? strlen($payment->ref_id) : 0,
                    'sale_reference_id' => $payment->sale_reference_id,
                    'token_from_callback' => $token,
                ]);
            } elseif ($gatewayName === 'sep') {
                if (! empty($saleOrderId)) {
                    $payment->sale_order_id = (int) $saleOrderId;
                }

                // For SEP, RefNum is stored in ref_id (this is what we use for verification)
                if (! empty($refId)) {
                    $payment->ref_id = $refId;
                }

                // RRN (Retrieval Reference Number) can be stored in sale_reference_id
                // But for verification, we use ref_id (RefNum)
                if (! empty($gatewayRrn)) {
                    $payment->sale_reference_id = $gatewayRrn;
                } elseif (! empty($callbackData['Rrn'])) {
                    // Also check for 'Rrn' (with lowercase 'r')
                    $payment->sale_reference_id = $callbackData['Rrn'];
                } elseif (! empty($saleReferenceId) && strlen((string) $saleReferenceId) > 5) {
                    // Only use saleReferenceId if it's a meaningful value (not a short number like 8)
                    $payment->sale_reference_id = $saleReferenceId;
                }

                Log::info('Payment updated after SEP callback', [
                    'payment_id' => $payment->id,
                    'ref_id' => $payment->ref_id,
                    'ref_id_length' => $payment->ref_id ? strlen($payment->ref_id) : 0,
                    'sale_reference_id' => $payment->sale_reference_id,
                    'gateway_rrn' => $gatewayRrn,
                    'callback_rrn' => $callbackData['Rrn'] ?? null,
                ]);
            } elseif ($gatewayName === 'mellat') {
                // Mellat does NOT send saleReferenceId in initial callback
                // But it may send it in the callback after payment
                if (! empty($saleOrderId)) {
                    $payment->sale_order_id = (int) $saleOrderId;
                }
                // If SaleReferenceId is provided in callback, save it
                // Otherwise, it will be received from verify response
                if (! empty($saleReferenceId)) {
                    $payment->sale_reference_id = $saleReferenceId;
                }
            } else {
                $payment->sale_order_id = $saleOrderId ?? $payment->sale_order_id;
                $payment->sale_reference_id = $saleReferenceId ?? $payment->sale_reference_id;
            }

            if (! $payment->complete) {
                $payment->complete = true;
                $payment->compeleted_at = now();
            }

            // Ensure gateway stored
            if (! $payment->gateway) {
                $payment->gateway = $callbackData['gateway'] ?? $payment->gateway ?? 'mellat';
            }

            $payment->save();

            $payment->refresh();

            $isSuccessful = $this->isSuccessfulGatewayResponse(
                gateway: $gatewayName,
                resCode: $resCode,
                status: $gatewayStatus,
                state: $gatewayState
            );

            if (! $isSuccessful) {
                // Only update state if not already set to failed
                if ($payment->state !== '-100') {
                    $payment->update([
                        'state' => '-100', // پرداخت ناموفق
                    ]);
                }
                
                \App\Events\PaymentFailed::dispatch($payment);
                
                Log::warning('Payment callback: Payment failed', [
                    'payment_id' => $payment->id,
                    'ref_id' => $refId,
                    'res_code' => $resCode,
                    'status' => $gatewayStatus,
                    'state' => $gatewayState,
                ]);

                return [
                    'success' => false,
                    'payment' => $payment,
                    'error' => 'پرداخت ناموفق بود',
                ];
            }

            // Verify payment
            return $this->verifyPayment($payment);
        } catch (\Exception $e) {
            Log::error('Payment Callback Error', [
                'callback_data' => $callbackData,
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطا در پردازش بازگشت از درگاه',
            ];
        }
    }

    /**
     * Verify payment transaction
     *
     * @param  ReservationOnlinePayment  $payment
     * @return array{success: bool, payment?: ReservationOnlinePayment, error?: string}
     */
    public function verifyPayment(ReservationOnlinePayment $payment): array
    {
        try {
            $gatewayName = strtolower($payment->gateway ?? 'mellat');
            
            // For Mellat, sale_reference_id might not be available in initial callback
            // It will be received during verify process
            if ($gatewayName === 'mellat') {
                if (! $payment->sale_order_id) {
                    Log::error('Payment verification missing sale_order_id', [
                        'payment_id' => $payment->id,
                        'sale_order_id' => $payment->sale_order_id,
                        'callback_data' => $payment->toArray(),
                    ]);

                    return [
                        'success' => false,
                        'error' => 'اطلاعات تراکنش ناقص است',
                    ];
                }
            } else {
                // For other gateways, both are required
                if (! $payment->sale_order_id || ! $payment->sale_reference_id) {
                    Log::error('Payment verification missing data', [
                        'payment_id' => $payment->id,
                        'sale_order_id' => $payment->sale_order_id,
                        'sale_reference_id' => $payment->sale_reference_id,
                        'callback_data' => $payment->toArray(),
                    ]);

                    return [
                        'success' => false,
                        'error' => 'اطلاعات تراکنش ناقص است',
                    ];
                }
            }

            if ($payment->verify) {
                // Already verified
                return [
                    'success' => true,
                    'payment' => $payment,
                ];
            }

            DB::beginTransaction();

            // Get payment gateway
            $paymentGateway = PaymentGatewayFactory::create($payment->gateway ?? 'mellat');

            // Generate order ID for verification (should match initiation)
            $orderId = (int) ($payment->sale_order_id ?? $this->generateUniqueOrderId($payment->id));

            // Verify payment
            if ($gatewayName === 'mellat') {
                // For Mellat, use sale_reference_id if available from callback
                // Otherwise, use null (it will be received from verify response)
                $saleReferenceIdForVerify = $payment->sale_reference_id ?? null;
                
                $verifyResult = $paymentGateway->verifyPayment(
                    orderId: $payment->sale_order_id,
                    saleOrderId: $payment->sale_order_id,
                    saleReferenceId: $saleReferenceIdForVerify
                );
            } elseif ($gatewayName === 'sadad') {
                // For Sadad, the real token is stored in ref_id, not sale_reference_id
                // SadadGateway will fetch it from database itself
                Log::info('Sadad payment verification starting', [
                    'payment_id' => $payment->id,
                    'sale_order_id' => $payment->sale_order_id,
                    'ref_id' => $payment->ref_id,
                    'ref_id_length' => $payment->ref_id ? strlen($payment->ref_id) : 0,
                    'sale_reference_id' => $payment->sale_reference_id,
                ]);

                if (empty($payment->ref_id)) {
                    Log::error('Sadad payment verification missing ref_id (token)', [
                        'payment_id' => $payment->id,
                        'sale_order_id' => $payment->sale_order_id,
                        'ref_id' => $payment->ref_id,
                        'sale_reference_id' => $payment->sale_reference_id,
                    ]);

                    DB::rollBack();

                    return [
                        'success' => false,
                        'error' => 'توکن پرداخت سداد یافت نشد',
                    ];
                }

                // SadadGateway will fetch the token from ref_id itself
                // We just need to pass sale_order_id
                $verifyResult = $paymentGateway->verifyPayment(
                    orderId: $payment->sale_order_id,
                    saleOrderId: $payment->sale_order_id,
                    saleReferenceId: '' // Not used for Sadad, gateway fetches from DB
                );

                Log::info('Sadad payment verification result', [
                    'payment_id' => $payment->id,
                    'success' => $verifyResult['success'] ?? false,
                    'error' => $verifyResult['error'] ?? null,
                    'ref_id_used' => $payment->ref_id,
                ]);

                if (! $verifyResult['success']) {
                    $payment->update(['state' => '-100']);

                    DB::rollBack();

                    return [
                        'success' => false,
                        'payment' => $payment,
                        'error' => $verifyResult['error'] ?? 'تأیید پرداخت سداد ناموفق بود',
                    ];
                }

                // mark verified - keep ref_id as the token
                $updateData = [
                    'verify' => true,
                    'verified_at' => now(),
                    'state' => '100',
                ];

                Log::info('Sadad payment verified successfully', [
                    'payment_id' => $payment->id,
                    'ref_id' => $payment->ref_id,
                ]);
            } elseif ($gatewayName === 'sep') {
                // For SEP, RefNum (stored in ref_id) is used for verification, not sale_reference_id
                $refNum = $payment->ref_id;

                if (empty($refNum)) {
                    Log::error('SEP payment verification missing ref_id (RefNum)', [
                        'payment_id' => $payment->id,
                        'sale_order_id' => $payment->sale_order_id,
                        'ref_id' => $payment->ref_id,
                        'sale_reference_id' => $payment->sale_reference_id,
                    ]);

                    DB::rollBack();

                    return [
                        'success' => false,
                        'error' => 'شماره مرجع برای تأیید درگاه سامان یافت نشد',
                    ];
                }

                Log::info('SEP payment verification starting', [
                    'payment_id' => $payment->id,
                    'sale_order_id' => $payment->sale_order_id,
                    'ref_id' => $payment->ref_id,
                    'ref_id_length' => strlen($refNum),
                ]);

                $verifyResult = $paymentGateway->verifyPayment(
                    orderId: $payment->sale_order_id,
                    saleOrderId: $payment->sale_order_id,
                    saleReferenceId: $refNum // Use ref_id (RefNum) for SEP verification
                );

                Log::info('SEP payment verification result', [
                    'payment_id' => $payment->id,
                    'success' => $verifyResult['success'] ?? false,
                    'error' => $verifyResult['error'] ?? null,
                    'ref_num_used' => $refNum,
                ]);

                if (! $verifyResult['success']) {
                    $payment->update(['state' => '-100']);

                    DB::rollBack();

                    return [
                        'success' => false,
                        'payment' => $payment,
                        'error' => $verifyResult['error'] ?? 'تأیید پرداخت سامان ناموفق بود',
                    ];
                }

                // mark verified - keep ref_id as RefNum
                $updateData = [
                    'verify' => true,
                    'verified_at' => now(),
                    'state' => '100',
                ];

                Log::info('SEP payment verified successfully', [
                    'payment_id' => $payment->id,
                    'ref_id' => $payment->ref_id,
                ]);
            } else {
                $verifyResult = $paymentGateway->verifyPayment(
                    orderId: $orderId,
                    saleOrderId: $payment->sale_order_id,
                    saleReferenceId: $payment->sale_reference_id
                );
            }

            if (! isset($updateData)) {
                if (! $verifyResult['success']) {
                    $payment->update([
                        'state' => '-100',
                    ]);

                    DB::rollBack();

                    return [
                        'success' => false,
                        'payment' => $payment,
                        'error' => $verifyResult['error'] ?? 'تأیید پرداخت ناموفق بود',
                    ];
                }

                // Update payment as verified
                $updateData = [
                    'verify' => true,
                    'verified_at' => now(),
                    'state' => '100', // پرداخت موفق
                ];

                if ($gatewayName === 'mellat') {
                    // For Mellat, sale_reference_id comes from verify result
                    if (! empty($verifyResult['sale_reference_id'])) {
                        $updateData['sale_reference_id'] = $verifyResult['sale_reference_id'];
                    } elseif (! empty($verifyResult['reference_id'])) {
                        $updateData['sale_reference_id'] = $verifyResult['reference_id'];
                    } elseif (! empty($verifyResult['SaleReferenceId'])) {
                        $updateData['sale_reference_id'] = $verifyResult['SaleReferenceId'];
                    }
                } elseif ($gatewayName === 'sep') {
                    if (! empty($verifyResult['ref_num'])) {
                        $updateData['ref_id'] = $verifyResult['ref_num'];
                    }

                    if (! empty($verifyResult['rrn'])) {
                        $updateData['sale_reference_id'] = $verifyResult['rrn'];
                    }
                }
            }

            $payment->update($updateData);

            if ($gatewayName === 'sep') {
                $existingData = [];
                if (! empty($payment->additional_data)) {
                    $decoded = json_decode($payment->additional_data, true);
                    if (json_last_error() === JSON_ERROR_NONE && is_array($decoded)) {
                        $existingData = $decoded;
                    }
                }

                $existingData['sep'] = array_filter([
                    'rrn' => $verifyResult['rrn'] ?? null,
                    'ref_num' => $verifyResult['ref_num'] ?? null,
                    'masked_pan' => $verifyResult['masked_pan'] ?? null,
                    'hashed_pan' => $verifyResult['hashed_pan'] ?? null,
                    'trace_no' => $verifyResult['trace_no'] ?? null,
                ]);

                $payment->update([
                    'additional_data' => json_encode($existingData, JSON_UNESCAPED_UNICODE),
                ]);
            }

            // Process payment (update reservation or wallet)
            $this->processSuccessfulPayment($payment);

            DB::commit();

            return [
                'success' => true,
                'payment' => $payment,
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Payment Verification Error', [
                'payment_id' => $payment->id,
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطا در تأیید پرداخت',
            ];
        }
    }

    /**
     * Settle payment transaction
     *
     * @param  ReservationOnlinePayment  $payment
     * @return array{success: bool, payment?: ReservationOnlinePayment, error?: string}
     */
    public function settlePayment(ReservationOnlinePayment $payment): array
    {
        try {
            if ($payment->settled) {
                return [
                    'success' => true,
                    'payment' => $payment,
                ];
            }

            if (! $payment->verify) {
                return [
                    'success' => false,
                    'error' => 'پرداخت باید ابتدا تأیید شود',
                ];
            }

            DB::beginTransaction();

            $paymentGateway = PaymentGatewayFactory::create($payment->gateway ?? 'mellat');
            $orderId = (int) ($payment->sale_order_id ?? $this->generateUniqueOrderId($payment->id));

            $settleResult = $paymentGateway->settlePayment(
                orderId: $orderId,
                saleOrderId: $payment->sale_order_id,
                saleReferenceId: $payment->sale_reference_id
            );

            if (! $settleResult['success']) {
                DB::rollBack();

                return [
                    'success' => false,
                    'error' => $settleResult['error'] ?? 'واریز وجه ناموفق بود',
                ];
            }

            $payment->update([
                'settled' => true,
                'settled_at' => now(),
                'settle_response_code' => $settleResult['response_code'],
            ]);

            DB::commit();

            return [
                'success' => true,
                'payment' => $payment,
            ];
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Payment Settlement Error', [
                'payment_id' => $payment->id,
                'error' => $e->getMessage(),
            ]);

            return [
                'success' => false,
                'error' => 'خطا در واریز وجه',
            ];
        }
    }

    /**
     * Get reservation or transaction by type
     */
    private function getReservationOrTransaction(string $type, int $id)
    {
        return match ($type) {
            'accommodation' => AccommodationReservation::find($id),
            'tour' => TourReservation::find($id),
            'wallet' => PassengerWalletTransactions::find($id),
            default => null,
        };
    }

    /**
     * Determine if callback response indicates a successful payment for gateway.
     */
    private function isSuccessfulGatewayResponse(?string $gateway, $resCode, $status, $state): bool
    {
        $gatewayName = strtolower((string) ($gateway ?? ''));
        $resCodeString = isset($resCode) ? (string) $resCode : null;
        $statusString = isset($status) ? (string) $status : null;
        $stateString = isset($state) ? strtoupper((string) $state) : null;

        return match ($gatewayName) {
            'sadad' => $resCodeString === '0',
            'sep' => $stateString === 'OK' || $statusString === '2',
            default => $resCodeString === '0',
        };
    }

    /**
     * Validate payment eligibility
     */
    private function validatePaymentEligibility($reservation, string $type): array
    {
        if ($type === 'wallet') {
            return ['valid' => true];
        }

        // For reservations, check if payment is needed
        if ($reservation->status === 'paid') {
            return [
                'valid' => false,
                'error' => 'این رزرو قبلاً پرداخت شده است',
            ];
        }

        if ($reservation->status !== 'awaiting_payment') {
            return [
                'valid' => false,
                'error' => 'وضعیت رزرو برای پرداخت نامعتبر است',
            ];
        }

        return ['valid' => true];
    }

    /**
     * Get amount based on type
     */
    private function getAmount($reservation, string $type): int
    {
        return match ($type) {
            'accommodation', 'tour' => isset($reservation->final_price) ? ($reservation->final_price * 10) : 0,
            'wallet' => $reservation->amount ?? 0,
            default => 0,
        };
    }

    /**
     * Get passenger ID
     */
    private function getPassengerId($reservation, string $type): int
    {
        return match ($type) {
            'accommodation', 'tour' => $reservation->passenger_id ?? 0,
            'wallet' => $reservation->passenger_id ?? 0,
            default => 0,
        };
    }

    /**
     * Generate unique order ID
     * OrderId must be unique and fit in Long type (max 10 digits)
     * According to Mellat docs: OrderId should be unique and not duplicate
     */
    private function generateUniqueOrderId(int $paymentId): int
    {
        // Use microtime to ensure uniqueness
        // Format: Use paymentId + current timestamp (last 6 digits) + random
        // This ensures uniqueness even if multiple payments happen in same second
        
        $timestamp = now()->timestamp;
        $microseconds = (int) (microtime(true) * 1000000) % 1000000;
        
        // Create orderId: paymentId (up to 6 digits) + microseconds (6 digits)
        // This ensures maximum 12 digits, but we'll limit to 10
        $orderId = (int) ($paymentId * 1000000 + ($microseconds % 1000000));
        
        // If too large, use modulo but ensure uniqueness
        if ($orderId > 9999999999) {
            // Use paymentId + timestamp seconds (last 6 digits) + random
            $orderId = (int) ($paymentId * 1000000 + ($timestamp % 1000000));
        }
        
        // Ensure minimum 6 digits (required by some gateways)
        if ($orderId < 100000) {
            $orderId = (int) ($paymentId * 100000 + ($timestamp % 100000));
        }
        
        // Ensure orderId doesn't exceed Long limit
        if ($orderId > 9999999999) {
            $orderId = $orderId % 10000000000;
        }
        
        // Check for duplicates in last 24 hours (very unlikely but check anyway)
        $recentPayments = ReservationOnlinePayment::where('gateway', 'mellat')
            ->whereRaw('CAST(id AS CHAR) LIKE ?', [$paymentId . '%'])
            ->where('created_at', '>=', now()->subDay())
            ->count();
        
        // If duplicate pattern detected, add a small random number
        if ($recentPayments > 0) {
            $orderId = ($orderId + random_int(1, 99)) % 10000000000;
        }
        
        return $orderId;
    }

    /**
     * Prepare additional data for payment
     */
    private function prepareAdditionalData(string $type, $reservation): string
    {
        $data = [
            'type' => $type,
            'id' => $reservation->id,
            'created_at' => now()->toIso8601String(),
        ];

        return json_encode($data, JSON_UNESCAPED_UNICODE);
    }

    /**
     * Process successful payment
     */
    private function processSuccessfulPayment(ReservationOnlinePayment $payment): void
    {
        $reservation = $payment->reservationable;

        if (! $reservation) {
            Log::error('Payment processing: Reservation not found', [
                'payment_id' => $payment->id,
                'reservationable_type' => $payment->reservationable_type,
                'reservationable_id' => $payment->reservationable_id,
            ]);

            return;
        }

        if ($payment->reservationable_type === PassengerWalletTransactions::class) {
            // Handle wallet top-up - check if already processed
            $transaction = $reservation;

            // Check if transaction state is already 3 (successful payment)
            if ($transaction->state === 3) {
                Log::info('Payment processing: Wallet transaction already processed', [
                    'payment_id' => $payment->id,
                    'transaction_id' => $transaction->id,
                ]);

                return;
            }

            $passenger = Passenger::find($transaction->passenger_id);

            if ($passenger) {
                $beforeWallet = $passenger->wallet_amount;
                $passenger->wallet_amount += $payment->amount;
                $passenger->save();

                $transaction->update([
                    'before_wallet' => $beforeWallet,
                    'after_wallet' => $passenger->wallet_amount,
                    'state' => 3, // پرداخت موفق
                ]);

                Log::info('Payment processing: Wallet updated successfully', [
                    'payment_id' => $payment->id,
                    'transaction_id' => $transaction->id,
                    'amount' => $payment->amount,
                    'before_wallet' => $beforeWallet,
                    'after_wallet' => $passenger->wallet_amount,
                ]);
            } else {
                Log::error('Payment processing: Passenger not found for wallet transaction', [
                    'payment_id' => $payment->id,
                    'transaction_id' => $transaction->id,
                    'passenger_id' => $transaction->passenger_id,
                ]);
            }
        } elseif ($reservation instanceof AccommodationReservation || $reservation instanceof TourReservation) {
            // Handle reservation payment - check if already paid
            if ($reservation->status === 'paid') {
                Log::info('Payment processing: Reservation already paid', [
                    'payment_id' => $payment->id,
                    'reservation_id' => $reservation->id,
                    'reservation_type' => get_class($reservation),
                ]);

                return;
            }
            
            // Handle reservation payment
            $reservation->update([
                'status' => 'paid',
                'payment_type' => 1, // پرداخت آنلاین
                'payment_date_time' => now(),
            ]);

            try {
                app(\App\Services\HeadCommissionService::class)->recordForReservation($reservation);
            } catch (\Throwable $e) {
                Log::error('HeadCommission record failed', ['error' => $e->getMessage(), 'reservation_id' => $reservation->id]);
            }
            
            \App\Events\PaymentSucceeded::dispatch($payment);
            \App\Events\ReservationFinalized::dispatch($reservation);
            
            Log::info('Payment processing: Reservation status updated to paid', [
                'payment_id' => $payment->id,
                'reservation_id' => $reservation->id,
                'reservation_type' => get_class($reservation),
            ]);
        }
    }
}
