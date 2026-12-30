<?php

namespace App\Events;

use App\Models\Passenger;
use Illuminate\Broadcasting\InteractsWithSockets;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class SupportTicketCreated
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(
        public mixed $ticket, // Support ticket model (ContactMessage or similar)
        public ?Passenger $passenger = null
    ) {}
}