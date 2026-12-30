<?php

namespace App\Models;

use App\Services\HomePage\HomePageSectionDefaults;
use Illuminate\Database\Eloquent\Model;

class HomePageSetting extends Model
{
    protected $fillable = [
        'sections',
        'cache_duration_hours',
    ];

    protected function casts(): array
    {
        return [
            'sections' => 'array',
            'cache_duration_hours' => 'integer',
        ];
    }

    public static function current(): self
    {
        $existing = static::query()->first();

        if ($existing) {
            return $existing;
        }

        return static::query()->create([
            'sections' => HomePageSectionDefaults::defaults(),
            'cache_duration_hours' => (int) config('home_page.default_cache_hours', 3),
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    public function section(string $key): array
    {
        $sections = $this->sections ?? HomePageSectionDefaults::defaults();

        return array_merge(
            HomePageSectionDefaults::sectionMeta($key),
            $sections[$key] ?? HomePageSectionDefaults::sectionMeta($key),
        );
    }

    /**
     * @return array<string, mixed>
     */
    public function allSections(): array
    {
        $defaults = HomePageSectionDefaults::defaults();
        $stored = $this->sections ?? [];

        return collect($defaults)
            ->map(fn (array $default, string $key): array => array_merge(
                HomePageSectionDefaults::sectionMeta($key),
                $default,
                $stored[$key] ?? [],
            ))
            ->all();
    }

    public function updateSection(string $key, array $data): void
    {
        $sections = $this->sections ?? HomePageSectionDefaults::defaults();
        $sections[$key] = array_merge($sections[$key] ?? [], $data);
        $this->sections = $sections;
        $this->save();
    }
}
