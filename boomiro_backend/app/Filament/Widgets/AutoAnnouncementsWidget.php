<?php

namespace App\Filament\Widgets;

use App\Enums\AnnouncementSource;
use App\Models\AnnouncementSetting;
use App\Models\Notification;
use Filament\Widgets\Widget;
use Illuminate\Support\Collection;

class AutoAnnouncementsWidget extends Widget
{
    protected static string $view = 'filament.widgets.auto-announcements-widget';

    protected int|string|array $columnSpan = 'full';

    public bool $autoAccommodationEnabled = true;

    public bool $autoTourEnabled = true;

    public function mount(): void
    {
        $settings = AnnouncementSetting::current();
        $this->autoAccommodationEnabled = $settings->auto_accommodation_enabled;
        $this->autoTourEnabled = $settings->auto_tour_enabled;
    }

    public function toggleAccommodationAnnouncements(): void
    {
        $settings = AnnouncementSetting::current();
        $settings->update([
            'auto_accommodation_enabled' => ! $settings->auto_accommodation_enabled,
        ]);

        $this->autoAccommodationEnabled = $settings->auto_accommodation_enabled;
    }

    public function toggleTourAnnouncements(): void
    {
        $settings = AnnouncementSetting::current();
        $settings->update([
            'auto_tour_enabled' => ! $settings->auto_tour_enabled,
        ]);

        $this->autoTourEnabled = $settings->auto_tour_enabled;
    }

    /**
     * @return Collection<int, Notification>
     */
    public function getAnnouncementsProperty(): Collection
    {
        return Notification::query()
            ->whereIn('source', [
                AnnouncementSource::Accommodation->value,
                AnnouncementSource::Tour->value,
            ])
            ->latest()
            ->limit(10)
            ->get();
    }
}
