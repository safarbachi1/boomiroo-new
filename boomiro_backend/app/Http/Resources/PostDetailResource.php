<?php

namespace App\Http\Resources;

use Ariaieboy\Jalali\Jalali;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostDetailResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'sub_title' => $this->sub_title,
            'body' => $this->body,
            'cover_photo_path' => $this->cover_photo_path,
            'cover_photo_url' => $this->cover_photo_path
                ? asset('storage/'.$this->cover_photo_path)
                : null,
            'photo_alt_text' => $this->photo_alt_text,
            'status' => $this->status?->value ?? $this->status,
            'published_at' => $this->published_at?->toDateTimeString(),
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
                    'name_en' => $this->province->name_en ?? null,
                ];
            }),
            'user' => $this->whenLoaded('user', function () {
                if (! $this->user) {
                    return null;
                }

                $avatarColumn = config('filamentblog.user.columns.avatar', 'profile_photo_path');
                $avatar = $this->user->{$avatarColumn} ?? null;

                return [
                    'id' => $this->user->id,
                    'name' => $this->user->name,
                    'avatar' => $avatar ? asset('storage/'.$avatar) : null,
                ];
            }),
            'categories' => $this->whenLoaded('categories', function () {
                return $this->categories->map(fn ($category) => [
                    'id' => $category->id,
                    'name' => $category->name,
                    'slug' => $category->slug,
                ]);
            }),
            'tags' => $this->whenLoaded('tags', function () {
                return $this->tags->map(fn ($tag) => [
                    'id' => $tag->id,
                    'name' => $tag->name,
                    'slug' => $tag->slug,
                ]);
            }),
            'seo' => $this->whenLoaded('seoDetail', function () {
                if (! $this->seoDetail) {
                    return null;
                }

                return [
                    'title' => $this->seoDetail->title,
                    'description' => $this->seoDetail->description,
                    'keywords' => $this->seoDetail->keywords,
                ];
            }),
        ];
    }
}
