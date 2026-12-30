<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions as ModelsPassengerWalletTransactions;
use App\Models\ReservationOnlinePayment as ModelsReservationOnlinePayment;
use App\Services\Payment\PaymentGatewayFactory;
use App\Services\Payment\PaymentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class PaymentController extends Controller
{
    protected string $defaultGateway;

    protected array $legacyGateways = [];

    public function __construct(
        private readonly PaymentService $paymentService
    ) {
        $this->defaultGateway = config('payment.default', 'mellat');
    }

    function wallet_charge($amount, $gateway = null): \Illuminate\Http\JsonResponse
    {
        // Get authenticated passenger
        $passenger = auth()->guard('passengers_api')->user();

        if (! $passenger) {
            return response()->json(['ok' => false, 'message' => 'کاربر یافت نشد - لطفاً ابتدا لاگین کنید'], 401);
        }

        $amount = (int) $amount;

        if ($amount <= 0) {
            return response()->json(['ok' => false, 'message' => 'مبلغ باید بیشتر از صفر باشد'], 400);
        }

        $transaction = ModelsPassengerWalletTransactions::create([
            'before_wallet' => $passenger->wallet_amount,
            'after_wallet' => intVal($passenger->wallet_amount) + $amount,
            'amount' => $amount,
            'type' => 1, // شارژ
            'online_payment' => 1,
            'state' => 1, // ثبت اولیه
            'section' => 4, // شارژ کیف پول
            'passenger_id' => $passenger->id
        ]);

        if ($transaction) {
            $newGatewayDrivers = ['mellat', 'sadad', 'sep'];

            // Use new payment service for supported gateways
            if (in_array($gateway ?? $this->defaultGateway, $newGatewayDrivers, true)) {
                if (! PaymentGatewayFactory::isGatewayAvailable($gateway ?? $this->defaultGateway)) {
                    return response()->json(['ok' => false, 'message' => 'درگاه پرداخت فعلاً فعال نیست'], 400);
                }

                $result = $this->paymentService->initiatePayment('wallet', $transaction->id, $gateway ?? $this->defaultGateway);

                if ($result['success']) {
                    $paymentUrl = $result['payment_url'];

                    if (($gateway ?? $this->defaultGateway) === 'mellat') {
                        $paymentUrl .= '?RefId=' . $result['ref_id'];
                    }


                    return response()->json([
                        'ok' => true,
                        'gateway' =>     $gateway ?? $this->defaultGateway,
                        'payment_url' => $paymentUrl,
                        'ref_id' => $result['ref_id'],
                    ]);
                }

                return response()->json([
                    'ok' => false,
                    'message' => $result['error'] ?? 'خطا در اتصال به درگاه پرداخت',
                    'res_code' => $result['res_code'] ?? null,
                ], 500);
            }

            return response()->json([
                'ok' => true,
                'payment_url' => route('redirect_to_payment', [
                    'type' => 'wallet',
                    'id' => $transaction->id,
                    'gateway' => $this->defaultGateway
                ])
            ]);
        }

        return response()->json(['ok' => false, 'message' => 'خطا در ایجاد تراکنش'], 400);
    }

    function redirect_to_payment($type, $id, $gateway = null): \Illuminate\Http\RedirectResponse|\Illuminate\Http\JsonResponse
    {
        $gateway = $gateway ?? $this->defaultGateway;

        $newGatewayDrivers = ['mellat', 'sadad', 'sep'];

        // Validate gateway
        if (in_array($gateway, $newGatewayDrivers, true)) {
            if (! PaymentGatewayFactory::isGatewayAvailable($gateway)) {
                return response()->json(['message' => 'درگاه پرداخت فعال نیست'], 400);
            }

            // Use new payment service for Mellat
            $result = $this->paymentService->initiatePayment($type, (int) $id, $gateway);

            if (! $result['success']) {
                return response()->json(['message' => $result['error'] ?? 'خطا در اتصال به درگاه پرداخت'], 500);
            }

            // Redirect to payment URL with RefId
            $paymentUrl = $result['payment_url'];

            if ($gateway === 'mellat') {
                $paymentUrl .= '?RefId=' . $result['ref_id'];
            }

            return redirect($paymentUrl);
        }

        // Legacy gateways (Parsian, Sadad)
        if (! isset($this->legacyGateways[$gateway]) || ! class_exists($this->legacyGateways[$gateway])) {
            return response()->json(['message' => 'درگاه پرداخت نامعتبر است'], 400);
        }

        $types = [
            'accommodation' => 'App\Models\AccommodationReservation',
            'hotel' => 'App\Models\UnorganizedResidenceReservation',
            'tour' => 'App\Models\TourReservation',
            'flight' => 'App\Models\FlightReservation',
            'bus' => 'App\Models\BusReservation',
            'food' => 'App\Models\FoodReservation',
            'wallet' => 'App\Models\PassengerWalletTransactions',
        ];

        if (! isset($type) || ! isset($id) || ! isset($types[$type]) || ! class_exists($types[$type])) {
            return response()->json(['message' => 'درخواست نامعتبر است'], 400);
        }

        $query = $types[$type]::where('id', $id)->first();
        if (! $query) {
            abort(404);
        }

        $passenger = Passenger::find($query->passenger_id);

        if ($type != 'wallet' && (! isset($query->final_price) || $query->payment_type != 1 || $query->status === 'paid')) {
            return response()->json(['message' => 'درخواست نامعتبر'], 403);
        }

        $amount = $type != 'wallet' ? $query->final_price : $query->amount;

        $reservation_online_payment = ModelsReservationOnlinePayment::firstOrCreate(
            [
                'reservationable_id' => $id,
                'reservationable_type' => $types[$type]
            ],
            [
                'state' => 1,
                'gateway' => $gateway,
                'reservationable_id' => $id,
                'reservationable_type' => $types[$type],
                'amount' => $amount
            ]
        );

        $paymentService = new $this->legacyGateways[$gateway]();

        if ($gateway === 'parsian') {
            $token = $paymentService->sendSalerequest(
                $reservation_online_payment->id,
                $amount,
                route('payment_callback')
            );
            if ($token) {
                return redirect('https://pec.shaparak.ir/NewIPGServices/Sale/SaleService.asmx?token=' . $token);
            }
        }

        return response()->json(['message' => 'خطا در اتصال به درگاه پرداخت'], 500);
    }

    function payment_callback(Request $request): \Illuminate\Http\RedirectResponse
    {
        Log::info('Payment callback received', [
            'request_data' => $request->all(),
            'method' => $request->method(),
            'url' => $request->fullUrl(),
        ]);
        // Handle Mellat gateway callback
        if ($request->has('RefId') || $request->has('refId')) {
            $refId = $request->input('RefId') ?? $request->input('refId');
            $resCode = $request->input('ResCode') ?? $request->input('resCode');
            $saleOrderId = $request->input('SaleOrderId') ?? $request->input('saleOrderId');
            $saleReferenceId = $request->input('SaleReferenceId') ?? $request->input('saleReferenceId');

            // Log callback request for debugging
            Log::info('Payment callback received', [
                'ref_id' => $refId,
                'res_code' => $resCode,
                'sale_order_id' => $saleOrderId,
                'sale_reference_id' => $saleReferenceId,
                'all_params' => $request->all(),
                'method' => $request->method(),
                'url' => $request->fullUrl(),
            ]);

            $payment = ModelsReservationOnlinePayment::where('ref_id', $refId)
                ->orWhere('authority', $refId)
                ->first();

            if (! $payment) {
                Log::error('Payment callback: Payment not found', [
                    'ref_id' => $refId,
                    'request_data' => $request->all(),
                ]);

                $frontendUrl = 'https://boomiro.com';
                return redirect($frontendUrl . '/payment/failed');
            }

            Log::info('Payment found, processing callback', [
                'payment_id' => $payment->id,
                'payment_state' => $payment->state,
                'payment_verify' => $payment->verify,
                'payment_gateway' => $payment->gateway,
            ]);

            // Handle callback using PaymentService
            $callbackResult = $this->paymentService->handleCallback([
                'RefId' => $refId,
                'ResCode' => $resCode,
                'saleOrderId' => $saleOrderId,
                'SaleOrderId' => $saleOrderId,
                'SaleReferenceId' => $saleReferenceId,
                'saleReferenceId' => $saleReferenceId,
                'gateway' => $payment->gateway ?? 'mellat',
            ]);

            Log::info('Payment callback result', [
                'payment_id' => $payment->id,
                'success' => $callbackResult['success'] ?? false,
                'error' => $callbackResult['error'] ?? null,
            ]);

            return $this->finalizeCallback($payment->refresh(), $callbackResult, $refId);
        }

        // --- SEP Gateway ---
        if ($request->has('RefNum')) {
            $refNum = $request->input('RefNum');
            $resNum = $request->input('ResNum');
            $status = $request->input('Status');
            $state = $request->input('State');

            Log::info('SEP payment callback received', compact('refNum', 'resNum', 'status', 'state'));

            $payment = ModelsReservationOnlinePayment::where(function ($query) use ($resNum, $refNum) {
                $query->where('sale_order_id', $resNum)
                    ->orWhere('ref_id', $refNum)
                    ->orWhere('authority', $refNum);
            })->first();

            if (! $payment) {
                Log::error('SEP callback: Payment not found', [
                    'refNum' => $refNum,
                    'resNum' => $resNum,
                    'request_data' => $request->all(),
                ]);
                $frontendUrl = 'https://boomiro.com';
                return redirect($frontendUrl . '/payment/failed');
            }

            $callbackResult = $this->paymentService->handleCallback(array_merge($request->all(), [
                'RefNum' => $refNum,
                'ResNum' => $resNum,
                'gateway' => $payment->gateway ?? 'sep',
            ]));

            return $this->finalizeCallback($payment, $callbackResult, $refNum);
        }


        if ($request->has('Token') || $request->has('token')) {
            $token = $request->input('Token') ?? $request->input('token');

            Log::info('Sadad payment callback received', [
                'token' => $token,
                'request_data' => $request->all(),
            ]);

            // سعی کن با ref_id یا authority پیدا کنی، و اگر پیدا نشد یک fallback با sale_order_id هم داشته باش
            $payment = ModelsReservationOnlinePayment::where('ref_id', $token)
                ->orWhere('authority', $token)
                ->first();

            // fallback: اگر توکن را بصورت token فرستاده‌اند ولی رکورد با ref_id ذخیره نشده،
            // گاهی در جدول فقط sale_order_id ثبت شده؛ پس با sale_order_id هم چک کن:
            if (! $payment && $request->filled('OrderId')) {
                $payment = ModelsReservationOnlinePayment::where('sale_order_id', $request->input('OrderId'))->first();
            }

            if (! $payment) {
                Log::error('Payment callback: Payment not found for token', [
                    'token' => $token,
                    'request_data' => $request->all(),
                ]);

                $frontendUrl = 'https://boomiro.com';

                return redirect($frontendUrl . '/payment/failed');
            }

            // تضمین کن که توکن واقعی ذخیره شده (اولویت به ref_id - این توکن اصلی است)
            if (! empty($token)) {
                // ذخیره توکن واقعی در ref_id (این همان توکن اصلی است که برای verify نیاز داریم)
                $payment->ref_id = $token;
                $payment->authority = $token;
                // sale_reference_id می‌تواند کوتاه باشد - این OK است
                // اما برای verify باید از ref_id استفاده کنیم
                if (empty($payment->sale_reference_id)) {
                    // اگر sale_reference_id خالی است، می‌توانیم SystemTraceNo یا مقدار کوتاه را ذخیره کنیم
                    $payment->sale_reference_id = $request->input('SystemTraceNo') ?? $payment->sale_reference_id;
                }
                $payment->save();

                Log::info('Saved Sadad token to payment', [
                    'payment_id' => $payment->id,
                    'ref_id' => $payment->ref_id,
                    'ref_id_length' => strlen($payment->ref_id),
                    'sale_reference_id' => $payment->sale_reference_id,
                ]);
            }

            $callbackData = $request->all();
            // set both keys so handleCallback sees them
            $callbackData['Token'] = $token;
            $callbackData['token'] = $token;
            $callbackData['RefId'] = $callbackData['RefId'] ?? $token;
            $callbackData['gateway'] = $payment->gateway ?? 'sadad';

            $callbackResult = $this->paymentService->handleCallback($callbackData);

            return $this->finalizeCallback($payment, $callbackResult, $token);
        }

        abort(404);
    }

    private function finalizeCallback(ModelsReservationOnlinePayment $payment, array $callbackResult, ?string $identifier = null): \Illuminate\Http\RedirectResponse
    {
        $frontendUrl = 'https://boomiro.com';

        // اگر identifier null باشد، یعنی کاربر انصراف داده است
        if ($identifier === null) {
            Log::info('Payment cancelled by user', [
                'payment_id' => $payment->id,
                'payment_state' => $payment->state,
            ]);

            return redirect($frontendUrl . '/payment/failed');
        }

        Log::info('Finalizing callback', [
            'payment_id' => $payment->id,
            'callback_success' => $callbackResult['success'] ?? false,
            'callback_error' => $callbackResult['error'] ?? null,
            'payment_state' => $payment->state,
            'payment_verify' => $payment->verify,
        ]);

        if ($callbackResult['success']) {
            $payment = $callbackResult['payment']->refresh();

            if (config('payment.settings.auto_settle', false)) {
                $settleResult = $this->paymentService->settlePayment($payment);
                if (! $settleResult['success']) {
                    Log::warning('Payment settlement failed', [
                        'payment_id' => $payment->id,
                        'error' => $settleResult['error'] ?? 'Unknown error',
                    ]);
                }
            }

            $reservation = $payment->reservationable;
            $redirectUrl = $frontendUrl . '/payment/success';

            Log::info('Payment callback: Getting reservation', [
                'payment_id' => $payment->id,
                'reservationable_type' => $payment->reservationable_type,
                'reservationable_id' => $payment->reservationable_id,
                'reservation' => $reservation ? get_class($reservation) : null,
            ]);

            if ($reservation) {
                $type = match (get_class($reservation)) {
                    'App\Models\AccommodationReservation' => 'accommodations',
                    'App\Models\TourReservation' => 'tours',
                    'App\Models\PassengerWalletTransactions' => 'wallet',
                    default => null,
                };

                if ($type === 'wallet') {
                    $redirectUrl = $frontendUrl . '/payment/success';
                } elseif ($type) {
                    $redirectUrl = $frontendUrl . "/{$type}/{$payment->reservationable_id}/confirm?res_code={$reservation->id}";
                }
            }

            Log::info('Payment callback success', [
                'payment_id' => $payment->id,
                'ref_id' => $identifier,
                'redirect_url' => $redirectUrl,
                'reservation_type' => $type ?? null,
            ]);

            return redirect($redirectUrl);
        }

        Log::error('Payment callback failed', [
            'payment_id' => $payment->id ?? null,
            'ref_id' => $identifier,
            'error' => $callbackResult['error'] ?? 'Unknown error',
            'callback_result' => $callbackResult,
            'payment_state' => $payment->state ?? null,
        ]);

        return redirect($frontendUrl . '/payment/failed');
    }
}
