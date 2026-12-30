<?php

namespace App\Http\Resources;

use Ariaieboy\Jalali\Jalali;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'sub_title' => $this->sub_title,
            'cover_photo_path' => $this->cover_photo_path,
            'cover_photo_url' => $this->cover_photo_path
                ? asset('storage/'.$this->cover_photo_path)
                : null,
            'photo_alt_text' => $this->photo_alt_text,
            'published_at' => $this->published_at ? $this->published_at->toDateTimeString() : null,
            'published_at_shamsi' => $this->published_at
                ? Jalali::fromDateTime($this->published_at)->format('Y/m/d')
                : null,
            'province' => $this->whenLoaded('province', function () {
                if (! $this->province) {
                    return null;
                }

                return [
                    'id' => $this->province->id,
                    'name' => $this->province->name,
                ];
            }),
            'user' => [
                'id' => $this->whenLoaded('user', fn () => $this->user?->id),
                'name' => $this->whenLoaded('user', fn () => $this->user?->name),
            ],
            'categories' => $this->whenLoaded('categories', function () {
                return $this->categories->map(function ($category) {
                    return [
                        'id' => $category->id,
                        'name' => $category->name,
                        'slug' => $category->slug,
                    ];
                });
            }),
            'tags' => $this->whenLoaded('tags', function () {
                return $this->tags->map(function ($tag) {
                    return [
                        'id' => $tag->id,
                        'name' => $tag->name,
                        'slug' => $tag->slug,
                    ];
                });
            }),
        ];
    }
}
