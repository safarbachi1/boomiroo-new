<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Passenger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class forgetPasswordController extends Controller
{
    public function forgot_password_step1(Request $request)
    {
        $mobile = $request->mobile;

        if (!$mobile) {
            return response()->json(["response" => 202, "description" => "has errors", "errors" => ["mobile" => ["شماره همراه الزامی ست."]]], 202);
        }

        if (!preg_match("/^09[0-9]{9}$/", $mobile)) {
            return response()->json(["response" => 202, "errors" => ["mobile" => ["شماره همراه نامعتبر است."]]], 202);
        }

        $passenger = Passenger::where("mobile", $mobile)->first();
        if (!$passenger) {
            return response()->json(["response" => 202, "errors" => ["mobile" => ["شماره همراه در سامانه ثبت نشده"]]], 202);
        }

        $code = '14045';
        cache()->put('otp_' . $mobile, $code, now()->addMinutes(3));

        // فقط لاگ، یا اینجا می‌تونی SMS ارسال کنی
        logger("OTP for $mobile: $code");

        return response()->json(["response" => 200, "description" => "کد ارسال شد"], 200);
    }
    public function forgot_password_step2(Request $request)
    {
        $mobile = $request->mobile;
        $code = $request->code;
        $errors = [];

        if (!$mobile) {
            $errors["mobile"][] = "شماره همراه الزامی ست.";
        }

        if (!preg_match("/^09[0-9]{9}$/", $mobile)) {
            $errors["mobile"][] = "شماره همراه نامعتبر است.";
        }

        if (!$code) {
            $errors["code"][] = "کد ۴ رقمی الزامی ست.";
        }

        if ($errors) {
            return response()->json(["response" => 400, "errors" => $errors], 400);
        }

        $cachedCode = cache()->get('otp_' . $mobile);

        if (!$cachedCode) {
            return response()->json(["response" => 400, "errors" => ["code" => ["کد تایید منقضی شده است."]]], 400);
        }

        if ($cachedCode != $code) {
            return response()->json(["response" => 400, "errors" => ["code" => ["کد تایید اشتباه است."]]], 400);
        }

        return response()->json(["response" => 200, "description" => "کد تایید شد."], 200);
    }
    public function forgot_password_step3(Request $request)
    {
        $mobile = $request->mobile;
        $code = $request->code;
        $newPassword = $request->new_password;
        $passwordConfirm = $request->password_confirm;

        $errors = [];

        if (!$mobile) {
            $errors["mobile"][] = "شماره همراه الزامی ست.";
        }

        if (!preg_match("/^09[0-9]{9}$/", $mobile)) {
            $errors["mobile"][] = "شماره همراه نامعتبر است.";
        }

        if (!$code) {
            $errors["code"][] = "کد 5 رقمی الزامی ست.";
        }

        if (!$newPassword || !$passwordConfirm) {
            $errors["password"][] = "رمز عبور و تکرار آن الزامی ست.";
        }

        if ($newPassword !== $passwordConfirm) {
            $errors["password"][] = "رمز عبور و تکرار آن تطابق ندارند.";
        }

        if (strlen($newPassword) < 6) {
            $errors["password"][] = "رمز عبور باید حداقل 6 رقم باشد.";
        }

        if ($errors) {
            return response()->json(["response" => 400, "errors" => $errors], 400);
        }

        $cachedCode = cache()->get('otp_' . $mobile);

        if (!$cachedCode || $cachedCode != $code) {
            return response()->json(["response" => 400, "errors" => ["code" => ["کد نامعتبر یا منقضی شده است."]]], 400);
        }

        $passenger = Passenger::where("mobile", $mobile)->first();
        if (!$passenger) {
            return response()->json(["response" => 400, "errors" => ["mobile" => ["کاربر یافت نشد."]]], 400);
        }

        $passenger->password = Hash::make($newPassword);
        $passenger->save();

        cache()->forget('otp_' . $mobile);

        $token = $passenger->createToken('auth_token')->plainTextToken;

        return response()->json([
            "response" => 200,
            "description" => "رمز با موفقیت تغییر کرد و کاربر وارد شد.",
            "token" => $token,
            "user" => $passenger,
        ], 200);
    }
}
