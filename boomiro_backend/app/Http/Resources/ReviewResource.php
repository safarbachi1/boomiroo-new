<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class ReviewResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {

        // تعیین عنوان آیتم بررسی‌شونده بر اساس نوع مدل
        $reviewableTitle = null;

        if ($this->reviewable) {
            if (isset($this->reviewable->title) && $this->reviewable->title) {
                $reviewableTitle = $this->reviewable->title;
            } elseif (isset($this->reviewable->name) && $this->reviewable->name) {
                $reviewableTitle = $this->reviewable->name;
            }
        }

        // تعیین وضعیت تأیید با پشتیبانی از حالت رد شده
        $status = $this->status; // استفاده از accessor جدید
        $statusLabel = $this->status_label; // استفاده از accessor جدید

        return [
            'id' => $this->id,
            'passenger' => [
                'id' => $this->passenger?->id,
                'full_name' => $this->is_anonymous
                    ? 'کاربر مهمان'
                    : ($this->passenger?->full_name ?? 'کاربر مهمان'),
                'avatar' => asset($this->passenger?->avatar ?? ''),
            ],
            'message' => $this->message,
            'accuracy' => $this->accuracy,
            'cleanliness' => $this->cleanliness,
            'communication' => $this->communication,
            'value' => $this->value,
            'overall_rating' => $this->overall_rating,
            'admin_reply' => $this->admin_reply,
            'images' => $this->images ? $this->images->map(function ($image) {
                return asset($image->path ?? '');
            }) : [],
            'is_approved' => boolval($this->is_approved),
            'created_at' => $this->created_at->format('Y-m-d H:i'),
            'approved_at' => $this->approved_at?->format('Y-m-d H:i'),
            'rejected_at' => $this->rejected_at?->format('Y-m-d H:i'),
            'reviewable' => [
                'id' => $this->reviewable?->id,
                'type' => $this->reviewable ? (class_basename($this->reviewable)) : null,
                'title' => $reviewableTitle,
            ],
            'status' => $status,
            'status_label' => $statusLabel,
            'is_pending' => $this->isPending(),
            'is_rejected' => $this->isRejected(),
        ];
    }
}
