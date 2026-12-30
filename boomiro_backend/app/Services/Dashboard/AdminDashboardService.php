<?php

namespace App\Services\Dashboard;

use App\Models\Accommodation;
use App\Models\AccommodationReservation;
use App\Models\InstallmentRequest;
use App\Models\Organization\Structure;
use App\Models\Passenger;
use App\Models\Discount;
use App\Models\Room;
use App\Models\Tour;
use App\Models\TourReservation;
use App\Models\User;
use Ariaieboy\Jalali\Jalali;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class AdminDashboardService
{
    private const CACHE_TTL_MINUTES = 10;

    /**
     * استان‌های قابل دسترسی برای فیلتر داشبورد. سوپرادمین: null (بدون فیلتر). سرشاخه/سایر: آرایه province_id.
     *
     * @return int[]|null
     */
    private function getProvinceIdsForUser(?User $user): ?array
    {
        if ($user === null || (method_exists($user, 'hasRole') && $user->hasRole('super_admin'))) {
            return null;
        }

        $ids = method_exists($user, 'getAccessibleProvinceIds') ? $user->getAccessibleProvinceIds() : [];

        return $ids;
    }

    /**
     * متریک‌های اسنپ‌شات با توجه به دسترسی کاربر: سوپرادمین همه دیتا، سرشاخه بر اساس استان‌های قابل دسترسی.
     */
    public function getSnapshotMetrics(?User $user = null): array
    {
        $cacheKey = 'admin_dashboard_snapshot_metrics_' . ($user?->id ?? 'guest');

        return Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            function () use ($user): array {
                $provinceIds = $this->getProvinceIdsForUser($user);
                $passengers = $this->passengerQuery($provinceIds);

                return [
                    'accommodations' => $this->accommodationQuery($provinceIds)->count(),
                    'tours' => $this->tourQuery($provinceIds)->count(),
                    'travelers' => (clone $passengers)->traveler()->count(),
                    'heads' => Structure::query()->parent()->count(),
                    'boombaan' => (clone $passengers)->boombaan()->count(),
                    'tour_leaders' => (clone $passengers)->tourLeader()->count(),
                    'room_types' => $this->roomQuery($provinceIds)->count(),
                    'rooms_total' => $this->roomQuery($provinceIds)->sum('count'),
                    'total_revenue' => $this->totalRevenue($provinceIds),
                ];
            }
        );
    }

    private function accommodationQuery(?array $provinceIds)
    {
        $q = Accommodation::query()->withoutGlobalScope('approved_published');
        if ($provinceIds !== null && $provinceIds !== []) {
            $q->whereIn('province_id', $provinceIds);
        }
        return $q;
    }

    private function tourQuery(?array $provinceIds)
    {
        $q = Tour::query();
        if ($provinceIds !== null && $provinceIds !== []) {
            $q->whereHas('origin_city', fn ($c) => $c->whereIn('province_id', $provinceIds));
        }
        return $q;
    }

    private function passengerQuery(?array $provinceIds)
    {
        $q = Passenger::query();
        if ($provinceIds !== null && $provinceIds !== []) {
            $q->whereIn('province_id', $provinceIds);
        }
        return $q;
    }

    private function roomQuery(?array $provinceIds)
    {
        $q = Room::query();
        if ($provinceIds !== null && $provinceIds !== []) {
            $q->whereHas('accommodation', fn ($a) => $a->whereIn('province_id', $provinceIds));
        }
        return $q;
    }

    public function getReservationsTrend(int $months = 12): array
    {
        /** @var Collection<int, Carbon> $period */
        $period = $this->generatePeriod($months);
        $start = $period->first()->clone()->startOfMonth();

        $accommodationCounts = $this->monthAggregatedCounts(
            AccommodationReservation::query()
                ->whereDate('created_at', '>=', $start)
        );

        $tourCounts = $this->monthAggregatedCounts(
            TourReservation::query()
                ->whereDate('created_at', '>=', $start)
        );

        $labels = $period->map(fn (Carbon $date): string => Jalali::forge($date)->format('%B %Y'));

        return [
            'labels' => $labels->toArray(),
            'accommodation' => $period->map(fn (Carbon $date): int => $accommodationCounts[$date->format('Y-m')] ?? 0)->toArray(),
            'tour' => $period->map(fn (Carbon $date): int => $tourCounts[$date->format('Y-m')] ?? 0)->toArray(),
        ];
    }

    /**
     * @param int|int[]|null $provinceIdOrIds یک استان یا آرایه استان‌ها برای فیلتر (برای سرشاخه)
     */
    public function getEntitySeries(
        string $entity,
        string $interval = 'monthly',
        ?int $points = null,
        int|array|null $provinceIdOrIds = null,
        ?string $statusFilter = null
    ): array {
        $interval = in_array($interval, ['weekly', 'monthly', 'yearly'], true) ? $interval : 'monthly';
        $points ??= match ($interval) {
            'weekly' => 8,
            'yearly' => 5,
            default => 12,
        };

        $config = $this->resolveEntityAnalyticsConfig($entity);
        $builder = $config['builder'];
        $dateColumn = $config['date_column'] ?? 'created_at';
        $aggregate = $config['aggregate'] ?? 'count';
        $valueColumn = $config['value_column'] ?? '*';

        $start = match ($interval) {
            'weekly' => now()->startOfWeek()->subWeeks($points - 1),
            'yearly' => now()->startOfYear()->subYears($points - 1),
            default => now()->startOfMonth()->subMonths($points - 1),
        };

        $builder = $this->applyProvinceFilter($builder, $config, $provinceIdOrIds);
        $builder = $this->applyStatusFilter($builder, $config, $statusFilter);

        $dateFormat = match ($interval) {
            'weekly' => '%x-%v',
            'yearly' => '%Y',
            default => '%Y-%m',
        };

        $select = $aggregate === 'sum'
            ? 'SUM(' . $valueColumn . ') as total'
            : 'COUNT(*) as total';

        $dataset = (clone $builder)
            ->selectRaw('DATE_FORMAT(' . $dateColumn . ', "' . $dateFormat . '") as period_key, ' . $select)
            ->whereDate($dateColumn, '>=', $start)
            ->groupBy('period_key')
            ->orderBy('period_key')
            ->pluck('total', 'period_key')
            ->toArray();

        $labels = [];
        $data = [];
        $cursor = $start->clone();

        for ($index = 0; $index < $points; $index++) {
            $key = match ($interval) {
                'weekly' => $cursor->format('o-') . $cursor->format('W'),
                'yearly' => $cursor->format('Y'),
                default => $cursor->format('Y-m'),
            };

            $labels[] = $this->formatIntervalLabel($cursor, $interval);
            $data[] = (int) round((float) ($dataset[$key] ?? 0));

            $cursor = match ($interval) {
                'weekly' => $cursor->addWeek(),
                'yearly' => $cursor->addYear(),
                default => $cursor->addMonth(),
            };
        }

        return [
            'labels' => $labels,
            'data' => $data,
            'total' => array_sum($data),
        ];
    }

    /**
     * بینش‌های اسنپ‌شات با توجه به دسترسی کاربر (سوپرادمین همه، سرشاخه بر اساس استان).
     */
    public function getSnapshotInsights(?User $user = null): array
    {
        $cacheKey = 'admin_dashboard_snapshot_insights_' . ($user?->id ?? 'guest');

        return Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            function () use ($user): array {
                $provinceIds = $this->getProvinceIdsForUser($user);
                $entities = [
                    'accommodations' => 'accommodations',
                    'tours' => 'tours',
                    'travelers' => 'travelers',
                    'heads' => 'heads',
                    'boombaan' => 'boombaan',
                    'tour_leaders' => 'tour_leaders',
                    'room_types' => 'room_types',
                    'rooms_total' => 'rooms_capacity',
                ];

                $insights = [];

                foreach ($entities as $metric => $entity) {
                    $series = $this->getEntitySeries($entity, 'weekly', 6, $provinceIds);
                    $monthly = $this->getEntitySeries($entity, 'monthly', 2, $provinceIds);

                    $current = $monthly['data'][1] ?? ($monthly['data'][0] ?? 0);
                    $previous = $monthly['data'][0] ?? 0;

                    $delta = $current - $previous;
                    $percentage = $previous > 0 ? ($delta / $previous) * 100 : ($current > 0 ? 100 : 0);

                    $insights[$metric] = [
                        'sparkline' => $series['data'],
                        'delta' => $delta,
                        'percentage' => $percentage,
                        'direction' => $delta >= 0 ? 'up' : 'down',
                    ];
                }

                $revenueTrend = $this->getRevenueTrend(2, $provinceIds);
                $accommodationSeries = $revenueTrend['accommodation'] ?? [];
                $tourSeries = $revenueTrend['tour'] ?? [];

                $currentRevenue = (int) round(($accommodationSeries[count($accommodationSeries) - 1] ?? 0) + ($tourSeries[count($tourSeries) - 1] ?? 0));
                $previousRevenue = (int) round(($accommodationSeries[count($accommodationSeries) - 2] ?? 0) + ($tourSeries[count($tourSeries) - 2] ?? 0));
                $deltaRevenue = $currentRevenue - $previousRevenue;
                $percentageRevenue = $previousRevenue > 0 ? ($deltaRevenue / $previousRevenue) * 100 : ($currentRevenue > 0 ? 100 : 0);

                $insights['total_revenue'] = [
                    'sparkline' => array_slice(array_merge($accommodationSeries, $tourSeries), -6),
                    'delta' => $deltaRevenue,
                    'percentage' => $percentageRevenue,
                    'direction' => $deltaRevenue >= 0 ? 'up' : 'down',
                ];

                return $insights;
            }
        );
    }

    public function getRevenueTrend(int $months = 12, ?array $provinceIds = null): array
    {
        $cacheKey = 'admin_dashboard_revenue_trend_' . $months . '_' . (isset($provinceIds) ? implode(',', $provinceIds) : 'all');

        return Cache::remember(
            $cacheKey,
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            function () use ($months, $provinceIds): array {
                $period = $this->generatePeriod($months);
                $start = $period->first()->clone()->startOfMonth();

                $accResQuery = AccommodationReservation::query()
                    ->where('status', 'paid')
                    ->whereDate('payment_date_time', '>=', $start);
                if ($provinceIds !== null && $provinceIds !== []) {
                    $accResQuery->whereHas('accommodation', fn ($a) => $a->whereIn('province_id', $provinceIds));
                }

                $tourResQuery = TourReservation::query()
                    ->where('status', 'paid')
                    ->whereDate('payment_date_time', '>=', $start);
                if ($provinceIds !== null && $provinceIds !== []) {
                    $tourResQuery->whereHas('tour', fn ($t) => $t->whereHas('origin_city', fn ($c) => $c->whereIn('province_id', $provinceIds)));
                }

                $accommodationRevenue = $this->monthAggregatedSum($accResQuery, 'final_price', 'payment_date_time');
                $tourRevenue = $this->monthAggregatedSum($tourResQuery, 'final_price', 'payment_date_time');

                $labels = $period->map(fn (Carbon $date): string => Jalali::forge($date)->format('%B %Y'));

                return [
                    'labels' => $labels->toArray(),
                    'accommodation' => $period->map(fn (Carbon $date): int => (int) round($accommodationRevenue[$date->format('Y-m')] ?? 0))->toArray(),
                    'tour' => $period->map(fn (Carbon $date): int => (int) round($tourRevenue[$date->format('Y-m')] ?? 0))->toArray(),
                ];
            }
        );
    }

    public function getReservationStatusBreakdown(): array
    {
        return Cache::remember(
            'admin_dashboard_reservation_status_breakdown',
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            function (): array {
                $start = now()->subMonths(12)->startOfMonth();

                $accommodation = $this->statusCounts(
                    AccommodationReservation::query()->whereDate('created_at', '>=', $start),
                    AccommodationReservation::STATUSES
                );

                $tour = $this->statusCounts(
                    TourReservation::query()->whereDate('created_at', '>=', $start),
                    TourReservation::STATUSES
                );

                return [
                    'labels' => array_values(AccommodationReservation::STATUSES),
                    'accommodation' => $accommodation,
                    'tour' => $tour,
                ];
            }
        );
    }

    public function getUserTypeDistribution(): array
    {
        return Cache::remember(
            'admin_dashboard_user_type_distribution',
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            function (): array {
                $counts = Passenger::query()
                    ->select('type', DB::raw('COUNT(*) as total'))
                    ->groupBy('type')
                    ->pluck('total', 'type')
                    ->toArray();

                $labels = array_values(Passenger::TYPES);

                $data = collect(Passenger::TYPES)
                    ->map(fn (string $label, int $type): int => (int) ($counts[$type] ?? 0))
                    ->values()
                    ->toArray();

                return compact('labels', 'data');
            }
        );
    }

    private function generatePeriod(int $months): Collection
    {
        $end = now()->startOfMonth();

        return Collection::times($months, fn (int $index): Carbon => $end->copy()->subMonths($months - $index));
    }

    private function monthAggregatedCounts($builder): array
    {
        return $builder
            ->selectRaw('DATE_FORMAT(created_at, "%Y-%m") as month_key, COUNT(*) as total')
            ->groupBy('month_key')
            ->orderBy('month_key')
            ->pluck('total', 'month_key')
            ->toArray();
    }

    private function monthAggregatedSum($builder, string $column, string $dateColumn = 'created_at'): array
    {
        return $builder
            ->selectRaw('DATE_FORMAT('.$dateColumn.', "%Y-%m") as month_key, SUM('.$column.') as total')
            ->groupBy('month_key')
            ->orderBy('month_key')
            ->pluck('total', 'month_key')
            ->toArray();
    }

    public function getLatestDiscountCodes(int $limit = 6): array
    {
        return Cache::remember(
            'admin_dashboard_latest_discount_codes_' . $limit,
            now()->addMinutes(self::CACHE_TTL_MINUTES),
            fn (): array => Discount::query()
                ->select([
                    'id',
                    'code',
                    'type',
                    'amount',
                    'percent',
                    'start_at',
                    'end_at',
                    'applies_to',
                    'plan_type',
                    'created_at',
                ])
                ->latest('created_at')
                ->limit($limit)
                ->get()
                ->map(function (Discount $discount): array {
                    return [
                        'id' => $discount->id,
                        'code' => $discount->code,
                        'type' => $discount->type,
                        'amount' => $discount->amount,
                        'percent' => $discount->percent,
                        'start_at' => optional($discount->start_at)->toDateTimeString(),
                        'end_at' => optional($discount->end_at)->toDateTimeString(),
                        'applies_to' => $discount->applies_to,
                        'plan_type' => $discount->plan_type,
                        'created_at' => optional($discount->created_at)->toDateTimeString(),
                    ];
                })
                ->toArray()
        );
    }

    public function getPendingReservations(int $limit = 5): array
    {
        $accommodations = AccommodationReservation::query()
            ->with([
                'accommodation' => fn ($query) => $query
                    ->withoutGlobalScope('approved_published')
                    ->select('id', 'name', 'province_id')
                    ->with(['province:id,name']),
                'passenger' => fn ($query) => $query
                    ->select('id', 'full_name', 'mobile'),
            ])
            ->where('status', 'awaiting_host')
            ->latest('created_at')
            ->limit($limit)
            ->get()
            ->map(fn (AccommodationReservation $reservation): array => [
                'id' => $reservation->id,
                'type' => 'accommodation',
                'tracking_code' => $reservation->tracking_code,
                'guest_name' => $reservation->passenger?->full_name,
                'guest_mobile' => $reservation->passenger?->mobile,
                'entity' => $reservation->accommodation?->name,
                'province' => $reservation->accommodation?->province?->name,
                'checkin' => optional($reservation->checkin)->toDateString(),
                'checkout' => optional($reservation->checkout)->toDateString(),
                'created_at' => optional($reservation->created_at)->toDateTimeString(),
                'final_price' => (int) $reservation->final_price,
            ])
            ->toArray();

        $tours = TourReservation::query()
            ->with([
                'tour' => fn ($query) => $query
                    ->select('id', 'title', 'origin_city_id')
                    ->with([
                        'origin_city' => fn ($cityQuery) => $cityQuery
                            ->select('id', 'name', 'province_id')
                            ->with(['province:id,name']),
                    ]),
                'passenger' => fn ($query) => $query
                    ->select('id', 'full_name', 'mobile'),
            ])
            ->where('status', 'awaiting_host')
            ->latest('created_at')
            ->limit($limit)
            ->get()
            ->map(fn (TourReservation $reservation): array => [
                'id' => $reservation->id,
                'type' => 'tour',
                'tracking_code' => $reservation->tracking_code,
                'guest_name' => $reservation->passenger?->full_name,
                'guest_mobile' => $reservation->passenger?->mobile,
                'entity' => $reservation->tour?->title,
                'province' => $reservation->tour?->origin_city?->province?->name ?? $reservation->tour?->origin_city?->name,
                'checkin' => optional($reservation->created_at)->toDateString(),
                'checkout' => optional($reservation->created_at)->toDateString(),
                'created_at' => optional($reservation->created_at)->toDateTimeString(),
                'final_price' => (int) $reservation->final_price,
            ])
            ->toArray();

        return [
            'accommodations' => $accommodations,
            'tours' => $tours,
        ];
    }

    private function resolveEntityAnalyticsConfig(string $entity): array
    {
        return match ($entity) {
            'accommodations' => [
                'builder' => Accommodation::query()->withoutGlobalScope('approved_published'),
                'date_column' => 'created_at',
                'status' => function ($query, string $status): void {
                    if ($status === 'active') {
                        $query->where('status_step', 'published');
                    } elseif ($status === 'inactive') {
                        $query->where(fn ($inner) => $inner
                            ->whereNull('status_step')
                            ->orWhere('status_step', '!=', 'published'));
                    }
                },
                'province_column' => 'province_id',
            ],
            'tours' => [
                'builder' => Tour::query(),
                'date_column' => 'created_at',
                'status' => function ($query, string $status): void {
                    if ($status === 'active') {
                        $query->whereIn('status', ['published', 1, true]);
                    } elseif ($status === 'inactive') {
                        $query->where(function ($inner): void {
                            $inner
                                ->whereNotIn('status', ['published', 1, true])
                                ->orWhereNull('status');
                        });
                    }
                },
                'province_relation' => 'origin_city',
            ],
            'travelers' => [
                'builder' => Passenger::query()->traveler(),
                'date_column' => 'created_at',
                'province_column' => 'province_id',
                'status_column' => 'state',
            ],
            'boombaan' => [
                'builder' => Passenger::query()->boombaan(),
                'date_column' => 'created_at',
                'province_column' => 'province_id',
                'status_column' => 'state',
            ],
            'tour_leaders' => [
                'builder' => Passenger::query()->tourLeader(),
                'date_column' => 'created_at',
                'province_column' => 'province_id',
                'status_column' => 'state',
            ],
            'heads' => [
                'builder' => Structure::query()->parent(),
                'date_column' => 'created_at',
            ],
            'room_types' => [
                'builder' => Room::query(),
                'date_column' => 'created_at',
            ],
            'rooms_capacity' => [
                'builder' => Room::query(),
                'date_column' => 'created_at',
                'aggregate' => 'sum',
                'value_column' => 'count',
            ],
            'installment_requests' => [
                'builder' => InstallmentRequest::query(),
                'date_column' => 'created_at',
                'status' => function ($query, string $status): void {
                    if ($status === 'active') {
                        $query->where('status', 'approved');
                    } elseif ($status === 'inactive') {
                        $query->where(fn ($inner) => $inner
                            ->whereNull('status')
                            ->orWhere('status', '!=', 'approved'));
                    }
                },
                'province_relation' => 'passenger',
            ],
            default => [
                'builder' => Accommodation::query()->withoutGlobalScope('approved_published'),
                'date_column' => 'created_at',
            ],
        };
    }

    /**
     * @param int|int[]|null $provinceIdOrIds
     */
    private function applyProvinceFilter($builder, array $config, int|array|null $provinceIdOrIds)
    {
        if ($provinceIdOrIds === null || $provinceIdOrIds === []) {
            return $builder;
        }

        $ids = is_array($provinceIdOrIds) ? $provinceIdOrIds : [$provinceIdOrIds];

        if (isset($config['province_column'])) {
            return $builder->whereIn($config['province_column'], $ids);
        }

        if (isset($config['province_relation'])) {
            return $builder->whereHas($config['province_relation'], function ($relation) use ($ids): void {
                $relation->whereIn('province_id', $ids);
            });
        }

        return $builder;
    }

    private function applyStatusFilter($builder, array $config, ?string $statusFilter)
    {
        if (!$statusFilter || $statusFilter === 'all') {
            return $builder;
        }

        if (isset($config['status']) && is_callable($config['status'])) {
            ($config['status'])($builder, $statusFilter);

            return $builder;
        }

        if (isset($config['status_column'])) {
            if ($statusFilter === 'active') {
                $builder->where($config['status_column'], 1);
            } elseif ($statusFilter === 'inactive') {
                $builder->where($config['status_column'], '!=', 1);
            }
        }

        return $builder;
    }

    private function formatIntervalLabel(Carbon $date, string $interval): string
    {
        return match ($interval) {
            'weekly' => Jalali::forge($date)->format('%d %B') . ' - ' . Jalali::forge($date->copy()->endOfWeek())->format('%d %B'),
            'yearly' => Jalali::forge($date)->format('%Y'),
            default => Jalali::forge($date)->format('%B %Y'),
        };
    }

    private function statusCounts($builder, array $statuses): array
    {
        $counts = $builder
            ->select('status', DB::raw('COUNT(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->toArray();

        return collect(array_keys($statuses))
            ->map(fn (string $status): int => (int) ($counts[$status] ?? 0))
            ->toArray();
    }

    private function totalRevenue(?array $provinceIds = null): int
    {
        $accQuery = AccommodationReservation::query()->where('status', 'paid');
        $tourQuery = TourReservation::query()->where('status', 'paid');

        if ($provinceIds !== null && $provinceIds !== []) {
            $accQuery->whereHas('accommodation', fn ($a) => $a->whereIn('province_id', $provinceIds));
            $tourQuery->whereHas('tour', fn ($t) => $t->whereHas('origin_city', fn ($c) => $c->whereIn('province_id', $provinceIds)));
        }

        return (int) (
            (float) $accQuery->sum('final_price') +
            (float) $tourQuery->sum('final_price')
        );
    }
}

