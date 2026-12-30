<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\AccommodationResource;
use App\Models\Accommodation;
use App\Models\Location\City;
use App\Models\Location\Province;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class SmartSearchController extends Controller
{
    public function search(Request $request): JsonResponse
    {
        $rawQuery = trim((string) $request->query('q', ''));
        $limit = min(20, max(1, (int) $request->query('limit', 10)));

        if ($rawQuery === '') {
            return response()->json([
                'ok' => true,
                'query' => '',
                'detected' => [],
                'count' => 0,
                'data' => [],
            ]);
        }

        $normalized = $this->normalize($rawQuery);
        $cacheKey = 'smart_search_' . md5($normalized . '_' . $limit);

        $payload = Cache::remember($cacheKey, now()->addMinutes(5), function () use ($rawQuery, $normalized, $limit) {
            return $this->runSmartSearch($rawQuery, $normalized, $limit);
        });

        return response()->json($payload);
    }

    private function normalize(string $text): string
    {
        $text = str_replace(['ي', 'ك', 'ة', 'ؤ', 'إ', 'أ', "\u{200c}"], ['ی', 'ک', 'ه', 'و', 'ا', 'ا', ' '], $text);
        $text = preg_replace('/\s+/u', ' ', trim($text)) ?? '';
        return mb_strtolower($text, 'UTF-8');
    }

    private function runSmartSearch(string $rawQuery, string $q, int $limit): array
    {
        $detected = [];
        $types = [];
        $regionProvinces = [];
        $spaceTypes = [];
        $instantOnly = false;
        $wantsBigYard = false;
        $wantsLuxury = false;
        $facilityHints = [];
        $descHints = [];

        // Type detection
        if (preg_match('/(بوم\s*گردی|بومگردی|اقامتگاه سنتی|خانه سنتی|سنتی)/u', $q)) {
            $types[] = 'ecolodge';
            $detected[] = 'بوم‌گردی';
        }
        if (preg_match('/(کلبه|چوبی|سوییسی|سوئیسی)/u', $q)) {
            $types[] = 'cottage';
            $detected[] = 'کلبه';
        }
        if (preg_match('/(ویلا)/u', $q)) {
            $types[] = 'villa';
            $detected[] = 'ویلا';
        }

        // Region detection
        if (preg_match('/(جنوب)/u', $q)) {
            $regionProvinces = array_merge($regionProvinces, ['بوشهر', 'هرمزگان', 'خوزستان', 'سیستان و بلوچستان', 'فارس', 'کرمان']);
            $detected[] = 'جنوب کشور';
        }
        if (preg_match('/(شمال)/u', $q)) {
            $regionProvinces = array_merge($regionProvinces, ['گیلان', 'مازندران', 'گلستان']);
            $detected[] = 'شمال کشور';
        }
        if (preg_match('/(کویر|مرکز)/u', $q)) {
            $regionProvinces = array_merge($regionProvinces, ['یزد', 'اصفهان', 'کرمان', 'سمنان', 'خراسان جنوبی']);
            $detected[] = 'کویر و مرکز';
        }
        if (preg_match('/(غرب)/u', $q)) {
            $regionProvinces = array_merge($regionProvinces, ['کردستان', 'کرمانشاه', 'لرستان', 'ایلام', 'همدان']);
            $detected[] = 'غرب کشور';
        }

        // Space / instant / size / luxury detection
        if (preg_match('/(دربست|کامل)/u', $q)) {
            $spaceTypes[] = 'entire_place';
            $detected[] = 'دربست';
        }
        if (preg_match('/(اتاق خصوصی|خصوصی)/u', $q)) {
            $spaceTypes[] = 'private_room';
            $detected[] = 'اتاق خصوصی';
        }
        if (preg_match('/(فوری|بدون تایید|آنی)/u', $q)) {
            $instantOnly = true;
            $detected[] = 'رزرو فوری';
        }
        if (preg_match('/(حیاط\s*بزرگ|حیاط|محوطه|باغ|فضای باز|سرسبز)/u', $q)) {
            $wantsBigYard = true;
            $descHints[] = 'حیاط';
            $descHints[] = 'باغ';
            $descHints[] = 'محوطه';
            $detected[] = 'حیاط / فضای باز';
        }
        if (preg_match('/(شیک|لوکس|مدرن|ممتاز|لاکچری|زیبا)/u', $q)) {
            $wantsLuxury = true;
            $detected[] = 'شیک و منتخب';
        }

        // Facility keyword detection
        $facilityMap = [
            'استخر' => ['استخر', 'استخر'],
            'اینترنت' => ['اینترنت', 'اینترنت Wi-Fi'],
            'وای فای' => ['اینترنت', 'اینترنت Wi-Fi'],
            'wifi' => ['اینترنت', 'اینترنت Wi-Fi'],
            'پارکینگ' => ['پارکینگ', 'پارکینگ'],
            'صبحانه' => ['صبحانه', 'صبحانه'],
            'سرمایش' => ['سرمایش', 'اسپلیت / کولر'],
            'کولر' => ['سرمایش', 'کولر'],
            'اسپلیت' => ['سرمایش', 'اسپلیت'],
            'گرمایش' => ['گرمایش', 'گرمایش'],
            'بخاری' => ['گرمایش', 'بخاری'],
            'آشپزخانه' => ['یخچال', 'آشپزخانه'],
            'لباسشویی' => ['لباسشویی', 'لباسشویی'],
        ];
        foreach ($facilityMap as $kw => [$needle, $label]) {
            if (mb_strpos($q, $kw) !== false) {
                $facilityHints[] = $needle;
                if (! in_array($label, $detected, true)) {
                    $detected[] = $label;
                }
            }
        }

        // Extract meaningful city / province names from DB (cached)
        $allProvinces = Cache::remember('ss_provinces', now()->addHours(12), fn () => Province::select('id', 'name')->get()->toArray());
        $allCities = Cache::remember('ss_cities', now()->addHours(12), fn () => City::has('accommodations')->select('id', 'name')->get()->toArray());

        $matchedProvinceIds = [];
        $matchedCityIds = [];
        foreach ($allProvinces as $p) {
            $pn = $this->normalize($p['name']);
            if ($pn !== '' && mb_strlen($pn) >= 2 && mb_strpos($q, $pn) !== false) {
                $matchedProvinceIds[] = $p['id'];
                if (! in_array($p['name'], $detected, true)) {
                    $detected[] = $p['name'];
                }
            }
        }
        foreach ($allCities as $c) {
            $cn = $this->normalize($c['name']);
            if ($cn !== '' && mb_strlen($cn) >= 3 && mb_strpos($q, $cn) !== false) {
                $matchedCityIds[] = $c['id'];
                if (! in_array($c['name'], $detected, true)) {
                    $detected[] = $c['name'];
                }
            }
        }

        // Stopwords removed for direct free-text keyword scoring
        $stopwords = ['اقامتگاه','میخام','میخوام','می','خواهم','در','با','از','به','که','یک','یه','کشور','بزرگ','خوب','عالی','شیک','لوکس','زیبا','جدید','نزدیک','برای','توی','تو','تا','هم','داشته','باشد','باشه','میخوای','چی','مدل','مقصد','مقصدی','دوست','داری','جنوب','شمال','غرب','شرق','مرکز','کویر','بومگردی','بوم','گردی','کلبه','ویلا','سنتی','حیاط','فوری','رزرو','دربست'];
        $tokens = array_values(array_filter(
            explode(' ', $q),
            fn ($w) => mb_strlen($w) >= 3 && ! in_array($w, $stopwords, true)
        ));

        // Base published query
        $query = Accommodation::query()
            ->where('status', 1)
            ->where('status_step', 'published')
            ->with([
                'province:id,name',
                'city:id,name',
                'facilities:id,name',
                'images' => fn ($imgQ) => $imgQ->orderByDesc('is_main')->limit(2),
                'rooms:id,accommodation_id,max_capacity',
                'pricingCalendars',
            ]);

        if (! empty($types)) {
            $query->whereIn('type', array_unique($types));
        }

        if (! empty($matchedCityIds)) {
            $query->whereIn('city_id', array_unique($matchedCityIds));
        } elseif (! empty($matchedProvinceIds)) {
            $query->whereIn('province_id', array_unique($matchedProvinceIds));
        } elseif (! empty($regionProvinces)) {
            $regionProvinces = array_unique($regionProvinces);
            $query->whereHas('province', fn ($pq) => $pq->whereIn('name', $regionProvinces));
        }

        if (! empty($spaceTypes)) {
            $query->whereIn('space_type', array_unique($spaceTypes));
        }

        if ($instantOnly) {
            $query->where('requires_approval', false);
        }

        $candidates = $query->limit(80)->get();

        // If strict combination returned 0 results, gracefully relax type/instant filter
        if ($candidates->isEmpty()) {
            $fallback = Accommodation::query()
                ->where('status', 1)
                ->where('status_step', 'published')
                ->with([
                    'province:id,name',
                    'city:id,name',
                    'facilities:id,name',
                    'images' => fn ($imgQ) => $imgQ->orderByDesc('is_main')->limit(2),
                    'rooms:id,accommodation_id,max_capacity',
                    'pricingCalendars',
                ]);
            if (! empty($matchedCityIds)) {
                $fallback->whereIn('city_id', array_unique($matchedCityIds));
            } elseif (! empty($matchedProvinceIds)) {
                $fallback->whereIn('province_id', array_unique($matchedProvinceIds));
            } elseif (! empty($regionProvinces)) {
                $fallback->whereHas('province', fn ($pq) => $pq->whereIn('name', $regionProvinces));
            } elseif (! empty($types)) {
                $fallback->whereIn('type', array_unique($types));
            }
            $candidates = $fallback->limit(60)->get();
        }

        // Score every candidate cleanly in PHP (super fast on <= 80 rows!)
        $scored = $candidates->map(function ($a) use ($wantsBigYard, $wantsLuxury, $descHints, $facilityHints, $tokens, $types, $rawQuery) {
            $score = 0;
            $haystack = $this->normalize(
                ($a->name ?? '') . ' ' .
                ($a->description ?? '') . ' ' .
                ($a->address ?? '') . ' ' .
                ($a->city?->name ?? '') . ' ' .
                ($a->province?->name ?? '')
            );
            $facText = $this->normalize($a->facilities->pluck('name')->implode(' '));

            if (! empty($types) && in_array($a->type, $types, true)) {
                $score += 25;
            }
            if ($wantsBigYard) {
                foreach ($descHints as $h) {
                    if (mb_strpos($haystack, $h) !== false || mb_strpos($facText, $h) !== false) {
                        $score += 20;
                    }
                }
                if ((int) ($a->land_area ?? 0) >= 300) {
                    $score += 18;
                } elseif ((int) ($a->land_area ?? 0) >= 150) {
                    $score += 10;
                }
                if ((int) ($a->area ?? 0) >= 150) {
                    $score += 10;
                }
            }
            if ($wantsLuxury) {
                if ((int) ($a->area ?? 0) >= 120) {
                    $score += 10;
                }
                if ($a->facilities->count() >= 10) {
                    $score += 12;
                }
                if (preg_match('/(شیک|لوکس|مدرن|سنتی|زیبا|بوم|نوساز|مجهز)/u', $haystack)) {
                    $score += 10;
                }
            }
            foreach ($facilityHints as $fh) {
                if (mb_strpos($facText, $this->normalize($fh)) !== false || mb_strpos($haystack, $this->normalize($fh)) !== false) {
                    $score += 20;
                }
            }
            foreach ($tokens as $tok) {
                if (mb_strpos($haystack, $tok) !== false || mb_strpos($facText, $tok) !== false) {
                    $score += 18;
                }
            }
            // Prefer real named listings over temporary placeholders
            if (mb_strpos($haystack, 'نام موقت') !== false) {
                $score -= 100;
            }
            // Prefer listings with images
            if ($a->images->isNotEmpty()) {
                $score += 8;
            }

            return ['model' => $a, 'score' => $score];
        })
        ->filter(fn ($row) => $row['score'] > -50)
        ->sortByDesc('score')
        ->take($limit)
        ->pluck('model')
        ->values();

        return [
            'ok' => true,
            'query' => $rawQuery,
            'detected' => array_values(array_unique($detected)),
            'count' => $scored->count(),
            'data' => AccommodationResource::collection($scored)->resolve(),
        ];
    }
}
