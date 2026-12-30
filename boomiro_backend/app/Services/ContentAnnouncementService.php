<?php

namespace App\Services;

use App\Enums\AnnouncementSource;
use App\Models\Accommodation;
use App\Models\AnnouncementSetting;
use App\Models\Location\Province;
use App\Models\Notification;
use App\Models\Tour;

class ContentAnnouncementService
{
    public function handleAccommodationPublished(Accommodation $accommodation): void
    {
        $settings = AnnouncementSetting::current();

        if (! $settings->auto_accommodation_enabled) {
            return;
        }

        if (! $this->isPublishedAccommodation($accommodation)) {
            return;
        }

        if (! $accommodation->province_id) {
            return;
        }

        $batchSize = max(1, (int) $settings->accommodation_batch_size);
        $publishedCount = Accommodation::query()
            ->where('province_id', $accommodation->province_id)
            ->where('status', 1)
            ->where('status_step', 'published')
            ->count();

        if ($publishedCount % $batchSize !== 0) {
            return;
        }

        $provinceName = $accommodation->province?->name
            ?? Province::query()->find($accommodation->province_id)?->name
            ?? 'نامشخص';

        $milestoneKey = "accommodation_province_{$accommodation->province_id}_count_{$publishedCount}";

        if (Notification::query()->where('milestone_key', $milestoneKey)->exists()) {
            return;
        }

        $this->createAnnouncement(
            title: "{$publishedCount} اقامتگاه جدید در استان {$provinceName} ثبت شد",
            message: "تا این لحظه {$publishedCount} اقامتگاه در استان {$provinceName} به بومیرو اضافه شده است.",
            source: AnnouncementSource::Accommodation,
            provinceId: (int) $accommodation->province_id,
            milestoneKey: $milestoneKey,
        );
    }

    public function handleTourCreated(Tour $tour): void
    {
        $settings = AnnouncementSetting::current();

        if (! $settings->auto_tour_enabled) {
            return;
        }

        if ((int) $tour->status !== 1) {
            return;
        }

        $milestoneKey = "tour_{$tour->id}";

        if (Notification::query()->where('milestone_key', $milestoneKey)->exists()) {
            return;
        }

        $this->createAnnouncement(
            title: "تور جدید: {$tour->title}",
            message: "تور «{$tour->title}» به لیست تورهای بومیرو اضافه شد.",
            source: AnnouncementSource::Tour,
            provinceId: null,
            milestoneKey: $milestoneKey,
        );
    }

    /**
     * @return array<int, array{title: string, message: string|null, source: string, province_id: int|null, is_active: bool}>
     */
    public function getActiveAnnouncementsForApi(): array
    {
        return Notification::query()
            ->where('is_active', true)
            ->orderBy('order')
            ->get(['title', 'message', 'source', 'province_id', 'is_active', 'order'])
            ->map(fn (Notification $notification): array => [
                'title' => $notification->title,
                'message' => $notification->message,
                'source' => $notification->source ?? AnnouncementSource::Manual->value,
                'province_id' => $notification->province_id,
                'is_active' => (bool) $notification->is_active,
            ])
            ->values()
            ->all();
    }

    private function createAnnouncement(
        string $title,
        ?string $message,
        AnnouncementSource $source,
        ?int $provinceId,
        string $milestoneKey,
    ): Notification {
        $maxOrder = (int) Notification::query()->max('order');

        return Notification::query()->create([
            'title' => $title,
            'message' => $message,
            'source' => $source->value,
            'province_id' => $provinceId,
            'milestone_key' => $milestoneKey,
            'is_active' => true,
            'order' => $maxOrder + 1,
        ]);
    }

    private function isPublishedAccommodation(Accommodation $accommodation): bool
    {
        return (int) $accommodation->status === 1
            && $accommodation->status_step === 'published';
    }
}
