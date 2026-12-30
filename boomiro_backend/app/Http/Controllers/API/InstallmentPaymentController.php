<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\InstallmentPayment;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use App\Services\Payment\PaymentGatewayFactory;
use App\Services\Payment\PaymentService;
use App\Support\StorageUrl;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

class InstallmentPaymentController extends Controller
{
    public function __construct(
        private readonly PaymentService $paymentService
    ) {
    }

    /**
     * Initiate online payment for an installment via selected gateway.
     */
    public function payWithGateway(Request $request, InstallmentPayment $installmentPayment): JsonResponse
    {
        $user = $this->authenticatedPassenger();

        if (! $user) {
            return response()->json(['ok' => false, 'message' => 'احراز هویت نامعتبر است'], 401);
        }

        if (! $this->userOwnsInstallment($user->id, $installmentPayment)) {
            return response()->json(['ok' => false, 'message' => 'دسترسی به این قسط مجاز نیست'], 403);
        }

        if ($installmentPayment->is_paid) {
            return response()->json(['ok' => false, 'message' => 'این قسط پیش‌تر پرداخت شده است'], 400);
        }

        $gateway = strtolower($request->input('gateway', config('payment.default', 'mellat')));

        if (! PaymentGatewayFactory::isGatewayAvailable($gateway)) {
            return response()->json([
                'ok' => false,
                'message' => 'درگاه پرداخت در حال حاضر فعال نیست',
                'gateway' => $gateway,
                'available_gateways' => PaymentGatewayFactory::getAvailableGateways(),
            ], 400);
        }

        $result = $this->paymentService->initiatePayment('installment', $installmentPayment->id, $gateway);

        if (! $result['success']) {
            Log::warning('Installment gateway payment initiation failed', [
                'installment_payment_id' => $installmentPayment->id,
                'gateway' => $gateway,
                'error' => $result['error'] ?? null,
                'res_code' => $result['res_code'] ?? null,
            ]);

            return response()->json([
                'ok' => false,
                'message' => $result['error'] ?? 'خطا در اتصال به درگاه پرداخت',
                'res_code' => $result['res_code'] ?? null,
            ], 500);
        }

        $installmentPayment->loadMissing([
            'request.tour.tourLeader',
            'request.accommodation.boombaan',
            'request.accommodation.rooms',
        ]);

        return response()->json([
            'ok' => true,
            'gateway' => $gateway,
            'payment_url' => $result['payment_url'],
            'ref_id' => $result['ref_id'] ?? null,
            'res_code' => $result['res_code'] ?? null,
            'reservation' => $this->formatReservationInfo($installmentPayment),
        ]);
    }

    /**
     * Pay installment amount using passenger wallet balance.
     */
    public function payWithWallet(InstallmentPayment $installmentPayment): JsonResponse
    {
        $user = $this->authenticatedPassenger();

        if (! $user) {
            return response()->json(['ok' => false, 'message' => 'احراز هویت نامعتبر است'], 401);
        }

        if (! $this->userOwnsInstallment($user->id, $installmentPayment)) {
            return response()->json(['ok' => false, 'message' => 'دسترسی به این قسط مجاز نیست'], 403);
        }

        if ($installmentPayment->is_paid) {
            return response()->json(['ok' => false, 'message' => 'این قسط پیش‌تر پرداخت شده است'], 400);
        }

        $amount = (int) $installmentPayment->amount;

        if ($amount <= 0) {
            return response()->json(['ok' => false, 'message' => 'مبلغ قسط معتبر نیست'], 400);
        }

        if ($user->wallet_amount < $amount) {
            return response()->json(['ok' => false, 'message' => 'موجودی کیف پول کافی نیست'], 400);
        }

        DB::beginTransaction();

        try {
            $beforeWallet = $user->wallet_amount;
            $user->wallet_amount -= $amount;
            $user->save();

            PassengerWalletTransactions::create([
                'reservation_id' => $installmentPayment->request?->reservation_id,
                'before_wallet' => $beforeWallet,
                'after_wallet' => $user->wallet_amount,
                'amount' => $amount,
                'type' => 2,
                'section' => 5,
                'passenger_id' => $user->id,
                'state' => 3,
                'online_payment' => 0,
                'description' => sprintf('پرداخت قسط شماره %s', $installmentPayment->installment_number),
                'passenger_wallet_transactionable_id' => $installmentPayment->id,
                'passenger_wallet_transactionable_type' => InstallmentPayment::class,
            ]);

            $installmentPayment->update([
                'is_paid' => true,
                'paid_at' => now(),
            ]);

            DB::commit();

            $installmentPayment->loadMissing([
                'request.tour.tourLeader',
                'request.accommodation.boombaan',
                'request.accommodation.rooms',
            ]);

            return response()->json([
                'ok' => true,
                'message' => 'قسط با موفقیت از طریق کیف پول پرداخت شد',
                'wallet_balance' => $user->wallet_amount,
                'reservation' => $this->formatReservationInfo($installmentPayment),
            ]);
        } catch (\Throwable $exception) {
            DB::rollBack();

            Log::error('Installment wallet payment failed', [
                'installment_payment_id' => $installmentPayment->id,
                'passenger_id' => $user->id,
                'exception' => $exception->getMessage(),
            ]);

            return response()->json([
                'ok' => false,
                'message' => 'خطا در پرداخت قسط از کیف پول',
            ], 500);
        }
    }

    /**
     * @return array<string, mixed>|null
     */
    private function formatReservationInfo(InstallmentPayment $installmentPayment): ?array
    {
        $installmentRequest = $installmentPayment->request;

        if (! $installmentRequest) {
            return null;
        }

        if ($installmentRequest->tour_id) {
            $tour = $installmentRequest->tour;
            $tourLeader = $tour?->tourLeader
                ?? ($tour?->tour_leader_id
                    ? Passenger::query()->find($tour->tour_leader_id)
                    : null);

            return [
                'id' => $tour?->id,
                'type' => 'tour',
                'title' => $tour?->title,
                'name' => $tour?->title,
                'tour_leader' => $tourLeader?->full_name,
                'organizer_name' => $tourLeader?->full_name,
                'main_images' => StorageUrl::public($tour?->main_images),
                'main_image' => StorageUrl::public($tour?->main_images),
            ];
        }

        if ($installmentRequest->accommodation_id) {
            $accommodation = $installmentRequest->accommodation;
            $room = $accommodation?->rooms?->first();
            $boombaan = $accommodation?->boombaan
                ?? ($accommodation?->boombaan_id
                    ? Passenger::query()->find($accommodation->boombaan_id)
                    : null);

            return [
                'id' => $accommodation?->id,
                'type' => 'accommodation',
                'title' => $accommodation?->name,
                'name' => $accommodation?->name,
                'accommodation_name' => $accommodation?->name,
                'room_name' => $room?->name,
                'boombaan' => $boombaan?->full_name,
                'organizer_name' => $boombaan?->full_name,
                'main_images' => StorageUrl::public($accommodation?->main_images),
                'main_image' => StorageUrl::public($accommodation?->main_images),
            ];
        }

        return null;
    }

    private function userOwnsInstallment(int $passengerId, InstallmentPayment $installmentPayment): bool
    {
        return (int) ($installmentPayment->request?->passenger_id) === $passengerId;
    }

    private function authenticatedPassenger(): ?Passenger
    {
        $user = auth()->guard('passengers_api')->user();

        return $user instanceof Passenger ? $user : null;
    }
}
