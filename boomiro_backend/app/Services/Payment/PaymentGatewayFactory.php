<?php

namespace App\Services\Payment;

use App\Contracts\PaymentGatewayInterface;
use Illuminate\Support\Facades\Log;

class PaymentGatewayFactory
{
    /**
     * Create payment gateway instance
     *
     * @param  string  $gatewayName Gateway name (mellat, parsian, sadad)
     * @return PaymentGatewayInterface
     *
     * @throws \InvalidArgumentException
     */
    public static function create(string $gatewayName): PaymentGatewayInterface
    {
        $gatewayName = strtolower($gatewayName);

        return match ($gatewayName) {
            'mellat' => self::createMellatGateway(),
            'sadad' => self::createSadadGateway(),
            'sep' => self::createSepGateway(),
            default => throw new \InvalidArgumentException("Gateway '{$gatewayName}' is not supported"),
        };
    }

    /**
     * Create Bank Mellat gateway instance
     */
    private static function createMellatGateway(): BankMellatGateway
    {
        $terminalId = config('payment.mellat.terminal_id');
        $username = config('payment.mellat.username');
        $password = config('payment.mellat.password');

        if (empty($terminalId) || empty($username) || empty($password)) {
            Log::error('Bank Mellat credentials are missing', [
                'terminal_id' => $terminalId ? 'set' : 'missing',
                'username' => $username ? 'set' : 'missing',
                'password' => $password ? 'set' : 'missing',
            ]);

            throw new \InvalidArgumentException('Bank Mellat credentials are not configured');
        }

        // Validate terminalId is numeric
        if (! is_numeric($terminalId)) {
            throw new \InvalidArgumentException('Bank Mellat terminal ID must be numeric');
        }

        return new BankMellatGateway(
            terminalId: (string) $terminalId,
            username: (string) $username,
            password: (string) $password
        );
    }

    /**
     * Create Sadad gateway instance
     */
    private static function createSadadGateway(): SadadGateway
    {
        $config = config('payment.sadad', []);

        $terminalId = $config['terminal_id'] ?? null;
        $merchantId = $config['merchant_id'] ?? null;
        $merchantKey = $config['merchant_key'] ?? null;

        if (empty($terminalId) || empty($merchantId) || empty($merchantKey)) {
            Log::error('Sadad credentials are missing', [
                'terminal_id' => $terminalId ? 'set' : 'missing',
                'merchant_id' => $merchantId ? 'set' : 'missing',
                'merchant_key' => $merchantKey ? 'set' : 'missing',
            ]);

            throw new \InvalidArgumentException('Sadad credentials are not configured');
        }

        $apiBaseUrl = $config['api_url'] ?? 'https://sadad.shaparak.ir/vpg/api/v0';
        $purchaseBaseUrl = $config['payment_url'] ?? 'https://sadad.shaparak.ir/VPG/Purchase';
        $timeout = (int) ($config['timeout'] ?? 30);
        $verifySsl = (bool) ($config['verify_ssl'] ?? true);

        return new SadadGateway(
            terminalId: (string) $terminalId,
            merchantId: (string) $merchantId,
            merchantKey: (string) $merchantKey,
            apiBaseUrl: $apiBaseUrl,
            purchaseBaseUrl: $purchaseBaseUrl,
            timeout: $timeout,
            verifySsl: $verifySsl
        );
    }

    /**
     * Create Sep (Saman) gateway instance
     */
    private static function createSepGateway(): SepGateway
    {
        $config = config('payment.sep', []);

        $terminalId = $config['terminal_id'] ?? null;
        $merchantId = $config['merchant_id'] ?? null;
        $tokenApiUrl = $config['token_api_url'] ?? null;
        $paymentUrl = $config['payment_url'] ?? null;
        $verifyUrl = $config['verify_url'] ?? null;

        if (empty($terminalId) || empty($tokenApiUrl) || empty($paymentUrl) || empty($verifyUrl)) {
            Log::error('SEP gateway configuration is incomplete', [
                'terminal_id' => $terminalId ? 'set' : 'missing',
                'token_api_url' => $tokenApiUrl ? 'set' : 'missing',
                'payment_url' => $paymentUrl ? 'set' : 'missing',
                'verify_url' => $verifyUrl ? 'set' : 'missing',
            ]);

            throw new \InvalidArgumentException('SEP gateway credentials are not configured');
        }

        $reverseUrl = $config['reverse_url'] ?? null;
        $timeout = (int) ($config['timeout'] ?? 30);
        $verifySsl = (bool) ($config['verify_ssl'] ?? true);

        return new SepGateway(
            terminalId: (string) $terminalId,
            merchantId: $merchantId ? (string) $merchantId : null,
            tokenApiUrl: $tokenApiUrl,
            paymentUrl: $paymentUrl,
            verifyUrl: $verifyUrl,
            reverseUrl: $reverseUrl,
            timeout: $timeout,
            verifySsl: $verifySsl
        );
    }

    /**
     * Get available gateways
     *
     * @return array<string>
     */
    public static function getAvailableGateways(): array
    {
        $gateways = ['mellat'];

        $sadadConfig = config('payment.sadad', []);
        $sadadEnabled = (bool) ($sadadConfig['enabled'] ?? false);

        if ($sadadEnabled) {
            $gateways[] = 'sadad';
        }

        $sepConfig = config('payment.sep', []);
        $sepEnabled = (bool) ($sepConfig['enabled'] ?? false);

        if ($sepEnabled) {
            $gateways[] = 'sep';
        }

        return $gateways;
    }

    /**
     * Check if gateway is available
     */
    public static function isGatewayAvailable(string $gatewayName): bool
    {
        return in_array(strtolower($gatewayName), self::getAvailableGateways());
    }
}
