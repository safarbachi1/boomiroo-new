'use client';

import { SectionBox } from '@/components/ui/box';
import { CustomInput } from '@/components/ui/input';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { TrashIcon, UserIconV2 } from '@/icons';
import { useEffect, useState } from 'react';
import { ProfileDatepicker } from '@/components/ui/datepicker';
import Icon from '@/components/ui/icon';
import { Button } from '@/components/ui/button';
import { ProfileFormActions } from '.';
import toast from 'react-hot-toast';
import { getToken, SaveTokenUser } from '@/lib/server/actions/cookies';
import { updateUserProfile } from '@/lib/server/actions/profile';
import { convertToGregorian } from '@/lib/client/convertors';
import moment from 'jalali-moment';
import { CustomDialog } from '@/components/ui/dialog';
import { SpinLoading } from '@/components/ui/loading';
import { createNewChat } from '@/lib/server/actions/chat';

function ProfileUserAccount({ user, educationLevels = [] }) {
  // User Info
  const {
    gender,
    full_name,
    national_code,
    passport_code,
    birth_date,
    mobile,
    province_id,
    landline,
    email,
    sheba_number,
    card_number,
    address,
    education_id,
  } = user;

  // Initial User
  const initialUser = {
    gender: gender ?? null,
    full_name: full_name ?? '',
    national_code: national_code ?? '',
    passport_code: passport_code ?? '',
    birth_date: birth_date ?? '',
    mobile: mobile ?? '',
    province_id: province_id ?? '',
    landline: landline ?? '',
    email: email ?? '',
    sheba_number: sheba_number ?? '',
    card_number: card_number ?? '',
    address: address ?? '',
    education_id: education_id ?? '',
  };

  const [openDelete, setOpenDelete] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [userInfo, setUserInfo] = useState(initialUser);
  const [isLoading, setIsLoading] = useState(false);
  const [birthDay, setBirthDay] = useState(null);
  const [birthMonth, setBirthMonth] = useState(null);
  const [birthYear, setBirthYear] = useState(null);
  const [selectOptions, setSelectOptions] = useState([]);

  // Update User
  const updateUser = (field, value) => {
    setUserInfo(prev => ({ ...prev, [field]: value }));
  };

  // Validations
  const isValidName = input => {
    const regex = /^[\u0600-\u06FF\s]+$/;
    return regex.test(input);
  };

  const isValidIranianNationalCode = input => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = input.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    if (!/^\d{10}$/.test(persianToEnglish)) return false;
    const check = +persianToEnglish[9];
    const sum = persianToEnglish
      .split('')
      .slice(0, 9)
      .reduce((acc, digit, i) => acc + +digit * (10 - i), 0);
    const remainder = sum % 11;
    return (remainder < 2 && check === remainder) || (remainder >= 2 && check === 11 - remainder);
  };

  const isValidIranianMobile = mobile => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = mobile.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    const regex = /^09\d{9}$/;
    return regex.test(persianToEnglish);
  };

  const isValidIranianPassport = passportNumber => {
    const regex = /^[A-Z][0-9]{8}$/;
    return regex.test(passportNumber);
  };

  const isValidIranianLandline = (landline, provinceCode) => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = landline.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    const regex = new RegExp(`^0${provinceCode}\\d{8}$`);
    return regex.test(persianToEnglish);
  };

  const isValidEmail = email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidIranianSheba = sheba => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = sheba.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    const regex = /^IR\d{24}$/;
    return regex.test(persianToEnglish);
  };

  const isValidIranianCardNumber = card => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = card.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    const cardNumber = persianToEnglish.replace(/\D/g, ''); // فقط اعداد رو نگه‌دار

    if (!/^\d{16}$/.test(cardNumber)) return false;

    let sum = 0;
    for (let i = 0; i < 16; i++) {
      let digit = parseInt(cardNumber[i]);
      if (i % 2 === 0) {
        digit *= 2;
        if (digit > 9) digit -= 9;
      }
      sum += digit;
    }
    return sum % 10 === 0;
  };

  const handleSubmitUserData = async () => {
    // Check validations
    if (userInfo.gender === undefined || userInfo.gender === null) {
      toast.error('جنسیت خود را انتخاب کنید');
      return;
    }

    if (!userInfo.full_name.trim() || !isValidName(userInfo.full_name)) {
      toast.error('نام و نام خانوادگی خود را وارد نمایید');
      return;
    }

    if (!userInfo.national_code || !isValidIranianNationalCode(userInfo.national_code)) {
      toast.error('کد ملی نامعتبر است');
      return;
    }

    if (!userInfo.mobile || !isValidIranianMobile(userInfo.mobile)) {
      toast.error('تلفن همراه نامعتبر است');
      return;
    }

    if (!userInfo.birth_date) {
      toast.error('تاریخ تولد خود را وارد نمایید');
      return;
    }

    if (!userInfo.address.trim()) {
      toast.error('آدرس محل سکونت خود را وارد نمایید');
      return;
    }

    if (!userInfo.education_id) {
      toast.error('تحصیلات خود را انتخاب کنید');
      return;
    }

    if (userInfo.passport_code && !isValidIranianPassport(userInfo.passport_code)) {
      toast.error('شماره پاسپورت نامعتبر است');
      return;
    }

    if (userInfo.landline && !isValidIranianLandline(userInfo.landline, userInfo.province_id)) {
      toast.error('تلفن ثابت نامعتبر است');
      return;
    }

    if (userInfo.email && !isValidEmail(userInfo.email)) {
      toast.error('ایمیل نامعتبر است');
      return;
    }

    if (userInfo.sheba_number && !isValidIranianSheba(userInfo.sheba_number)) {
      toast.error('شماره شبا نامعتبر است');
      return;
    }

    if (!userInfo.card_number || !isValidIranianCardNumber(userInfo.card_number)) {
      toast.error('شماره کارت نامعتبر است');
      return;
    }

    // Submit user info
    const token = await getToken();

    setIsLoading(true);
    const { updateRes, updateErr } = await updateUserProfile(token, {
      full_name: userInfo.full_name,
      gender: userInfo.gender,
      gender_label: userInfo.gender === 1 ? 'man' : 'female',
      birth_date: userInfo.birth_date,
      email: userInfo.email || null,
      mobile: userInfo.mobile,
      landline: userInfo.landline,
      national_code: userInfo.national_code,
      passport_code: userInfo.passport_code || null,
      sheba_number: userInfo.sheba_number || null,
      card_number: userInfo.card_number,
      address: userInfo.address,
      education_id: userInfo.education_id,
    });
    if (updateRes) {
      setIsLoading(false);
      SaveTokenUser(token, JSON.stringify(updateRes.user));
      toast.success(updateRes.message);
    } else if (updateErr) {
      setIsLoading(false);
      console.log('UPDATE USER ERROR :', updateErr.data.error);
      toast.error(updateErr.message);
    }
  };

  // Clear some inputs
  const handleClearUserData = () => {
    [
      'full_name',
      'national_code',
      'passport_code',
      'email',
      'sheba_number',
      'card_number',
      'address',
      'education_id',
    ].forEach(item => updateUser(item, ''));
    setBirthDay('');
    setBirthMonth('');
    setBirthYear('');
  };

  // Send delete request
  const handleDeleteAccount = async () => {
    const chatInfo = {
      receiver_id: 0,
      receiver_type: 'admin',
      message: null,
      reservation_id: 0,
      topic: 'delete_account',
    };

    setIsSending(true);
    const token = await getToken();
    const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
    if (createChatRes) {
      setOpenDelete(false);
      setIsSubmitted(true);
      toast.success('درخواست حذف حساب شما با موفقیت ارسال شد');
    } else if (createChatErr) {
      toast.error('مشکلی در ثبت درخواست به وجود آمده');
    }
    setIsSending(false);
  };

  // Map education levels from props to select options
  useEffect(() => {
    if (educationLevels && educationLevels.length > 0) {
      setSelectOptions(
        educationLevels.map(level => ({
          value: level.id.toString(),
          label: level.name,
        })),
      );

      // Ensure education_id is properly set if user has an education_id but it's not in string format
      if (userInfo.education_id) {
        updateUser('education_id', userInfo.education_id);
      }
    }
  }, [educationLevels]);

  // Update birth date
  useEffect(() => {
    if (birthDay && birthMonth && birthYear) {
      const userBirthDate = convertToGregorian(birthYear, birthMonth, birthDay);
      updateUser('birth_date', userBirthDate);
    }
  }, [birthYear, birthMonth, birthDay]);

  // Assing birth date initially
  useEffect(() => {
    if (userInfo?.birth_date) {
      const [y, m, d] = moment(userInfo.birth_date, 'YYYY-MM-DD')
        .format('jYYYY/jMM/jDD')
        .split('/');
      setBirthYear(Number(y));
      setBirthMonth(Number(m));
      setBirthDay(Number(d));
    }
  }, []);

  return (
    <SectionBox title="حساب کاربری" titleIcon={UserIconV2} variant="profile">
      <div className="mt-6 flex flex-col gap-[24px] lg:gap-[16px]">
        {/* Gender */}
        <div className="flex gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)]">
          <p className="font-[600]">
            جنسیت: <span className="text-red-500">*</span>
          </p>
          <div className="flex-start gap-[24px]">
            <span className="flex items-center gap-2">
              <input
                className="accent-brand-primary h-4 w-4"
                type="radio"
                name="gender"
                value="1"
                checked={userInfo.gender === 1}
                onChange={e => updateUser('gender', Number(e.target.value))}
              />
              مذکر
            </span>
            <span className="flex items-center gap-2">
              <input
                className="accent-brand-primary h-4 w-4"
                type="radio"
                name="gender"
                value="0"
                checked={userInfo.gender === 0}
                onChange={e => updateUser('gender', Number(e.target.value))}
              />
              مونث
            </span>
          </div>
        </div>
        {/* Inputs */}
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)]">
          <p className="font-[600]">اطلاعات کاربری:</p>
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            <CustomInput
              variant="profile"
              name="نام و نام خانوادگی به فارسی"
              value={userInfo.full_name}
              onChange={e => updateUser('full_name', e.target.value)}
              isRequired={true}
            />
            <ProfileDatepicker
              parentTitle="تاریخ تولد"
              day={birthDay}
              setDay={setBirthDay}
              month={birthMonth}
              setMonth={setBirthMonth}
              year={birthYear}
              setYear={setBirthYear}
              isRequired={true}
            />
            <CustomInput
              variant="profile"
              dir="ltr"
              name="کد ملی"
              type="number"
              value={userInfo.national_code}
              onChange={e => updateUser('national_code', e.target.value)}
              isRequired={true}
            />
            <CustomInput
              variant="profile"
              name="شماره پاسپورت(اختیاری)"
              value={userInfo.passport_code}
              onChange={e => updateUser('passport_code', e.target.value)}
              isRequired={false}
            />
            <CustomInput
              variant="profile"
              name="آدرس محل سکونت"
              value={userInfo.address}
              onChange={e => updateUser('address', e.target.value)}
              isRequired={true}
            />
            <div className="group focus-within:has-[button:focus] relative">
              <CustomSelect
                placeholder="تحصیلات"
                value={userInfo.education_id}
                onValueChange={value => updateUser('education_id', Number(value))}
                items={selectOptions.map(option => (
                  <SelectItem key={option.value} value={Number(option.value)}>
                    {option.label}
                  </SelectItem>
                ))}
                selectClassName="text-txt-500 border-txt-200 focus-visible:border-brand-primary h-10 rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:h-12"
              />
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)]">
          <p className="font-[600]">اطلاعات تماس:</p>
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            <div className="relative">
              <CustomInput
                readOnly
                variant="profile"
                name="تلفن همراه"
                inputClassName="pl-9"
                type="number"
                dir="ltr"
                value={userInfo.mobile?.slice(1)}
              />
              <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs">
                98+
              </span>
            </div>
            <CustomInput
              variant="profile"
              dir="ltr"
              name="تلفن ثابت (اختیاری)"
              type="number"
              value={userInfo.landline}
              onChange={e => updateUser('landline', e.target.value)}
              isRequired={false}
            />
            <CustomInput
              variant="profile"
              dir="ltr"
              name="ایمیل(اختیاری)"
              type="email"
              value={userInfo.email}
              onChange={e => updateUser('email', e.target.value)}
              isRequired={false}
            />
          </div>
        </div>
        <div className="flex flex-col gap-[24px] rounded-[12px] border border-[#E9EFF4] bg-white p-[24px_16px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)]">
          <p className="font-[600]">اطلاعات حساب بانکی:</p>
          <div className="grid grid-cols-1 gap-x-[24px] gap-y-[36px] lg:grid-cols-2">
            <CustomInput
              variant="profile"
              name="شماره کارت"
              dir="ltr"
              type="number"
              value={userInfo.card_number}
              onChange={e => updateUser('card_number', e.target.value)}
              isRequired={true}
            />
            <div className="relative">
              <CustomInput
                variant="profile"
                dir="ltr"
                name="شماره شبا(اختیاری)"
                inputClassName="pl-8"
                value={userInfo.sheba_number?.replace('IR', '') || ''}
                onChange={e => {
                  const value = e.target.value.replace(/\D/g, ''); // فقط اعداد
                  updateUser('sheba_number', value ? `IR${value}` : '');
                }}
                isRequired={false}
              />
              <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs">
                IR
              </span>
            </div>
          </div>
        </div>
        {/* Buttons */}
        <div className="mt-[8px] flex flex-col-reverse items-center gap-4 lg:flex-row lg:justify-between">
          {!isSubmitted ? (
            <CustomDialog
              open={openDelete}
              setOpen={setOpenDelete}
              headerIcon={TrashIcon}
              hasCloseIcon={false}
              dialogTrigger={
                <Button className="group text-error-500 border-error-500 flex-center !h-[48px] w-full cursor-pointer gap-2 rounded-[8px] border bg-white hover:bg-white/70 sm:!w-[180px] lg:!w-[196px]">
                  <Icon
                    name={TrashIcon}
                    className="icon-red h-4 w-4 transition-all duration-100 group-hover:scale-110 sm:h-5 sm:w-5"
                  />
                  حذف حساب کاربری
                </Button>
              }
            >
              <div className="flex-center my-4 flex-col gap-6 sm:my-6">
                <p className="text-sm font-[600] sm:text-base">آیا از حذف حساب خود مطمئن هستید؟</p>
                <div className="flex-center gap-1 sm:gap-4">
                  <Button
                    variant="outlined"
                    className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                    onClick={() => setOpenDelete(false)}
                  >
                    انصراف
                  </Button>
                  <Button
                    className="bg-error-500 hover:bg-error-500/90 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                    onClick={handleDeleteAccount}
                  >
                    {!isSending ? (
                      'حذف حساب'
                    ) : (
                      <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                    )}
                  </Button>
                </div>
              </div>
            </CustomDialog>
          ) : (
            <p className="text-error-500 text-sm">
              درخواست حذف حساب توسط پشتیبان در حال بررسی است.
            </p>
          )}
          {/* Form actions */}
          <ProfileFormActions
            loading={isLoading}
            onSubmit={handleSubmitUserData}
            onCancel={handleClearUserData}
          />
        </div>
      </div>
    </SectionBox>
  );
}

export default ProfileUserAccount;
