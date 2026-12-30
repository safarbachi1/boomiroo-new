<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class BannerResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray($request)
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'description' => $this->description,
            'image_desktop' => $this->image_desktop ? asset('storage/' . $this->image_desktop) : null,
            'image_mobile' => $this->image_mobile ? asset('storage/' . $this->image_mobile) : null,
            'link' => $this->link,
            'type' => $this->type,
            'position' => $this->position,
            'is_active' => $this->is_active,
            'targets' => $this->targets->map(function ($target) {
                return [
                    'type' => class_basename($target->targetable_type),
                    'id' => $target->targetable_id,
                    'name' => optional($target->targetable)->name,
                ];
            }),
        ];
    }
}
