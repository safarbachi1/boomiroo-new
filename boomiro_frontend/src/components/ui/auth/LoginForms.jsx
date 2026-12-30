'use client';

import Image from 'next/image';

import { useEffect, useRef, useState } from 'react';
import { isValidIranianMobile, validatePassword } from '@/lib/client/validators';
import {
  sendCheckMobile,
  sendCompleteRegister,
  sendLogin,
  sendOtp,
  sendResetPassword,
  sendVerifyOtp,
} from '@/lib/server/actions/auth';
import { showServerError } from '@/lib/client/errors';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';
import { SaveTokenUser } from '@/lib/server/actions/cookies';
import { ClipboardIcon, LockIcon, PhoneIcon } from '@/icons';
import { CustomInput } from '../input';
import { Button } from '../button';
import { DotsLoading, SpinLoading } from '../loading';
import { getAllCities, getAllProvinces, getBanner } from '@/lib/server/actions/general';
import { CustomSelect } from '../select';
import { SelectItem } from '../shadcn/select';
import CustomTextarea from '../textarea/CustomTextarea';
import { AvatarDropzone } from '../dropzone';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ensureHttps } from '@/lib/client/ensureHttps';

const genderOptions = [
  { value: '1', label: 'مرد' },
  { value: '2', label: 'زن' },
];

function LoginForms() {
  const [step, setStep] = useState(1);

  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const setAccessToken = usePublicStore(state => state.setAccessToken);
  const setUserInfo = usePublicStore(state => state.setUserInfo);
  const [isLoading, setIsLoading] = useState(false);
  const [resendTimer, setResendTimer] = useState(0);
  // INPUT VALUES
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [otp, setOtp] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [repeatResetPassword, setRepeatResetPassword] = useState('');
  const [password, setPassword] = useState('');
  const [provinceId, setProvinceId] = useState('');
  const [cityId, setCityId] = useState('');
  const [biography, setBiography] = useState('');
  const [gender, setGender] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [provinces, setProvinces] = useState([]);
  const [cities, setCities] = useState([]);
  const [banner, setBanner] = useState({
    image_desktop: '/assets/img/background/bg-auth.png',
    image_mobile: '/assets/img/background/bg-auth.png',
  });
  const [bannerLoading, setBannerLoading] = useState(false);
  const isMobile = useMediaQuery('only screen and (max-width: 764px)');

  // COUTNDOWN
  const intervalRef = useRef(null);
  const startCountdown = () => {
    setResendTimer(120); // 2 minutes

    // Clear previous interval if exists
    if (intervalRef.current) clearInterval(intervalRef.current);

    intervalRef.current = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          clearInterval(intervalRef.current);
          intervalRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // REQUESTS

  // const fetchCityAndProvince = async () => {
  //   const [{ provinceRes, provinceErr }, { citiesRes, citiesErr }] = await Promise.all([
  //     getAllProvinces(),
  //     getAllCities(),
  //   ]);

  //   if (citiesRes) {
  //     setCities(citiesRes);
  //   }

  //   if (provinceRes) {
  //     setProvinces(provinceRes);
  //   }
  // };
  const fetchBanner = async () => {
    setBannerLoading(true);
    const { bannerRes, bannerErr } = await getBanner('registration', null, null, null, null);
    if (bannerRes) {
      setBanner(bannerRes[0]);
    } else if (bannerErr) {
      console.log('ERROR FETCHING BANNER :', bannerErr);
    }
    setBannerLoading(false);
  };
  const fetchProvinces = async () => {
    const { provinceRes, provinceErr } = await getAllProvinces();
    if (provinceRes) {
      setProvinces(provinceRes);
    }
  };
  const fetchCities = async id => {
    const { citiesRes, citiesErr } = await getAllCities(id);
    if (citiesRes) {
      setCities(citiesRes);
    }
  };
  const handleSendOtp = async () => {
    const { otpRes, otpErr } = await sendOtp(mobile);
    if (otpErr) return showServerError(otpErr);
    startCountdown();
  };

  const handleSubmit = async e => {
    // اگر یک رویداد فرم داریم، از رفتار پیش‌فرض جلوگیری کنیم
    if (e) {
      e.preventDefault();
    }

    try {
      setIsLoading(true);

      if (step === 1) {
        // if (!mobile || !isValidIranianMobile(mobile)) {
        //   return toast.error('لطفا شماره تلفن معتبر وارد کنید!');
        // }

        const { checkRes, checkErr } = await sendCheckMobile(mobile);
        console.log('checkRes :', checkRes);

        if (checkErr) {
          console.log('CHECK ERR :', checkErr);
          toast.error(checkErr);
        } else if (checkRes?.registered === false) {
          handleSendOtp();
          startCountdown();
          setStep(2);
        } else if (checkRes?.registered === true) {
          setStep(3);
        }
      }

      if (step === 2) {
        if (!otp) {
          return toast.error('لطفا کد تایید خود را وارد نمایید!');
        }
        const { verifyRes, verifyErr } = await sendVerifyOtp(mobile, otp);

        console.log('VerifyRes :', verifyRes);

        if (verifyErr) {
          toast.error(verifyErr);
        } else if (verifyRes?.step === 'register') {
          setStep(5);
          fetchProvinces();
        } else if (verifyRes?.step === 'reset-password') {
          setStep(4);
        }
      }

      if (step === 3) {
        if (!password) {
          return toast.error('لطفا ابتدا رمز عبور خود را وارد نمایید!');
        }

        const { loginRes, loginErr } = await sendLogin(mobile, password);
        if (loginErr) {
          toast.error(loginErr);
        } else if (loginRes) {
          SaveTokenUser(loginRes.token, JSON.stringify(loginRes.user));
          setAccessToken(loginRes.token);
          setUserInfo(loginRes.user);
          setShowLogin(false);
        }
      }

      if (step === 4) {
        if (!resetPassword) {
          return toast.error('لطفا رمز جدید خود را وارد نمایید.');
        }
        if (!repeatResetPassword) {
          return toast.error('لطفا تکرار رمز عبور خود را وارد نمایید.');
        }
        if (resetPassword !== repeatResetPassword) {
          return toast.error('رمز عبور با تکرار آن مطابقت ندارد.');
        }

        const passwordErrors = validatePassword(resetPassword);
        if (passwordErrors.length > 0) {
          return toast.error(passwordErrors[0]);
        }

        const { resetRes, resetErr } = await sendResetPassword(
          mobile,
          otp,
          resetPassword,
          repeatResetPassword,
        );

        if (resetErr) {
          toast.error(resetErr);
        } else if (resetRes) {
          SaveTokenUser(resetRes.token, JSON.stringify(resetRes.user));
          setAccessToken(resetRes.token);
          setUserInfo(resetRes.user);
          setShowLogin(false);
        }
      }

      if (step === 5) {
        if (!password) {
          return toast.error('لطفا رمز عبور خود را وارد نمایید!');
        }

        const passwordErrors = validatePassword(password);
        if (passwordErrors.length > 0) {
          return toast.error(passwordErrors[0]);
        }

        const toEnDigits = s =>
          String(s || '')
            .replace(/[\u06F0-\u06F9]/g, d => String(d.charCodeAt(0) - 0x06F0))
            .replace(/[\u0660-\u0669]/g, d => String(d.charCodeAt(0) - 0x0660));

        const formData = new FormData();
        formData.append('mobile', toEnDigits(mobile));
        formData.append('full_name', String(fullName || '').trim());
        formData.append('biography', biography || '');
        formData.append('email', String(email || '').trim());
        formData.append('gender', gender ? String(parseInt(gender, 10)) : '');
        formData.append('password', password);
        formData.append('province_id', provinceId && !Number.isNaN(parseInt(provinceId, 10)) ? String(parseInt(provinceId, 10)) : '');
        formData.append('city_id', cityId && !Number.isNaN(parseInt(cityId, 10)) ? String(parseInt(cityId, 10)) : '');
        formData.append('state', '1');
        if (avatar) {
          formData.append('avatar', avatar);
        }
        const { completeRes, completeErr } = await sendCompleteRegister(formData);

        if (completeErr) {
          toast.error(completeErr);
        } else if (completeRes) {
          if (completeRes.response === 202 || !completeRes.token) {
            const firstError =
              completeRes.errors && Object.values(completeRes.errors).flat()[0];
            toast.error(firstError || completeRes.message || 'لطفا تمامی فیلدهای الزامی را به‌درستی تکمیل کنید.');
            return;
          }

          SaveTokenUser(completeRes.token, JSON.stringify(completeRes.user));
          setAccessToken(completeRes.token);
          setUserInfo(completeRes.user);
          setShowLogin(false);
          toast.success(completeRes.message || 'ثبت‌نام با موفقیت انجام شد.');
        }
      }
    } catch (err) {
      console.log('Unexpected error :', err);
      toast.error('خطای غیرمنتظره رخ داد. لطفا دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBanner();
  }, []);

  let content;
  switch (step) {
    case 1:
      content = {
        forms: (
          <CustomInput
            onChange={e => setMobile(e.target.value)}
            value={mobile}
            placeholder="شماره تلفن"
            icon={PhoneIcon}
            containerClassName="px-[10px] relative h-[40px]"
            inputClassName="px-6 placeholder:text-[#98A2B3]"
            iconClassName="absolute right-3 location-icon-searchbar icon-txt-400"
          />
        ),
        text: 'برای ورود به سایت شماره تلفن خود را وارد کنید.',
      };
      break;

    case 2:
      content = {
        forms: (
          <>
            <CustomInput
              onChange={e => setOtp(e.target.value)}
              value={otp}
              placeholder="کد تایید"
              icon={ClipboardIcon}
              containerClassName="px-[10px] relative h-[40px]"
              inputClassName="px-6 placeholder:text-[#98A2B3]"
              iconClassName="absolute right-3 location-icon-searchbar icon-txt-400"
            />
            <div className={`flex-between mt-[8px] w-[100%] lg:mt-[12px]`}>
              <button
                className={`${resendTimer === 0 && 'cursor-pointer'}`}
                onClick={() => {
                  if (resendTimer === 0) handleSendOtp();
                }}
                type="button"
              >
                <p
                  className={`text-right text-nowrap ${resendTimer > 0 ? 'text-[#000]' : 'text-[#159D9B]'} ltr text-[12px]`}
                >
                  {resendTimer > 0
                    ? `${Math.floor(
                        resendTimer / 60,
                      )}:${String(resendTimer % 60).padStart(2, '0')} ${`${' '}`} تا ارسال مجدد کد`
                    : 'ارسال مجدد کد'}
                </p>
              </button>
              <button className="relative cursor-pointer" onClick={() => setStep(1)} type="button">
                <p className="text-right text-[12px] text-nowrap text-[#159D9B]">
                  ویرایش شماره تلفن
                </p>
              </button>
            </div>
          </>
        ),
        text: `کد ارسال شده به شماره ${mobile} را وارد کنید.`,
      };
      break;
    case 3:
      content = {
        forms: (
          <>
            <CustomInput
              onChange={e => setPassword(e.target.value)}
              value={password}
              placeholder="رمز عبور"
              icon={LockIcon}
              containerClassName="px-[10px] relative h-[40px]"
              inputClassName="px-6 placeholder:text-[#98A2B3]"
              iconClassName="absolute right-3 location-icon-searchbar icon-txt-400"
              showPasswordIconClassName="location-icon-searchbar icon-txt-400"
              type="password"
            />
            <div className="flex-between mt-[8px] w-[100%] min-w-[150px] lg:mt-[12px]">
              <p className="text-right !text-[12px] text-nowrap text-[#000]">
                رمز خود را فراموش کرده اید؟
              </p>
              <button
                className="relative cursor-pointer"
                onClick={() => {
                  setStep(2);
                  handleSendOtp();
                }}
                type="button"
              >
                <p className="text-brand-primary text-right text-[12px] text-nowrap">
                  فراموشی رمز عبور
                </p>
              </button>
            </div>
          </>
        ),
        text: 'لطفا رمز عبور خود را وارد کنید',
      };
      break;

    case 4:
      content = {
        forms: (
          <>
            <CustomInput
              onChange={e => setResetPassword(e.target.value)}
              value={resetPassword}
              placeholder="رمز عبور"
              icon={LockIcon}
              containerClassName="px-[10px] relative h-[40px]"
              inputClassName="px-6 placeholder:text-[#98A2B3]"
              iconClassName="absolute right-3 location-icon-searchbar icon-txt-400"
              showPasswordIconClassName="location-icon-searchbar icon-txt-400"
              type="password"
            />
            <CustomInput
              onChange={e => setRepeatResetPassword(e.target.value)}
              value={repeatResetPassword}
              placeholder="تکرار رمز عبور"
              icon={LockIcon}
              containerClassName="px-[10px] relative h-[40px]"
              inputClassName="px-6 placeholder:text-[#98A2B3]"
              iconClassName="absolute right-3 location-icon-searchbar icon-txt-400"
              showPasswordIconClassName="location-icon-searchbar icon-txt-400"
              type="password"
            />
          </>
        ),
        text: 'لطفا رمز عبور جدید خود را وارد کنید.',
      };
      break;
    case 5:
      content = {
        forms: (
          <>
            <CustomInput
              onChange={e => setFullName(e.target.value)}
              value={fullName}
              placeholder="نام و نام خانوادگی"
              containerClassName="h-[40px]"
              inputClassName="placeholder:text-[#98A2B3] !text-[16px] placeholder:text-[16px]"
            />
            <CustomInput
              onChange={e => setPassword(e.target.value)}
              value={password}
              placeholder="رمز عبور"
              containerClassName="h-[40px] pl-3"
              inputClassName="placeholder:text-[#98A2B3] !text-[16px] placeholder:text-[16px]"
              showPasswordIconClassName="location-icon-searchbar icon-txt-400 "
              type="password"
            />
            <CustomSelect
              value={gender}
              onValueChange={setGender}
              variant="base"
              className="w-full"
              selectClassName="!h-[40px]  data-[placeholder]:text-[#98A2B3] !text-sm lg:data-[placeholder]:!text-sm lg:!text-sm"
              placeholder="جنسیت"
              items={genderOptions.map((gen, index) => (
                <SelectItem key={index} value={gen.value}>
                  {gen.label}
                </SelectItem>
              ))}
            />
            <CustomInput
              type="email"
              onChange={e => setEmail(e.target.value)}
              value={email}
              placeholder="ایمیل"
              containerClassName="h-[40px]"
              inputClassName="placeholder:text-[#98A2B3] !text-[16px] placeholder:text-[16px]"
            />
            <CustomSelect
              value={provinceId}
              onValueChange={setProvinceId}
              variant="base"
              className="w-full"
              selectClassName="!h-[40px]  data-[placeholder]:text-[#98A2B3] !text-sm lg:data-[placeholder]:!text-sm lg:!text-sm"
              placeholder="استان"
              items={provinces.map((prv, index) => (
                <SelectItem key={index} value={String(prv.id)}>
                  {prv.name}
                </SelectItem>
              ))}
            />
            <CustomSelect
              value={cityId}
              onValueChange={setCityId}
              variant="base"
              className="w-full"
              selectClassName="!h-[40px] data-[placeholder]:text-[#98A2B3] !text-sm lg:data-[placeholder]:!text-sm lg:!text-sm"
              placeholder="شهرستان"
              items={
                cities?.length
                  ? cities?.map((cit, index) => (
                      <SelectItem key={index} value={String(cit.id)}>
                        {cit.name}
                      </SelectItem>
                    ))
                  : null
              }
              disabled={!cities?.length}
            />
            <CustomTextarea
              className="h-[116px]"
              containerClassName="col-span-2 lg:col-span-1"
              value={biography}
              onChange={e => setBiography(e.target.value)}
            />
          </>
        ),
        text: '',
      };
      break;

    default:
      break;
  }

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (provinceId) {
      fetchCities(provinceId);
    } else {
      setCities([]);
    }
  }, [provinceId]);

  return (
    <div className="relative grid h-full w-full grid-cols-1 overflow-hidden lg:grid-cols-2 lg:py-[45px]">
      {/* FORM  */}
      <div className="dir-ltr custom-scrollbar h-full w-full overflow-y-auto md:px-[10px]">
        <form
          className="dir-rtl grid h-full w-full grid-cols-1 items-start justify-center gap-y-[23px]"
          onSubmit={handleSubmit}
        >
          <div className="flex-center flex-center h-[56px] rounded-[32px] bg-[#DFFBFA] p-[4px_16px]">
            <p className="text-brand-primary truncate text-center text-[18px]">
              {step === 5 ? 'تکمیل اطلاعات ثبت نام' : 'ورود/ثبت نام'}
            </p>
          </div>
          <div className="flex-center w-full">
            {step === 5 ? (
              <AvatarDropzone setAvatar={setAvatar} />
            ) : (
              <div className="flex-center h-[80px] w-[80px]">
                <Image
                  src={'/assets/img/login/lock.png'}
                  alt="icon"
                  width={105}
                  height={105}
                  className="h-full w-full"
                />
              </div>
            )}
          </div>

          <div className={`flex h-full w-full flex-col items-center justify-center gap-[12px]`}>
            {content?.text && (
              <p className="self-stretch truncate text-right text-[12px] text-[#000] sm:text-[14px]">
                {content.text}
              </p>
            )}
            {content?.forms}
          </div>

          <Button type="submit" className="!h-[40px] !w-full">
            {isLoading ? (
              <DotsLoading dotClassName="!bg-white" />
            ) : step === 5 ? (
              'ثبت نام'
            ) : step === 1 ? (
              'ورود'
            ) : (
              'تایید'
            )}
          </Button>

          {step === 5 ? null : (
            <p className="mb-[8px] truncate text-center text-[12px] text-[#000] sm:text-[14px]">
              ورود شما به معنای پذیرش شرایط بومیرو است
            </p>
          )}
        </form>
      </div>
      {/* BACKGROUND IMAGE  */}
      <section className="hidden h-full w-full items-center justify-center lg:flex">
        {bannerLoading ? (
          <DotsLoading dotClassName="!bg-brand-primary" />
        ) : (
          <Image
            alt="login back"
            src={ensureHttps(isMobile ? banner.image_mobile : banner.image_desktop)}
            width={496}
            height={552}
            className="h-full w-full"
          />
        )}
      </section>
    </div>
  );
}

export default LoginForms;
