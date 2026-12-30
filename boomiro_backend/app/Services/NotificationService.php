<?php

namespace App\Services;

use App\Models\Passenger;
use App\Models\User;
use App\Models\AccommodationReservation;
use App\Models\TourReservation;
use App\Models\Accommodation;
use App\Models\Tour;
use App\Models\ReservationOnlinePayment;
use Filament\Notifications\Notification;

class NotificationService
{
    public function __construct(
        private AlertService $alertService,
        private KavenegarSmsService $kavenegarSmsService,
        private BoombanSmsService $boombanSmsService
    ) {}

    /**
     * Send notification to Guest (Traveler) - SMS only via Kavenegar
     */
    public function notifyGuest(Passenger $passenger, string $message, array $smsTokens = []): void
    {
        // Reservation owner must receive payment SMS.
        // Do not restrict by passenger type because reservation can be created
        // before final role classification.

        if (empty($passenger->mobile)) {
            \Log::warning('Guest payment SMS skipped: mobile empty', [
                'passenger_id'=>$passenger->id ?? null,
            ]);
            return;
        }

        $this->kavenegarSmsService->sendSms($passenger->mobile, $message);
    }

    /**
     * Send notification to Boombaan/TourLeader - Alert + SMS via Booman
     */
    public function notifyBoombaanTourLeader(
        Passenger $passenger, 
        string $title, 
        string $message, 
        mixed $alertable = null,
        array $smsTokens = []
    ): void {
        if (!$passenger->isBoombaan() && !$passenger->isTourLeader()) {
            return;
        }

        // Create internal alert
        $this->alertService->create(
            passenger: $passenger,
            category: \App\Enums\AlertCategory::SYSTEM_ANNOUNCEMENT,
            title: $title,
            message: $message,
            alertable: $alertable
        );

        // Send SMS via Booman service
        $this->kavenegarSmsService->sendSms($passenger->mobile, $message);
    }

    /**
     * Send notification to Admin/Super Admin - Filament Notifications only
     */
    public function notifyAdmin(string $title, string $message, string $type = 'info'): void
    {
        $admins = User::role('super_admin')->get();

        foreach ($admins as $admin) {
            Notification::make()
                ->title($title)
                ->body($message)
                ->status($type)
                ->sendToDatabase($admin);
        }

        // Send the same admin notification via Kavenegar SMS.
        if ((bool) config('services.admin_sms.enabled', true)) {
            $adminPhone = trim((string) config('services.admin_sms.phone'));

            if ($adminPhone !== '') {
                $this->kavenegarSmsService->sendSms(
                    $adminPhone,
                    trim($title . "\n" . $message)
                );
            }
        }
    }

    /**
     * Send notification to Province Agent - Filament Notifications only (with province filtering)
     */
    public function notifyProvinceAgent(
        string $title,
        string $message,
        int $provinceId,
        string $type = 'info'
    ): void {

        try {

            $provinceAgents = User::whereHas('organizationalInformation', function ($query) use ($provinceId) {
                $query->whereHas('provinces', function ($provinceQuery) use ($provinceId) {
                    $provinceQuery->where('ar_provinces.id', $provinceId);
                });
            })->get();


            foreach ($provinceAgents as $agent) {
                Notification::make()
                    ->title($title)
                    ->body($message)
                    ->status($type)
                    ->sendToDatabase($agent);
            }

        } catch (\Throwable $e) {

            \Illuminate\Support\Facades\Log::warning(
                'Province notification failed but reservation continues',
                [
                    'province_id' => $provinceId,
                    'error' => $e->getMessage(),
                ]
            );

            return;
        }
    }

    /**
     * Get province ID from reservation
     */
    public function getProvinceFromReservation(AccommodationReservation|TourReservation $reservation): ?int
    {
        if ($reservation instanceof AccommodationReservation) {
            return $reservation->accommodation?->province_id;
        }

        if ($reservation instanceof TourReservation) {
            return $reservation->tour?->origin_city?->province_id;
        }

        return null;
    }

    /**
     * Get province ID from listing
     */
    public function getProvinceFromListing(Accommodation|Tour $listing): ?int
    {
        if ($listing instanceof Accommodation) {
            return $listing->province_id;
        }

        if ($listing instanceof Tour) {
            return $listing->origin_city?->province_id;
        }

        return null;
    }

    /**
     * Get province ID from passenger
     */
    public function getProvinceFromPassenger(Passenger $passenger): ?int
    {
        return $passenger->province_id;
    }
}