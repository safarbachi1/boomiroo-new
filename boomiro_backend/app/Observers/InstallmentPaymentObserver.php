<?php

namespace App\Observers;

use App\Events\InstallmentPaymentCompleted;
use App\Models\InstallmentPayment;
use Illuminate\Support\Facades\Log;

class InstallmentPaymentObserver
{
    public function created(InstallmentPayment $payment): void
    {
        if (! (bool) $payment->is_paid) {
            return;
        }

        $this->dispatchCompleted($payment, 'created_paid');
    }

    public function updated(InstallmentPayment $payment): void
    {
        if (! $payment->wasChanged('is_paid')) {
            return;
        }

        if (! (bool) $payment->is_paid) {
            return;
        }

        $this->dispatchCompleted($payment, 'marked_paid');
    }

    private function dispatchCompleted(
        InstallmentPayment $payment,
        string $source
    ): void {
        try {
            InstallmentPaymentCompleted::dispatch(
                $payment->fresh()
            );
        } catch (\Throwable $exception) {
            Log::error(
                'InstallmentPaymentCompleted notification dispatch failed',
                [
                    'installment_payment_id' => $payment->id,
                    'source' => $source,
                    'error' => $exception->getMessage(),
                ]
            );
        }
    }
}
