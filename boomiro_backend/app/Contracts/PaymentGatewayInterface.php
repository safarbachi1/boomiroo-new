<?php

namespace App\Contracts;

interface PaymentGatewayInterface
{
    /**
     * Initialize payment request
     *
     * @param  int  $orderId Order ID (unique)
     * @param  int  $amount Amount in Rials
     * @param  string  $callbackUrl Callback URL
     * @param  string|null  $additionalData Additional data (max 1000 chars)
     * @param  int|null  $payerId Payer ID (optional)
     * @return array{success: bool, ref_id?: string, payment_url?: string, error?: string}
     */
    public function initiatePayment(
        int $orderId,
        int $amount,
        string $callbackUrl,
        ?string $additionalData = null,
        ?int $payerId = null
    ): array;

    /**
     * Verify payment transaction
     *
     * @param  int|string  $orderId Order ID
     * @param  int|string  $saleOrderId Sale Order ID or token
     * @param  int|string|null  $saleReferenceId Sale Reference ID or tracking code (null for Mellat initial verify)
     * @return array{success: bool, response_code?: string, error?: string}
     */
    public function verifyPayment(int|string $orderId, int|string $saleOrderId, int|string|null $saleReferenceId): array;

    /**
     * Settle payment transaction
     *
     * @param  int|string  $orderId Order ID
     * @param  int|string  $saleOrderId Sale Order ID or token
     * @param  int|string  $saleReferenceId Sale Reference ID or tracking code
     * @return array{success: bool, response_code?: string, error?: string}
     */
    public function settlePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array;

    /**
     * Inquiry payment transaction status
     *
     * @param  int|string  $orderId Order ID
     * @param  int|string  $saleOrderId Sale Order ID or token
     * @param  int|string  $saleReferenceId Sale Reference ID or tracking code
     * @return array{success: bool, response_code?: string, error?: string}
     */
    public function inquirePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array;

    /**
     * Reverse payment transaction
     *
     * @param  int|string  $orderId Order ID
     * @param  int|string  $saleOrderId Sale Order ID or token
     * @param  int|string  $saleReferenceId Sale Reference ID or tracking code
     * @return array{success: bool, response_code?: string, error?: string}
     */
    public function reversePayment(int|string $orderId, int|string $saleOrderId, int|string $saleReferenceId): array;

    /**
     * Get gateway name
     */
    public function getName(): string;
}
