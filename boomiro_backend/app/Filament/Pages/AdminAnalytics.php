<?php

namespace App\Filament\Pages;

use App\Enums\UserRole;
use App\Models\AccommodationReservation;
use App\Models\Location\Province;
use App\Models\TourReservation;
use App\Services\Dashboard\AdminDashboardService;
use Carbon\Carbon;
use Filament\Notifications\Notification;
use Filament\Pages\Page;
use Illuminate\Contracts\Auth\Authenticatable;
use Illuminate\Support\Facades\Auth;

class AdminAnalytics extends Page
{
    protected static ?string $navigationIcon = 'heroicon-o-presentation-chart-bar';

    protected static ?string $title = 'تحلیل و مدیریت پیشرفته';

    protected static ?string $navigationLabel = 'تحلیل پیشرفته';

    protected static ?string $navigationGroup = 'گزارش‌ها';

    protected static ?int $navigationSort = 2;

    protected static string $view = 'filament.pages.admin-analytics';

    public array $filters = [];

    public array $statusOptions = [];

    public array $intervalOptions = [];

    public array $provinceOptions = [];

    public array $latestDiscounts = [];

    public array $pendingReservations = [];

    public array $userSnapshot = [];

    public function mount(AdminDashboardService $dashboardService): void
    {
        $this->intervalOptions = [
            'weekly' => 'هفتگی',
            'monthly' => 'ماهانه',
            'yearly' => 'سالانه',
        ];

        $this->statusOptions = [
            'all' => 'همه وضعیت‌ها',
            'active' => 'فعال',
            'inactive' => 'غیرفعال',
        ];

        $this->provinceOptions = Province::query()
            ->orderBy('name')
            ->pluck('name', 'id')
            ->toArray();

        $this->filters = $this->defaultFilters();

        $this->userSnapshot = $this->makeUserSnapshot();
        $this->refreshStaticData($dashboardService);
    }

    public function updatedFiltersProvinceId($value): void
    {
        $this->filters['province_label'] = $value
            ? ($this->provinceOptions[$value] ?? 'استان نامشخص')
            : 'تمام استان‌ها';
    }

    public function resetFilters(): void
    {
        $this->filters = $this->defaultFilters();
    }

    public function approveReservation(string $type, int $reservationId): void
    {
        if ($type === 'accommodation') {
            $reservation = AccommodationReservation::query()->find($reservationId);

            if (! $reservation || $reservation->status !== 'awaiting_host') {
                $this->notifyFailure('رزرو مورد نظر در وضعیت انتظار تایید نیست.');

                return;
            }

            $now = now();
            $reservation->update([
                'status' => 'awaiting_payment',
                'confirm_date_time' => $now,
                'sent_payment_date_time' => $now,
                'expire_payment_date_time' => $now->copy()->addHours(1),
            ]);
        } else {
            $reservation = TourReservation::query()->find($reservationId);

            if (! $reservation || $reservation->status !== 'awaiting_host') {
                $this->notifyFailure('رزرو مورد نظر در وضعیت انتظار تایید نیست.');

                return;
            }

            $now = now();
            $reservation->update([
                'status' => 'awaiting_payment',
                'confirm_date_time' => $now,
                'sent_payment_date_time' => $now,
                'expire_payment_date_time' => $now->copy()->addHours(1),
            ]);
        }

        $this->refreshStaticData();

        Notification::make()
            ->success()
            ->title('رزرو تایید شد')
            ->body('رزرو انتخاب‌شده با موفقیت تایید گردید.')
            ->send();
    }

    public function rejectReservation(string $type, int $reservationId): void
    {
        $reservation = $type === 'accommodation'
            ? AccommodationReservation::query()->find($reservationId)
            : TourReservation::query()->find($reservationId);

        if (! $reservation || $reservation->status !== 'awaiting_host') {
            $this->notifyFailure('رزرو مورد نظر در وضعیت انتظار تایید نیست.');

            return;
        }

        $reservation->update(['status' => 'rejected']);

        $this->refreshStaticData();

        Notification::make()
            ->danger()
            ->title('رزرو رد شد')
            ->body('رزرو انتخاب‌شده با موفقیت رد گردید.')
            ->send();
    }

    public function getFiltersSignatureProperty(): string
    {
        return md5(json_encode($this->filters));
    }

    protected function notifyFailure(string $message): void
    {
        Notification::make()
            ->warning()
            ->title('امکان انجام عملیات نیست')
            ->body($message)
            ->send();
    }

    protected function defaultFilters(): array
    {
        return [
            'interval' => 'monthly',
            'status' => 'all',
            'province_id' => null,
            'province_label' => 'تمام استان‌ها',
        ];
    }

    protected function makeUserSnapshot(): array
    {
        /** @var Authenticatable|null $user */
        $user = Auth::user();

        if (! $user) {
            return [];
        }

        $lastLogin = $user->last_login instanceof Carbon
            ? $user->last_login
            : ($user->last_login ? Carbon::parse($user->last_login) : null);

        $role = $user->role ?? null;
        $roleLabel = $role instanceof UserRole
            ? $role->getLabel()
            : (is_string($role) ? $role : null);

        return [
            'name' => $user->name,
            'email' => $user->email,
            'role' => $roleLabel,
            'avatar' => method_exists($user, 'getFilamentAvatarUrl') ? $user->getFilamentAvatarUrl() : null,
            'last_login_at' => $lastLogin?->format('Y/m/d H:i'),
            'last_login_diff' => $lastLogin?->diffForHumans(),
        ];
    }

    protected function refreshStaticData(?AdminDashboardService $dashboardService = null): void
    {
        $dashboardService ??= app(AdminDashboardService::class);
        $this->latestDiscounts = $dashboardService->getLatestDiscountCodes();
        $this->pendingReservations = $dashboardService->getPendingReservations();
    }
}


