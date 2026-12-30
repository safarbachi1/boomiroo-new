<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Http\Resources\FinancialTransactionResource;
use App\Models\PassengerWalletTransactions;
use App\Models\AccommodationReservation;
use App\Models\TourReservation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;

class FinancialController extends Controller
{
    /**
     * Get financial dashboard for BoomBan users
     */
    public function boombaanDashboard(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        
        if (!$user || !in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN])) {
            return response()->json(['error' => 'Access denied. Only BoomBan users can access this endpoint.'], 403);
        }

        $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
        
        if ($accommodationIds->isEmpty()) {
            return response()->json([
                'summary' => $this->getEmptySummary(),
                'transactions' => [],
                'message' => 'No accommodations found for this BoomBan user'
            ]);
        }

        $reservationIds = AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->pluck('id');
        
        $summary = $this->getFinancialSummary($reservationIds, 'accommodation');
        $transactions = $this->getFinancialTransactions($reservationIds, $request);

        return response()->json([
            'summary' => $summary,
            'transactions' => FinancialTransactionResource::collection($transactions),
            'user_type' => 'boombaan'
        ]);
    }

    /**
     * Get financial dashboard for TourLeader users
     */
    public function tourLeaderDashboard(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        
        if (!$user || !in_array($user->type, [\App\Models\Passenger::TYPE_TOUR_LEADER, \App\Models\Passenger::TYPE_ADMIN])) {
            return response()->json(['error' => 'Access denied. Only TourLeader users can access this endpoint.'], 403);
        }

        $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
        
        if ($tourIds->isEmpty()) {
            return response()->json([
                'summary' => $this->getEmptySummary(),
                'transactions' => [],
                'message' => 'No tours found for this TourLeader user'
            ]);
        }

        $reservationIds = TourReservation::whereIn('tour_id', $tourIds)->pluck('id');
        
         $summary = $this->getFinancialSummary($reservationIds->toArray(), 'tour');
        $transactions = $this->getFinancialTransactions($reservationIds->toArray(), $request);

        return response()->json([
            'summary' => $summary,
            'transactions' => FinancialTransactionResource::collection($transactions),
            'user_type' => 'tour_leader'
        ]);
    }

    /**
     * Get detailed financial transactions
     */
    public function getTransactions(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        
        if (!$user || (!in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN]) && !in_array($user->type, [\App\Models\Passenger::TYPE_TOUR_LEADER, \App\Models\Passenger::TYPE_ADMIN]))) {
            return response()->json(['error' => 'Access denied.'], 403);
        }

        $reservationIds = $this->getUserReservationIds($user);
        $transactions = $this->getFinancialTransactions($reservationIds, $request);

        return response()->json([
            'transactions' => FinancialTransactionResource::collection($transactions),
            'pagination' => [
                'current_page' => $transactions->currentPage(),
                'last_page' => $transactions->lastPage(),
                'per_page' => $transactions->perPage(),
                'total' => $transactions->total(),
            ]
        ]);
    }

    /**
     * Get financial summary with filters
     */
    public function getSummary(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        
        if (!$user || (!in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN]) && !in_array($user->type, [\App\Models\Passenger::TYPE_TOUR_LEADER, \App\Models\Passenger::TYPE_ADMIN]))) {
            return response()->json(['error' => 'Access denied.'], 403);
        }

        $reservationIds = $this->getUserReservationIds($user);
        $reservationType = in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN]) ? 'accommodation' : 'tour';
        
        $summary = $this->getFinancialSummary($reservationIds, $reservationType, $request);

        return response()->json($summary);
    }

    /**
     * Get income and blocked amounts
     */
    public function getIncomeAndBlocked(Request $request)
    {
        $user = auth()->guard('passengers_api')->user();
        
        if (!$user || (!in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN]) && !in_array($user->type, [\App\Models\Passenger::TYPE_TOUR_LEADER, \App\Models\Passenger::TYPE_ADMIN]))) {
            return response()->json(['error' => 'Access denied.'], 403);
        }

        $reservationIds = $this->getUserReservationIds($user);
        $reservationType = in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN]) ? 'accommodation' : 'tour';
        
        $income = $this->calculateIncome($reservationIds, $reservationType);
        $blocked = $this->calculateBlockedAmount($reservationIds, $reservationType);

        return response()->json([
            'total_income' => $income,
            'blocked_amount' => $blocked,
            'available_amount' => $income - $blocked,
            'currency' => 'تومان'
        ]);
    }

    /**
     * Get user reservation IDs based on their role
     */
    private function getUserReservationIds($user): array
    {
        if (in_array($user->type, [\App\Models\Passenger::TYPE_BOOMBAAN, \App\Models\Passenger::TYPE_ADMIN])) {
            $accommodationIds = \App\Models\Accommodation::where('boombaan_id', $user->id)->pluck('id');
            return AccommodationReservation::whereIn('accommodation_id', $accommodationIds)->pluck('id')->toArray();
        } elseif (in_array($user->type, [\App\Models\Passenger::TYPE_TOUR_LEADER, \App\Models\Passenger::TYPE_ADMIN])) {
            $tourIds = \App\Models\Tour::where('tour_leader_id', $user->id)->pluck('id');
            return TourReservation::whereIn('tour_id', $tourIds)->pluck('id')->toArray();
        }
        
        return [];
    }

    /**
     * Get financial summary
     */
    private function getFinancialSummary(array $reservationIds, string $reservationType, ?Request $request = null): array
    {
        if (empty($reservationIds)) {
            return $this->getEmptySummary();
        }

        $dateFilter = $this->getDateFilter($request);
        
        // Total income from paid reservations
        $totalIncome = $this->calculateIncome($reservationIds, $reservationType, $dateFilter);
        
        // Total blocked amount (pending reservations)
        $blockedAmount = $this->calculateBlockedAmount($reservationIds, $reservationType, $dateFilter);
        
        // Transaction counts
        $transactionCounts = $this->getTransactionCounts($reservationIds, $dateFilter);
        
        // Recent transactions summary
        $recentTransactions = $this->getRecentTransactionsSummary($reservationIds, $dateFilter);

        return [
            'total_income' => $totalIncome,
            'blocked_amount' => $blockedAmount,
            'available_amount' => $totalIncome - $blockedAmount,
            'transaction_counts' => $transactionCounts,
            'recent_summary' => $recentTransactions,
            'currency' => 'تومان',
            'period' => $dateFilter ? $dateFilter['label'] : 'همه زمان‌ها'
        ];
    }

    /**
     * Get financial transactions with pagination
     */
    private function getFinancialTransactions(array $reservationIds, Request $request)
    {
        if (empty($reservationIds)) {
            return collect();
        }

        $perPage = $request->input('per_page', 15);
        $dateFilter = $this->getDateFilter($request);
        $typeFilter = $request->input('type'); // 1 = شارژ, 2 = کسر
        $sectionFilter = $request->input('section');

        $query = PassengerWalletTransactions::whereIn('reservation_id', $reservationIds)
            ->with(['passenger:id,full_name', 'reservationable'])
            ->orderBy('created_at', 'desc');

        // Apply date filter
        if ($dateFilter) {
            $query->whereBetween('created_at', [$dateFilter['start'], $dateFilter['end']]);
        }

        // Apply type filter
        if ($typeFilter) {
            $query->where('type', $typeFilter);
        }

        // Apply section filter
        if ($sectionFilter) {
            $query->where('section', $sectionFilter);
        }

        return $query->paginate($perPage);
    }

    /**
     * Calculate total income
     */
    private function calculateIncome(array $reservationIds, string $reservationType, ?array $dateFilter = null): float
    {
        $query = PassengerWalletTransactions::whereIn('reservation_id', $reservationIds)
            ->where('type', 1) // شارژ
            ->where('state', 3); // پرداخت موفق

        if ($dateFilter) {
            $query->whereBetween('created_at', [$dateFilter['start'], $dateFilter['end']]);
        }

        return $query->sum('amount') ?? 0;
    }

    /**
     * Calculate blocked amount
     */
    private function calculateBlockedAmount(array $reservationIds, string $reservationType, ?array $dateFilter = null): float
    {
        $query = PassengerWalletTransactions::whereIn('reservation_id', $reservationIds)
            ->where('type', 1) // شارژ
            ->whereIn('state', [1, 2]); // ثبت اولیه, ورود به درگاه پرداخت

        if ($dateFilter) {
            $query->whereBetween('created_at', [$dateFilter['start'], $dateFilter['end']]);
        }

        return $query->sum('amount') ?? 0;
    }

    /**
     * Get transaction counts by type and section
     */
    private function getTransactionCounts(array $reservationIds, ?array $dateFilter = null): array
    {
        $query = PassengerWalletTransactions::whereIn('reservation_id', $reservationIds);

        if ($dateFilter) {
            $query->whereBetween('created_at', [$dateFilter['start'], $dateFilter['end']]);
        }

        $counts = $query->selectRaw('type, section, state, COUNT(*) as count')
            ->groupBy('type', 'section', 'state')
            ->get();

        return [
            'by_type' => [
                'charge' => $counts->where('type', 1)->sum('count'),
                'deduction' => $counts->where('type', 2)->sum('count'),
            ],
            'by_section' => [
                'accommodation_reservation' => $counts->where('section', 1)->sum('count'),
                'tour_reservation' => $counts->where('section', 2)->sum('count'),
                'panel_charge' => $counts->where('section', 3)->sum('count'),
                'wallet_charge' => $counts->where('section', 4)->sum('count'),
                'installment_payment' => $counts->where('section', 5)->sum('count'),
            ],
            'by_state' => [
                'initial' => $counts->where('state', 1)->sum('count'),
                'gateway' => $counts->where('state', 2)->sum('count'),
                'successful' => $counts->where('state', 3)->sum('count'),
            ]
        ];
    }

    /**
     * Get recent transactions summary
     */
    private function getRecentTransactionsSummary(array $reservationIds, ?array $dateFilter = null): array
    {
        $query = PassengerWalletTransactions::whereIn('reservation_id', $reservationIds)
            ->orderBy('created_at', 'desc')
            ->limit(5);

        if ($dateFilter) {
            $query->whereBetween('created_at', [$dateFilter['start'], $dateFilter['end']]);
        }

        $recent = $query->get();

        return [
            'count' => $recent->count(),
            'total_amount' => $recent->sum('amount'),
            'transactions' => $recent->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'amount' => $transaction->amount,
                    'type' => $transaction->type,
                    'type_label' => PassengerWalletTransactions::TYPES[$transaction->type] ?? 'نامشخص',
                    'section' => $transaction->section,
                    'section_label' => PassengerWalletTransactions::SECTIONS[$transaction->section] ?? 'نامشخص',
                    'state' => $transaction->state,
                    'state_label' => PassengerWalletTransactions::STATES[$transaction->state] ?? 'نامشخص',
                    'created_at' => $transaction->created_at,
                    'created_at_shamsi' => $transaction->created_at ? \Ariaieboy\Jalali\Jalali::fromDateTime($transaction->created_at)->format('%Y/%m/%d %H:%M') : null,
                    'description' => $transaction->description,
                ];
            })
        ];
    }

    /**
     * Get date filter from request
     */
    private function getDateFilter(?Request $request): ?array
    {
        if (!$request) {
            return null;
        }

        $period = $request->input('period', 'all');
        
        return match ($period) {
            'today' => [
                'start' => Carbon::today(),
                'end' => Carbon::today()->endOfDay(),
                'label' => 'امروز'
            ],
            'week' => [
                'start' => Carbon::now()->startOfWeek(),
                'end' => Carbon::now()->endOfWeek(),
                'label' => 'این هفته'
            ],
            'month' => [
                'start' => Carbon::now()->startOfMonth(),
                'end' => Carbon::now()->endOfMonth(),
                'label' => 'این ماه'
            ],
            'year' => [
                'start' => Carbon::now()->startOfYear(),
                'end' => Carbon::now()->endOfYear(),
                'label' => 'امسال'
            ],
            'custom' => [
                'start' => Carbon::parse($request->input('start_date')),
                'end' => Carbon::parse($request->input('end_date')),
                'label' => 'دوره سفارشی'
            ],
            default => null
        };
    }

    /**
     * Get empty summary for users with no data
     */
    private function getEmptySummary(): array
    {
        return [
            'total_income' => 0,
            'blocked_amount' => 0,
            'available_amount' => 0,
            'transaction_counts' => [
                'by_type' => ['charge' => 0, 'deduction' => 0],
                'by_section' => [
                    'accommodation_reservation' => 0,
                    'tour_reservation' => 0,
                    'panel_charge' => 0,
                    'wallet_charge' => 0,
                    'installment_payment' => 0,
                ],
                'by_state' => ['initial' => 0, 'gateway' => 0, 'successful' => 0]
            ],
            'recent_summary' => [
                'count' => 0,
                'total_amount' => 0,
                'transactions' => []
            ],
            'currency' => 'تومان',
            'period' => 'همه زمان‌ها'
        ];
    }
}
