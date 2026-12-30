'use server';
import http from '@/app/api/axiosInstance';
import { convertPhoneToEnglish } from '@/lib/client/convertors';

export const sendOtp = async mobile => {
  try {
    const englishMobile = convertPhoneToEnglish(mobile);

    const response = await http({
      url: '/auth/send-otp',
      method: 'POST',
      data: { mobile: englishMobile },
    });

    return { otpRes: response.data };
  } catch (err) {
    console.log('Error sending OTP :', err);
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در ارسال کد تایید';

    return { otpErr: errObj };
  }
};

export const sendCheckMobile = async mobile => {
  try {
    const englishMobile = convertPhoneToEnglish(mobile);
    
    const response = await http({
      url: '/auth/check-mobile',
      method: 'POST',
      data: { mobile: englishMobile },
    });
    if (response.data) {
      return { checkRes: response.data };
    }
  } catch (err) {
    console.log('Error Checking Mobile :', err);
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در بررسی شماره موبایل';

    return { checkErr: errObj };
  }
};

export const sendVerifyOtp = async (mobile, otp) => {
  try {
    const englishMobile = convertPhoneToEnglish(mobile);
    
    const response = await http({
      url: '/auth/verify-otp',
      method: 'POST',
      data: { mobile: englishMobile, otp },
    });
    if (response.data) {
      return { verifyRes: response.data };
    }
  } catch (err) {
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در تایید کد';

    console.log('Error verifing otp :', err);
    return { verifyErr: errObj };
  }
};
export const sendLogin = async (mobile, password) => {
  try {
    const englishMobile = convertPhoneToEnglish(mobile);
    
    const response = await http({
      url: '/auth/login',
      method: 'POST',
      data: { mobile: englishMobile, password },
    });
    if (response.data) {
      return { loginRes: response.data };
    }
  } catch (err) {
    console.log('Error Login :', err);
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در ورود';
    return { loginErr: errObj };
  }
};
export const sendResetPassword = async (mobile, otp, newPass, passConf) => {
  try {
    const englishMobile = convertPhoneToEnglish(mobile);
    
    const response = await http({
      url: '/auth/reset_password',
      method: 'POST',
      data: {
        new_password: newPass,
        password_confirm: passConf,
        mobile: englishMobile,
        code: otp,
      },
    });
    if (response.data) {
      return { resetRes: response.data };
    }
  } catch (err) {
    console.log('Error reset password :', err);
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در تغییر رمز عبور';

    return { resetErr: errObj };
  }
};
export const sendCompleteRegister = async bodyData => {
  try {
    const response = await http({
      url: '/auth/complete-register',
      method: 'POST',
      data: bodyData,
    });
    if (response.data) {
      return { completeRes: response.data };
    }
  } catch (err) {
    console.log('Error complete register :', err);
    const errObj = err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در تکمیل ثبت نام';

    return { completeErr: errObj };
  }
};
