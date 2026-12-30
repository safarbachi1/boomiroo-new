<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\GiftCode;
use App\Models\GiftCodeUsage;
use App\Models\Passenger;
use App\Models\PassengerWalletTransactions;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Auth;

class GiftCodeController extends Controller
{
    /**
     * اعمال کد هدیه
     */
    public function apply(Request $request)
    {
        $request->validate([
            'code' => 'required|string|max:20'
        ]);

        // بررسی احراز هویت
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $user = auth()->guard('passengers_api')->user();
        
        if (!$user instanceof Passenger) {
            return response()->json(['error' => 'Invalid user type'], 401);
        }
        
        $code = strtoupper(trim($request->code));

        // جستجوی کد هدیه
        $giftCode = GiftCode::findByCode($code);

        if (!$giftCode) {
            return response()->json([
                'success' => false,
                'message' => 'کد هدیه یافت نشد'
            ], 422);
        }

        // بررسی اعتبار کد
        if (!$giftCode->isValid()) {
            return response()->json([
                'success' => false,
                'message' => 'کد هدیه منقضی شده یا غیرفعال است'
            ], 400);
        }

        // بررسی واجد شرایط بودن کاربر
        if (!$giftCode->isEligibleForUser($user)) {
            return response()->json([
                'success' => false,
                'message' => 'شما واجد شرایط استفاده از این کد هدیه نیستید'
            ], 403);
        }

        // بررسی استفاده قبلی
        if ($giftCode->hasBeenUsedByUser($user)) {
            return response()->json([
                'success' => false,
                'message' => 'شما قبلاً از این کد هدیه استفاده کرده‌اید'
            ], 400);
        }

        // اعمال کد هدیه
        try {
            DB::beginTransaction();

            // استفاده از کد هدیه
            if (!$giftCode->useByUser($user)) {
                throw new \Exception('خطا در استفاده از کد هدیه');
            }


            // محاسبه موجودی جدید
            $beforeWallet = $user->wallet_amount;
            $afterWallet = $beforeWallet + $giftCode->amount;

            // بروزرسانی موجودی کیف پول
            $user->wallet_amount = $afterWallet;
            $user->save();

            // ثبت تراکنش کیف پول
            PassengerWalletTransactions::create([
                'passenger_id' => $user->id,
                'before_wallet' => $beforeWallet,
                'after_wallet' => $afterWallet,
                'amount' => $giftCode->amount,
                'type' => 1, // شارژ
                'section' => 4, // شارژ کیف پول
                'state' => 3, // موفق
                'online_payment' => false,
                'description' => "شارژ از طریق کد هدیه: {$giftCode->code}",
            ]);

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'کد هدیه با موفقیت اعمال شد',
                'data' => [
                    'gift_code' => $giftCode->code,
                    'amount' => $giftCode->amount,
                    'amount_formatted' => number_format($giftCode->amount) . ' تومان',
                    'before_wallet' => $beforeWallet,
                    'after_wallet' => $afterWallet,
                    'wallet_formatted' => number_format($afterWallet) . ' تومان',
                    'used_at' => now()->format('Y-m-d H:i:s'),
                ]
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            return response()->json([
                'success' => false,
                'message' => 'خطا در اعمال کد هدیه: ' . $e->getMessage()
            ], 500);
        }
    }

    /**
     * بررسی اعتبار کد هدیه (بدون اعمال)
     */
    public function validate(Request $request)
    {
        $request->validate([
            'code' => 'required|string|max:20'
        ]);

        // بررسی احراز هویت
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $user = auth()->guard('passengers_api')->user();
        
        if (!$user instanceof Passenger) {
            return response()->json(['error' => 'Invalid user type'], 401);
        }
        
        $code = strtoupper(trim($request->code));

        // جستجوی کد هدیه
        $giftCode = GiftCode::findByCode($code);

        if (!$giftCode) {
            return response()->json([
                'valid' => false,
                'message' => 'کد هدیه یافت نشد'
            ]);
        }

        // بررسی اعتبار
        if (!$giftCode->isValid()) {
            return response()->json([
                'valid' => false,
                'message' => 'کد هدیه منقضی شده یا غیرفعال است'
            ]);
        }

        // بررسی واجد شرایط بودن
        if (!$giftCode->isEligibleForUser($user)) {
            return response()->json([
                'valid' => false,
                'message' => 'شما واجد شرایط استفاده از این کد هدیه نیستید'
            ]);
        }

        // بررسی استفاده قبلی
        if ($giftCode->hasBeenUsedByUser($user)) {
            return response()->json([
                'valid' => false,
                'message' => 'شما قبلاً از این کد هدیه استفاده کرده‌اید'
            ]);
        }

        return response()->json([
            'valid' => true,
            'message' => 'کد هدیه معتبر است',
            'data' => [
                'code' => $giftCode->code,
                'amount' => $giftCode->amount,
                'amount_formatted' => number_format($giftCode->amount) . ' ریال',
                'description' => $giftCode->description,
                'expires_at' => $giftCode->expires_at?->format('Y-m-d H:i:s'),
                'remaining_uses' => $giftCode->remaining_uses,
            ]
        ]);
    }

    /**
     * تاریخچه استفاده از کدهای هدیه کاربر
     */
    public function myUsageHistory(Request $request)
    {
        // بررسی احراز هویت
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $user = auth()->guard('passengers_api')->user();
        
        if (!$user instanceof Passenger) {
            return response()->json(['error' => 'Invalid user type'], 401);
        }

        $usages = GiftCodeUsage::where('passenger_id', $user->id)
            ->with('giftCode:id,code,description')
            ->orderBy('used_at', 'desc')
            ->paginate(15);

        $transformedUsages = $usages->getCollection()->map(function ($usage) {
            return [
                'id' => $usage->id,
                'gift_code' => $usage->giftCode->code,
                'amount' => $usage->amount,
                'amount_formatted' => number_format($usage->amount) . ' ریال',
                'description' => $usage->giftCode->description,
                'used_at' => $usage->used_at->format('Y-m-d H:i:s'),
                'used_at_persian' => verta($usage->used_at)->format('Y/m/d H:i'),
            ];
        });

        return response()->json([
            'data' => $transformedUsages,
            'pagination' => [
                'current_page' => $usages->currentPage(),
                'last_page' => $usages->lastPage(),
                'per_page' => $usages->perPage(),
                'total' => $usages->total(),
            ]
        ]);
    }

    /**
     * اطلاعات کیف پول کاربر
     */
    public function walletInfo()
    {
        // بررسی احراز هویت
        if (!auth()->guard('passengers_api')->check()) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $user = auth()->guard('passengers_api')->user();
        
        if (!$user instanceof Passenger) {
            return response()->json(['error' => 'Invalid user type'], 401);
        }

        return response()->json([
            'data' => [
                'wallet_amount' => $user->wallet_amount,
                'wallet_formatted' => number_format($user->wallet_amount) . ' ریال',
                'user_type' => $this->getUserTypeLabel($user->type),
            ]
        ]);
    }

    /**
     * تبدیل نوع کاربر به برچسب فارسی
     */
    private function getUserTypeLabel($type)
    {
        $types = [
            Passenger::TYPE_TRAVELER => 'مسافر',
            Passenger::TYPE_BOOMBAAN => 'بومبان',
            Passenger::TYPE_TOUR_LEADER => 'تور لیدر',
        ];

        return $types[$type] ?? 'نامشخص';
    }
}