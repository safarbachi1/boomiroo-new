'use client';

import { CustomInput } from '@/components/ui/input';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { useState, useEffect } from 'react';
import { SectionBox } from '@/components/ui/box';
import { CardIcon, CardIconV2, GalleryIcon, InfoIcon, UserIcon } from '@/icons';
import toast from 'react-hot-toast';
import { getToken, SaveTokenUser } from '@/lib/server/actions/cookies';
import { updateUserProfile } from '@/lib/server/actions/profile';
import { getReligions, getBeliefs } from '@/lib/server/actions/general';
import { DotsLoading, SpinLoading } from '@/components/ui/loading';
import DottedDropzone from '@/components/ui/dropzone/DottedDropzone';

function ProfileHostAccountForms({ user }) {
  const {
    gender,
    full_name,
    mobile,
    province_id,
    landline,
    email,
    sheba_number,
    card_number,
    postal_code,
    father_name,
    religion_id,
    mazhab_id,
    national_card_image,
    birth_certificate_image,
  } = user;

  // Initial User
  const initialUser = {
    gender: gender ?? null,
    full_name: full_name ?? '',
    mobile: mobile ?? '',
    province_id: province_id ?? '',
    landline: landline ?? '',
    email: email ?? '',
    sheba_number: sheba_number ?? '',
    card_number: card_number ?? '',
    postal_code: postal_code ?? '',
    father_name: father_name ?? '',
    religion_id: religion_id ?? '',
    mazhab_id: mazhab_id ?? '',
    national_card_image: national_card_image ?? '',
    birth_certificate_image: birth_certificate_image ?? '',
  };

  const [userInfo, setUserInfo] = useState(initialUser);
  const [isLoading, setIsLoading] = useState(false);
  const [religions, setReligions] = useState([]);
  const [beliefs, setBeliefs] = useState([]);
  const [imageFiles, setImageFiles] = useState([null, null]); // [national_card, birth_certificate]
  const [isLoadingReligions, setIsLoadingReligions] = useState(true);
  const [isLoadingBeliefs, setIsLoadingBeliefs] = useState(true);

  // Update User
  const updateUser = (field, value) => {
    setUserInfo(prev => ({ ...prev, [field]: value }));
  };

  // // Update image files
  // const updateImageFiles = (index, file) => {
  //   setImageFiles(prev => {
  //     const updated = [...prev];
  //     updated[index] = file;
  //     console.log('Updated imageFiles:', updated);
  //     return updated;
  //   });
  // };

  // Validation functions
  const isValidName = input => {
    const regex = /^[\u0600-\u06FF\s]+$/;
    return regex.test(input);
  };

  const isValidIranianMobile = mobile => {
    // تبدیل اعداد فارسی به انگلیسی
    const persianToEnglish = mobile.replace(/[۰-۹]/g, match => {
      return String.fromCharCode(match.charCodeAt(0) - '۰'.charCodeAt(0) + '0'.charCodeAt(0));
    });

    const regex = /^09\d{9}$/;
    return regex.test(persianToEnglish);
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
    if (!userInfo.full_name.trim() || !isValidName(userInfo.full_name)) {
      toast.error('نام و نام خانوادگی خود را وارد نمایید');
      return;
    }

    if (!userInfo.mobile || !isValidIranianMobile(userInfo.mobile)) {
      toast.error('تلفن همراه نامعتبر است');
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

    // Create FormData for file uploads
    const formData = new FormData();
    formData.append('gender', userInfo?.gender || '');
    formData.append('full_name', userInfo.full_name);
    formData.append('email', userInfo.email || '');
    formData.append('mobile', userInfo.mobile);
    formData.append('landline', userInfo.landline || '');
    formData.append('sheba_number', userInfo.sheba_number || '');
    formData.append('card_number', userInfo.card_number);
    formData.append('postal_code', userInfo.postal_code || '');
    formData.append('father_name', userInfo.father_name || '');
    formData.append('religion_id', userInfo.religion_id || '');
    formData.append('mazhab_id', userInfo.mazhab_id || '');
    formData.append('national_card_image', imageFiles[0] || '');
    formData.append('birth_certificate_image', imageFiles[1] || '');

    const { updateRes, updateErr } = await updateUserProfile(token, formData);
    if (updateRes) {
      setIsLoading(false);
      SaveTokenUser(token, JSON.stringify(updateRes.user));
      toast.success(updateRes.message);
    } else {
      setIsLoading(false);
      toast.error(updateErr.message);
    }
  };

  // Clear some inputs
  const handleClearUserData = () => {
    [
      'full_name',
      'email',
      'card_number',
      'postal_code',
      'father_name',
      'religion_id',
      'mazhab_id',
    ].forEach(item => updateUser(item, ''));
    setImageFiles([null, null]);
  };

  // Fetch religions and beliefs data
  useEffect(() => {
    const fetchData = async () => {
      const token = await getToken();

      // Fetch religions
      const { religionsRes, religionsErr } = await getReligions(token);
      if (religionsRes) {
        setReligions(religionsRes.data || []);
      } else if (religionsErr) {
        console.log('Error fetching religions:', religionsErr.message);
      }
      setIsLoadingReligions(false);

      // Fetch beliefs
      const { mazhabsRes, mazhabsErr } = await getBeliefs(token);
      if (mazhabsRes) {
        setBeliefs(mazhabsRes.data || []);
      } else if (mazhabsErr) {
        console.log('Error fetching beliefs:', mazhabsErr.message);
      }
      setIsLoadingBeliefs(false);
    };

    fetchData();
  }, []);

  // Initialize images from user data
  useEffect(() => {
    // Set images from user data if they exist
    const initialImages = [null, null];
    if (user.national_card_image) {
      initialImages[0] = user.national_card_image;
    }
    if (user.birth_certificate_image) {
      initialImages[1] = user.birth_certificate_image;
    }
    setImageFiles(initialImages);
  }, [user.national_card_image, user.birth_certificate_image]);

  return (
    <>
      {/* DESKTOP SIZE  */}
      <div className="hidden w-full grid-cols-2 gap-[24px] p-[23px] lg:grid">
        <CustomInput
          name="نام و نام خانوادگی"
          variant="profile.host"
          value={userInfo?.full_name}
          onChange={e => updateUser('full_name', e.target.value)}
          isRequired={true}
        />
        <div className="relative">
          <CustomInput
            readOnly
            name="تلفن همراه"
            inputClassName="pl-10"
            variant="profile.host"
            type="number"
            dir="ltr"
            value={userInfo.mobile?.slice(1)}
          />
          <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs">
            98+
          </span>
        </div>
        <CustomInput
          name="تلفن ثابت (اختیاری)"
          variant="profile.host"
          value={userInfo?.landline}
          onChange={e => updateUser('landline', e.target.value)}
          isRequired={false}
        />

        <CustomInput
          name="ایمیل (اختیاری)"
          variant="profile.host"
          value={userInfo?.email}
          onChange={e => updateUser('email', e.target.value)}
          isRequired={false}
        />

        <CustomInput
          name="شماره کارت"
          value={userInfo?.card_number}
          onChange={e => updateUser('card_number', e.target.value)}
          variant="profile.host"
          isRequired={true}
        />

        <div className="relative">
          <CustomInput
            name="شماره شبا (اختیاری)"
            variant="profile.host"
            inputClassName="pl-10"
            value={userInfo?.sheba_number}
            onChange={e => updateUser('sheba_number', e.target.value)}
            type="number"
            dir="ltr"
            isRequired={false}
          />
          <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-xs">
            IR
          </span>
        </div>
      </div>

      {/* OPTIONAL FIELDS - DESKTOP */}
      <div className="hidden w-full grid-cols-2 gap-[24px] p-[23px] lg:grid">
        <CustomInput
          name="کد پستی (اختیاری)"
          variant="profile.host"
          value={userInfo?.postal_code}
          onChange={e => updateUser('postal_code', e.target.value)}
          isRequired={false}
        />
        <CustomInput
          name="نام پدر (اختیاری)"
          variant="profile.host"
          value={userInfo?.father_name}
          onChange={e => updateUser('father_name', e.target.value)}
          isRequired={false}
        />
        <div className="group focus-within:has-[button:focus] relative">
          {isLoadingReligions ? (
            <div className="flex-center border-txt-200 h-10 rounded-[8px] border bg-gray-50 md:h-12">
              <DotsLoading />
            </div>
          ) : (
            <CustomSelect
              placeholder="دین (اختیاری)"
              value={userInfo.religion_id}
              onValueChange={value => updateUser('religion_id', Number(value))}
              items={religions.map(religion => (
                <SelectItem key={religion.id} value={religion.id}>
                  {religion.name}
                </SelectItem>
              ))}
              selectClassName="text-txt-500 border-txt-200 focus-visible:border-brand-primary h-10 rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:h-12"
            />
          )}
        </div>
        <div className="group focus-within:has-[button:focus] relative">
          {isLoadingBeliefs ? (
            <div className="flex-center border-txt-200 h-10 rounded-[8px] border bg-gray-50 md:h-12">
              <DotsLoading />
            </div>
          ) : (
            <CustomSelect
              placeholder="مذهب (اختیاری)"
              value={userInfo.mazhab_id}
              onValueChange={value => updateUser('mazhab_id', Number(value))}
              items={beliefs.map(belief => (
                <SelectItem key={belief.id} value={belief.id}>
                  {belief.name}
                </SelectItem>
              ))}
              selectClassName="text-txt-500 border-txt-200 focus-visible:border-brand-primary h-10 rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0 md:h-12"
            />
          )}
        </div>
      </div>

      {/* IMAGE UPLOADS - DESKTOP */}
      <div className="hidden w-full grid-cols-2 gap-[24px] p-[23px] lg:grid">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">
            آپلود تصویر کارت ملی (اختیاری)
          </label>
          <DottedDropzone
            files={imageFiles}
            setFiles={setImageFiles}
            index={0}
            className="h-[200px]"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-gray-700">
            آپلود تصویر شناسنامه (اختیاری)
          </label>
          <DottedDropzone
            files={imageFiles}
            setFiles={setImageFiles}
            index={1}
            className="h-[200px]"
          />
        </div>
      </div>

      {/* -------------------------------------------------------------------------------------------- */}
      {/* MOBILE SIZE  */}
      <SectionBox
        variant="profile"
        title="حساب کاربری"
        titleIcon={UserIcon}
        className="grid w-full grid-cols-1 items-center justify-center gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)] lg:hidden"
      >
        <div className="flex-center w-full">
          <div className="grid w-[90%] grid-cols-1 gap-[24px]">
            <CustomInput
              name="نام"
              variant="profile"
              value={userInfo?.full_name}
              onChange={e => updateUser('full_name', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={true}
            />
            <CustomInput
              name="نام خانوادگی"
              variant="profile"
              inputClassName="h-[56px]"
              isRequired={true}
            />
            <div className="relative">
              <CustomInput
                readOnly
                name="تلفن همراه"
                inputClassName="pl-10 h-[56px]"
                variant="profile"
                type="number"
                dir="ltr"
                value={userInfo.mobile?.slice(1)}
                isRequired={true}
              />
              <span className="text-txt-400 flex-center absolute top-0 bottom-0 left-3 text-[14px]">
                98+
              </span>
            </div>
            <CustomInput
              name="تلفن ثابت (اختیاری)"
              variant="profile"
              value={userInfo?.landline}
              onChange={e => updateUser('landline', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={false}
            />

            <CustomInput
              name="ایمیل (اختیاری)"
              variant="profile"
              value={userInfo?.email}
              onChange={e => updateUser('email', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={false}
            />
          </div>
        </div>
      </SectionBox>
      <SectionBox
        variant="profile"
        title="اطلاعات حساب بانکی"
        titleIcon={CardIconV2}
        className="grid w-full grid-cols-1 items-center justify-center gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white pb-[24px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)] lg:hidden"
      >
        <div className="flex-center w-full">
          <div className="grid w-[90%] grid-cols-1 gap-[24px]">
            <CustomInput
              name="شماره کارت"
              variant="profile"
              value={userInfo?.card_number}
              onChange={e => updateUser('card_number', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={true}
            />

            <CustomInput
              name="شماره شبا (اختیاری)"
              variant="profile"
              value={userInfo?.sheba_number}
              onChange={e => updateUser('sheba_number', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={false}
            />
          </div>
        </div>
      </SectionBox>

      {/* OPTIONAL FIELDS - MOBILE */}
      <SectionBox
        variant="profile"
        title="اطلاعات تکمیلی"
        titleIcon={InfoIcon}
        className="grid w-full grid-cols-1 items-center justify-center gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white pb-[24px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)] lg:hidden"
      >
        <div className="flex-center w-full">
          <div className="grid w-[90%] grid-cols-1 gap-[24px]">
            <CustomInput
              name="کد پستی (اختیاری)"
              variant="profile"
              value={userInfo?.postal_code}
              onChange={e => updateUser('postal_code', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={false}
            />
            <CustomInput
              name="نام پدر (اختیاری)"
              variant="profile"
              value={userInfo?.father_name}
              onChange={e => updateUser('father_name', e.target.value)}
              inputClassName="h-[56px]"
              isRequired={false}
            />
            <div className="group focus-within:has-[button:focus] relative">
              {isLoadingReligions ? (
                <div className="flex-center border-txt-200 h-[56px] rounded-[8px] border bg-gray-50">
                  <DotsLoading />
                </div>
              ) : (
                <CustomSelect
                  placeholder="دین (اختیاری)"
                  value={userInfo.religion_id}
                  onValueChange={value => updateUser('religion_id', Number(value))}
                  items={religions.map(religion => (
                    <SelectItem key={religion.id} value={religion.id}>
                      {religion.name}
                    </SelectItem>
                  ))}
                  selectClassName="text-txt-500 border-txt-200 focus-visible:border-brand-primary h-[56px] rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0"
                />
              )}
            </div>
            <div className="group focus-within:has-[button:focus] relative">
              {isLoadingBeliefs ? (
                <div className="flex-center border-txt-200 h-[56px] rounded-[8px] border bg-gray-50">
                  <DotsLoading />
                </div>
              ) : (
                <CustomSelect
                  placeholder="مذهب (اختیاری)"
                  value={userInfo.mazhab_id}
                  onValueChange={value => updateUser('mazhab_id', Number(value))}
                  items={beliefs.map(belief => (
                    <SelectItem key={belief.id} value={belief.id}>
                      {belief.name}
                    </SelectItem>
                  ))}
                  selectClassName="text-txt-500 border-txt-200 focus-visible:border-brand-primary h-[56px] rounded-[8px] text-sm transition-all duration-200 hover:shadow-sm focus-visible:ring-0"
                />
              )}
            </div>
          </div>
        </div>
      </SectionBox>

      {/* IMAGE UPLOADS - MOBILE */}
      <SectionBox
        variant="profile"
        title="آپلود تصاویر (اختیاری)"
        titleIcon={GalleryIcon}
        className="grid w-full grid-cols-1 items-center justify-center gap-[24px] rounded-[8px] border border-[#f3f3f3] bg-white pb-[24px] shadow-[0_4px_4px_0px_rgba(0,0,0,0.15)] lg:hidden"
      >
        <div className="flex-center w-full">
          <div className="grid w-[90%] grid-cols-1 gap-[24px]">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                آپلود تصویر کارت ملی (اختیاری)
              </label>
              <DottedDropzone
                files={imageFiles}
                setFiles={setImageFiles}
                index={0}
                className="h-[200px]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-sm font-medium text-gray-700">
                آپلود تصویر شناسنامه (اختیاری)
              </label>
              <DottedDropzone
                files={imageFiles}
                setFiles={setImageFiles}
                index={1}
                className="h-[200px]"
              />
            </div>
          </div>
        </div>
      </SectionBox>

      {/* -------------------------------------------------------------------------------------------- */}

      <div className="flex w-full justify-center gap-[16px] whitespace-nowrap lg:justify-end">
        <button
          onClick={handleClearUserData}
          className="flex-center border-brand-primary h-[48px] w-[50%] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] transition-all duration-200 hover:bg-white/40 hover:shadow-sm lg:w-[20%]"
        >
          <p className="text-brand-primary text-center text-[16px]">انصراف</p>
        </button>
        <button
          onClick={handleSubmitUserData}
          className="hover:bg-brand-primary/98 flex-center bg-brand-primary h-[48px] w-[50%] cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm lg:w-[20%]"
        >
          {isLoading ? (
            <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[30px] md:!w-[30px] lg:!h-[32px] lg:!w-[32px] lg:border-4" />
          ) : (
            <p className="text-center text-[16px] text-white">ثبت اطلاعات</p>
          )}
        </button>
      </div>
    </>
  );
}

export default ProfileHostAccountForms;
