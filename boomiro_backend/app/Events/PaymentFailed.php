<?php

namespace App\Events;

use App\Models\ReservationOnlinePayment;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PaymentFailed
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public ReservationOnlinePayment $payment,
        public ?string $reason = null
    ) {}
}