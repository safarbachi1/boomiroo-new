<?php

namespace App\Services;

use App\Enums\AlertCategory;
use App\Models\Alert;
use App\Models\Passenger;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

class AlertService
{
    /**
     * Create a new alert.
     */
    public function create(
        Passenger $passenger,
        AlertCategory $category,
        string $title,
        string $message,
        ?Model $alertable = null,
        string $type = Alert::TYPE_INFO,
        string $priority = Alert::PRIORITY_MEDIUM,
        ?array $metadata = null,
        ?\DateTime $expiresAt = null
    ): Alert {
        return Alert::create([
            'passenger_id' => $passenger->id,
            'category' => $category->value,
            'title' => $title,
            'message' => $message,
            'alertable_type' => $alertable ? get_class($alertable) : null,
            'alertable_id' => $alertable?->id,
            'type' => $type,
            'priority' => $priority,
            'metadata' => $metadata,
            'expires_at' => $expiresAt,
        ]);
    }

    /**
     * Create reservation status alert.
     */
    public function createReservationStatusAlert(
        Passenger $passenger,
        Model $reservation,
        string $status,
        ?string $customMessage = null
    ): Alert {
        $message = $customMessage ?? "وضعیت رزرو شما به '{$status}' تغییر یافت.";
        
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::RESERVATION_STATUS,
            title: 'تغییر وضعیت رزرو',
            message: $message,
            alertable: $reservation,
            type: $this->getStatusType($status),
            priority: $this->getStatusPriority($status)
        );
    }

    /**
     * Create conversation response alert.
     */
    public function createConversationResponseAlert(
        Passenger $passenger,
        Model $chat,
        string $senderName = 'پشتیبانی'
    ): Alert {
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::CONVERSATION_RESPONSE,
            title: 'پاسخ جدید در گفتگو',
            message: "شما پاسخ جدیدی از {$senderName} دریافت کرده‌اید.",
            alertable: $chat,
            type: Alert::TYPE_INFO,
            priority: Alert::PRIORITY_MEDIUM
        );
    }

    /**
     * Create accommodation progress alert.
     */
    public function createAccommodationProgressAlert(
        Passenger $passenger,
        Model $accommodation,
        int $currentStep,
        int $totalSteps,
        ?string $stepName = null
    ): Alert {
        $percentage = round(($currentStep / $totalSteps) * 100);
        $stepText = $stepName ?? "مرحله {$currentStep} از {$totalSteps}";
        
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::ACCOMMODATION_PROGRESS,
            title: 'پیشرفت ثبت اقامتگاه',
            message: "ثبت اقامتگاه شما {$percentage}% تکمیل شده است. شما در {$stepText} هستید.",
            alertable: $accommodation,
            type: Alert::TYPE_INFO,
            priority: Alert::PRIORITY_LOW,
            metadata: [
                'current_step' => $currentStep,
                'total_steps' => $totalSteps,
                'percentage' => $percentage,
                'step_name' => $stepName
            ]
        );
    }

    /**
     * Create accommodation approval alert.
     */
    public function createAccommodationApprovalAlert(
        Passenger $passenger,
        Model $accommodation,
        bool $approved,
        ?string $reason = null
    ): Alert {
        $title = $approved ? 'تایید اقامتگاه' : 'رد اقامتگاه';
        $message = $approved 
            ? 'اقامتگاه شما تایید شد و منتشر گردید.'
            : 'اقامتگاه شما رد شد.' . ($reason ? " دلیل: {$reason}" : '');
        
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::ACCOMMODATION_APPROVAL,
            title: $title,
            message: $message,
            alertable: $accommodation,
            type: $approved ? Alert::TYPE_SUCCESS : Alert::TYPE_ERROR,
            priority: Alert::PRIORITY_HIGH,
            metadata: [
                'approved' => $approved,
                'reason' => $reason
            ]
        );
    }

    /**
     * Create tour status alert.
     */
    public function createTourStatusAlert(
        Passenger $passenger,
        Model $tour,
        string $status,
        ?string $customMessage = null
    ): Alert {
        $message = $customMessage ?? "وضعیت تور شما به '{$status}' تغییر یافت.";
        
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::TOUR_STATUS,
            title: 'تغییر وضعیت تور',
            message: $message,
            alertable: $tour,
            type: $this->getStatusType($status),
            priority: $this->getStatusPriority($status)
        );
    }

    /**
     * Create payment status alert.
     */
    public function createPaymentStatusAlert(
        Passenger $passenger,
        Model $payment,
        string $status,
        ?float $amount = null
    ): Alert {
        $amountText = $amount ? " مبلغ: " . number_format($amount) . " تومان" : '';
        $message = "وضعیت پرداخت شما به '{$status}' تغییر یافت.{$amountText}";
        
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::PAYMENT_STATUS,
            title: 'تغییر وضعیت پرداخت',
            message: $message,
            alertable: $payment,
            type: $this->getPaymentType($status),
            priority: $this->getPaymentPriority($status),
            metadata: [
                'amount' => $amount,
                'status' => $status
            ]
        );
    }

    /**
     * Create system announcement alert.
     */
    public function createSystemAnnouncementAlert(
        Passenger $passenger,
        string $title,
        string $message,
        string $priority = Alert::PRIORITY_MEDIUM
    ): Alert {
        return $this->create(
            passenger: $passenger,
            category: AlertCategory::SYSTEM_ANNOUNCEMENT,
            title: $title,
            message: $message,
            type: Alert::TYPE_INFO,
            priority: $priority
        );
    }

    /**
     * Get user's unread alerts count.
     */
    public function getUnreadCount(Passenger $passenger): int
    {
        return Alert::forPassenger($passenger->id)
            ->unread()
            ->notExpired()
            ->count();
    }

    /**
     * Get user's alerts by category.
     */
    public function getPassengerAlertsByCategory(Passenger $passenger, AlertCategory $category, int $limit = 10): Collection
    {
        return Alert::forPassenger($passenger->id)
            ->category($category)
            ->notExpired()
            ->latest()
            ->limit($limit)
            ->get();
    }

    /**
     * Get passenger's all alerts.
     */
    public function getPassengerAlerts(Passenger $passenger, int $limit = 20): Collection
    {
        return Alert::forPassenger($passenger->id)
            ->notExpired()
            ->latest()
            ->limit($limit)
            ->get();
    }

    /**
     * Mark alert as read.
     */
    public function markAsRead(Alert $alert): bool
    {
        return $alert->markAsRead();
    }

    /**
     * Mark all user alerts as read.
     */
    public function markAllAsRead(Passenger $passenger): int
    {
        return Alert::forPassenger($passenger->id)
            ->unread()
            ->update([
                'is_read' => true,
                'read_at' => now(),
            ]);
    }

    /**
     * Delete expired alerts.
     */
    public function deleteExpiredAlerts(): int
    {
        return Alert::expired()->delete();
    }

    /**
     * Get status type based on status.
     */
    private function getStatusType(string $status): string
    {
        return match($status) {
            'approved', 'paid', 'completed' => Alert::TYPE_SUCCESS,
            'rejected', 'cancelled', 'expired' => Alert::TYPE_ERROR,
            'awaiting_payment', 'awaiting_host' => Alert::TYPE_WARNING,
            default => Alert::TYPE_INFO,
        };
    }

    /**
     * Get status priority based on status.
     */
    private function getStatusPriority(string $status): string
    {
        return match($status) {
            'rejected', 'cancelled', 'expired' => Alert::PRIORITY_HIGH,
            'awaiting_payment', 'awaiting_host' => Alert::PRIORITY_MEDIUM,
            'approved', 'paid', 'completed' => Alert::PRIORITY_LOW,
            default => Alert::PRIORITY_MEDIUM,
        };
    }

    /**
     * Get payment type based on status.
     */
    private function getPaymentType(string $status): string
    {
        return match($status) {
            'paid', 'completed' => Alert::TYPE_SUCCESS,
            'failed', 'cancelled' => Alert::TYPE_ERROR,
            'pending', 'processing' => Alert::TYPE_WARNING,
            default => Alert::TYPE_INFO,
        };
    }

    /**
     * Get payment priority based on status.
     */
    private function getPaymentPriority(string $status): string
    {
        return match($status) {
            'failed', 'cancelled' => Alert::PRIORITY_HIGH,
            'pending', 'processing' => Alert::PRIORITY_MEDIUM,
            'paid', 'completed' => Alert::PRIORITY_LOW,
            default => Alert::PRIORITY_MEDIUM,
        };
    }
}
