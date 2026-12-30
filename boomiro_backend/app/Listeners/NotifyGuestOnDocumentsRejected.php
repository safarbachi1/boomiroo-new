<?php



namespace App\Listeners;



use App\Events\DocumentsRejected;

use App\Services\NotificationService;



class NotifyGuestOnDocumentsRejected

{

    public function __construct(

        private NotificationService $notificationService

    ) {}



    public function handle(DocumentsRejected $event): void

    {

        $reservation = $event->reservation;

        $passenger = $reservation->passenger;



        if (! $passenger) {

            return;

        }



        $message = 'مدارک شما رد شد. لطفاً نسخه کامل و خوانا آپلود نمایید.';



        if ($event->reason) {

            $message .= " توضیح: {$event->reason}";

        }



        $this->notificationService->notifyGuest(

            passenger: $passenger,

            message: $message,

            smsTokens: []

        );

    }

}

