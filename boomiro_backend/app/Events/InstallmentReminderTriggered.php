<?php

namespace App\Events;

use App\Models\InstallmentPayment;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class InstallmentReminderTriggered
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public InstallmentPayment $installmentPayment,
        public string $reminderType
    ) {}
}
