'use client';

import { useEffect, useState } from 'react';
// Images import

import { AddAccommodationSteps } from '@/components/ui/steps';
import { InfoBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { ArrowCircleLeftV2, ArrowCircleRightV2, ArrowRightIcon, InfoCircleIcon } from '@/icons';

import {
  AdditionalInformationsForms,
  DescriptionsForms,
  FinalSettingsForms,
  GeneralInformationsForms,
  LawsAndDiscountsForms,
  RoomsForms,
  PricingForm,
  UploadImagesForms,
} from '@/components/ui/form';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import AddAccommodationStepsMobile from '@/components/ui/steps/AddAccommodationStepsMobile';
import {
  CheckIcon,
  BookIcon,
  BuildingsIcon,
  CardIcon,
  CardIconV4,
  DocumentIconV3,
  GalleryPlusIcon,
  SettingIcon,
  ArrowLeftIcon,
} from '@/icons';
import toast from 'react-hot-toast';
import { getToken, getUser, SaveTokenUser } from '@/lib/server/actions/cookies';
import { addAccommodation } from '@/lib/server/actions/accommodations';
import { useParams, useRouter } from 'next/navigation';
import { usePublicStore } from '@/app/store/publicStore';
import { DotsLoading, SpinLoading } from '@/components/ui/loading';
import DateObject from 'react-date-object';
import { formatEnglishNumber, formatEnglishNumberText } from '@/lib/client/convertors';
import moment from 'jalali-moment';
// Steps will be dynamically updated based on accommodation type

function AddAccommodationContent({ initialInformations, id }) {
  const router = useRouter();
  const isMobile = useMediaQuery('only screen and (max-width: 1024px)');
  const [step, setStep] = useState(initialInformations?.data?.listing_step);
  const [showContent, setShowContent] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Check if accommodation is pending approval - use 'status' not 'status_step'
  const isPendingApproval = initialInformations?.data?.status === 'pending_approval';
  const isInFinalStep = step === 7;

  // Public store for role management
  const { setActiveRole } = usePublicStore();

  // -------------------------------------------------------------------------------------------
  // FIRST STEP STATES
  const [accommodationName, setAccommodationName] = useState(initialInformations?.data?.name);
  const [selectedProvince, setSelectedProvince] = useState(
    JSON.stringify(initialInformations?.data?.location?.province),
  );
  const [selectedCity, setSelectedCity] = useState(
    JSON.stringify(initialInformations?.data?.location?.city),
  );
  const [selectedVillage, setSelectedVillage] = useState(
    initialInformations?.data?.location?.village,
  );
  const [address, setAddress] = useState(initialInformations?.data?.address);
  const [direction, setDirection] = useState([
    initialInformations?.data?.geo?.lat,
    initialInformations?.data?.geo?.lng,
  ]);
  // -------------------------------------------------------------------------------------------
  // SECOND STEP STATES
  const [aboutAccom, setAboutAccom] = useState(initialInformations?.data?.description);
  const [selectedAccomType, setSelectedAccomType] = useState(initialInformations?.data?.type);
  const [selectedAccomSpace, setSelectedAccomSpace] = useState(
    initialInformations?.data?.space_type,
  );
  const [selectedAccomZone, setSelectedAccomZone] = useState(initialInformations?.data?.area_type);
  const [accomLicense, setAccomLicense] = useState(initialInformations?.data?.permit_type);
  const [licenseNumber, setLicenseNumber] = useState(initialInformations?.data?.permit_number);
  const [licenseDate, setLicenseDate] = useState(
    initialInformations?.data?.permit_expiry_date
      ? moment(initialInformations?.data?.permit_expiry_date, 'YYYY/MM/DD').format('jYYYY/jMM/jDD')
      : null,
  );
  const [ownershipType, setOwnershipType] = useState(initialInformations?.data?.ownership_type);
  const [parkingNumber, setParkingNumber] = useState(initialInformations?.data?.parking_count);
  const [enterTime, setEnterTime] = useState(null);
  const [exitTime, setExitTime] = useState(null);
  // -------------------------------------------------------------------------------------------
  // THIRD STEP STATES
  const [files, setFiles] = useState(() => {
    const mainImage = initialInformations?.data?.main_images;
    const images = initialInformations?.data?.images || [];
    return [mainImage, ...images.map(f => f.url)].filter(Boolean);
  });
  // -------------------------------------------------------------------------------------------
  // FOURTH STEP STATES
  const [standardCapacity, setStandardCapacity] = useState(
    initialInformations?.data?.standard_capacity,
  );
  const [maxCapacity, setMaxCapacity] = useState(initialInformations?.data?.max_capacity);
  const [bedrooms, setBedrooms] = useState(() => {
    const initialBedrooms = initialInformations?.data?.sleeping_spaces;
    if (initialBedrooms && initialBedrooms.length > 0) {
      return initialBedrooms;
    }
    return [{ room_name: '', type: '', count: 1 }];
  });
  const [area, setArea] = useState(initialInformations?.data?.area);
  const [landArea, setLandArea] = useState(initialInformations?.data?.land_area);
  // -------------------------------------------------------------------------------------------
  // FIFTH STEP STATES
  const [rooms, setRooms] = useState(() => {
    const initialRooms = initialInformations?.data?.rooms;
    if (initialRooms && initialRooms.length > 0) {
      // Ensure each room has images array initialized and unique id
      return initialRooms.map((room, index) => ({
        ...room,
        id: room.id || Date.now() + index, // Ensure unique id
        images: room.images || [],
        facilities: room.facilities || [],
        seasonal_prices: room.seasonal_prices || {
          spring: { weekday: '', weekend: '', peak: '' },
          summer: { weekday: '', weekend: '', peak: '' },
          autumn: { weekday: '', weekend: '', peak: '' },
          winter: { weekday: '', weekend: '', peak: '' },
        },
      }));
    }
    return [
      {
        id: Date.now(), // Add unique id for new room
        name: '',
        min_capacity: 1,
        max_capacity: 1,
        similar_count: 1,
        extra_person_rate: '',
        description: '',
        images: [],
        facilities: [],
        seasonal_prices: {
          spring: { weekday: '', weekend: '', peak: '' },
          summer: { weekday: '', weekend: '', peak: '' },
          autumn: { weekday: '', weekend: '', peak: '' },
          winter: { weekday: '', weekend: '', peak: '' },
        },
      },
    ];
  });

  // For non-ecolodge accommodations (general pricing)
  const [generalSeasonalPrices, setGeneralSeasonalPrices] = useState(() => {
    const initialPrices = initialInformations?.data?.pricing_calendars;
    if (initialPrices && initialPrices.length > 0) {
      // Convert array to object format
      return initialPrices.reduce((acc, price) => {
        acc[price.season_name] = {
          weekday: price.weekday_price || '',
          weekend: price.weekend_price || '',
          peak: price.peak_price || '',
        };
        return acc;
      }, {});
    }
    return {
      spring: { weekday: '', weekend: '', peak: '' },
      summer: { weekday: '', weekend: '', peak: '' },
      autumn: { weekday: '', weekend: '', peak: '' },
      winter: { weekday: '', weekend: '', peak: '' },
    };
  });

  const [generalFacilities, setGeneralFacilities] = useState(() => {
    return initialInformations?.data?.facilities || [];
  });
  // -------------------------------------------------------------------------------------------
  // Sixth STEP STATES
  const [isAllowedPets, setIsAllowedPets] = useState(
    initialInformations?.data?.pets_allowed || false,
  );
  const [isAllowedCeremonies, setIsAllowedCeremonies] = useState(
    initialInformations?.data?.ceremonies_allowed || false,
  );
  const [isAllowedDrugs, setIsAllowedDrugs] = useState(
    initialInformations?.data?.smoking_allowed || false,
  );
  const [moreRules, setMoreRules] = useState(initialInformations?.data?.additional_rules || '');
  const [selectedCancellationPolicy, setSelectedCancellationPolicy] = useState(
    initialInformations?.data?.cancellation_policy || '',
  );
  const [shortDiscounts, setShortDiscounts] = useState({
    duration: initialInformations?.data?.short_term_discount_duration || '',
    discount: initialInformations?.data?.short_term_discount_percentage || undefined,
  });
  const [longDiscounts, setLongDiscounts] = useState({
    duration: initialInformations?.data?.long_term_discount_duration || '',
    discount: initialInformations?.data?.long_term_discount_percentage || undefined,
  });
  // -------------------------------------------------------------------------------------------
  // SEVENTH STEP STATES
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [requiresApproval, setRequiresApproval] = useState(false);
  // -------------------------------------------------------------------------------------------
  // GLOBAL STATES
  const setUserInfo = usePublicStore(state => state.setUserInfo);
  // -------------------------------------------------------------------------------------------

  // Dynamic steps based on accommodation type
  const steps = [
    { title: 'اطلاعات کلی', icon: CardIcon, active: 1 },
    { title: 'اطلاعات تکمیلی', icon: CardIconV4, active: 2 },
    { title: 'آپلود تصاویر', icon: GalleryPlusIcon, active: 3 },
    { title: 'توضیحات', icon: BookIcon, active: 4 },
    {
      title: selectedAccomType === 'ecolodge' ? 'اتاق ها' : 'نرخ گذاری',
      icon: BuildingsIcon,
      active: 5,
    },
    { title: 'مقررات و مدیریت تخفیف ها', icon: DocumentIconV3, active: 6 },
    { title: 'تنظیمات نهایی', icon: SettingIcon, active: 7 },
  ];

  let mainContent;
  let content;
  let image;
  let informations = [];

  // Compare times: enterTime must not equal exitTime (by HH:mm)
  const normalizeTime = t => {
    if (!t) return null;
    if (typeof t === 'object' && typeof t.format === 'function') {
      return t.format('HH:mm');
    }
    if (typeof t === 'string') {
      try {
        return new DateObject({ date: t }).format('HH:mm');
      } catch (e) {
        return t;
      }
    }
    return String(t);
  };

  const validationStep1 = () => {
    if (!selectedProvince) {
      toast.error('لطفا ابتدا استان مربوطه را انتخاب کنید..');
      return false;
    }
    if (!selectedCity) {
      toast.error('لطفا ابتدا شهر مربوطه را انتخاب کنید.');
      return false;
    }
    if (!accommodationName || accommodationName.trim() === '') {
      toast.error('لطفا نام اقامتگاه  خود را وارد نمایید.');
      return false;
    }
    if (!address || address.trim() === '') {
      toast.error('لطفا آدرس اقامتگاه وارد نمایید.');
      return false;
    }

    return true;
  };
  const validationStep2 = (formattedEnter, formattedExit) => {
    if (!aboutAccom || aboutAccom.trim() === '') {
      toast.error('لطفا درباره اقامتگاه را وارد کنید.');
      return false;
    }
    if (!selectedAccomType) {
      toast.error('لطفا نوع اقامتگاه را انتخاب کنید.');
      return false;
    }
    if (!selectedAccomSpace) {
      toast.error('لطفا فضای اقامتگاه را انتخاب کنید.');
      return false;
    }
    if (!selectedAccomZone) {
      toast.error('لطفا منطقه اقامتگاه را انتخاب کنید.');
      return false;
    }
    if (!accomLicense) {
      toast.error('لطفا مجوز اقامتگاه را انتخاب کنید.');
      return false;
    }
    if (accomLicense && accomLicense !== 'no_permit') {
      if (!licenseNumber || String(licenseNumber).trim() === '') {
        toast.error('لطفا شماره مجوز را وارد کنید.');
        return false;
      }
      if (!licenseDate) {
        toast.error('لطفا تاریخ اعتبار مجوز را وارد کنید.');
        return false;
      }
    }
    if (!ownershipType) {
      toast.error('لطفا نوع مالکیت را انتخاب کنید.');
      return false;
    }
    if (
      parkingNumber === undefined ||
      parkingNumber === null ||
      String(parkingNumber).trim() === ''
    ) {
      toast.error('لطفا تعداد پارکینگ را وارد کنید.');
      return false;
    }
    if (!initialInformations?.data?.check_in_time) {
      if (!enterTime) {
        toast.error('لطفا ساعت ورود را وارد کنید.');
        return false;
      }
    }

    if (!initialInformations?.data?.check_out_time) {
      if (!exitTime) {
        toast.error('لطفا ساعت خروج را وارد کنید.');
        return false;
      }
    }

    // if (formattedEnter && formattedExit && formattedEnter === formattedExit) {
    //   toast.error('ساعت ورود و خروج نباید برابر باشند.');
    //   return false;
    // }
    return true;
  };

  const validationStep3 = () => {
    if (!files) {
      toast.error('لطفا عکس اقامتگاه خود را آپلود نمایید.');
      return false;
    }
    if (files?.length < 5) {
      toast.error('حداقل 4 عکس فرعی الزامی میباشد.');
      return false;
    }
    return true;
  };
  const validationStep4 = () => {
    if (standardCapacity > maxCapacity) {
      toast.error('ظرفیت استاندارد نمیتواند بیشتر از حداکثر ظرفیت باشد.');
      return false;
    }

    if (!standardCapacity || standardCapacity < 1) {
      toast.error('لطفا ظرفیت استاندارد را وارد نمایید.');
      return false;
    }
    if (!maxCapacity || maxCapacity < 1) {
      toast.error('لطفا حداکثر ظرفیت را وارد نمایید.');
      return false;
    }

    // Validate bedrooms only if NOT ecolodge
    if (selectedAccomType !== 'ecolodge') {
      if (!bedrooms?.length) {
        toast.error('شما باید حداقل 1 اتاق خواب برای اقامتگاه خود وارد نمایید.');
        return false;
      }

      for (let i = 0; i < bedrooms.length; i++) {
        if (!bedrooms[i].room_name || bedrooms[i].room_name.trim() === '') {
          toast.error(`لطفا نام اتاق خواب ${i + 1} را وارد نمایید.`);
          return false;
        }
        if (!bedrooms[i].type) {
          toast.error(`لطفا نوع تخت خواب برای اتاق ${i + 1} را انتخاب نمایید.`);
          return false;
        }
        if (!bedrooms[i].count || bedrooms[i].count < 1) {
          toast.error(`لطفا تعداد تخت برای اتاق ${i + 1} را وارد نمایید.`);
          return false;
        }
      }
    }

    return true;
  };

  const validationStep5 = () => {
    // If ecolodge, validate rooms
    if (selectedAccomType === 'ecolodge') {
      if (!rooms || rooms.length === 0) {
        toast.error('لطفا حداقل یک اتاق اضافه کنید.');
        return false;
      }

      for (let i = 0; i < rooms.length; i++) {
        const room = rooms[i];

        if (!room.name || room.name.trim() === '') {
          toast.error(`لطفا نام اتاق ${i + 1} را وارد کنید.`);
          return false;
        }

        if (!room.min_capacity || room.min_capacity < 1) {
          toast.error(`لطفا حداقل ظرفیت برای اتاق "${room.name}" را وارد کنید.`);
          return false;
        }

        if (!room.max_capacity || room.max_capacity < 1) {
          toast.error(`لطفا حداکثر ظرفیت برای اتاق "${room.name}" را وارد کنید.`);
          return false;
        }

        if (room.min_capacity > room.max_capacity) {
          toast.error(`حداقل ظرفیت نمی‌تواند بیشتر از حداکثر ظرفیت باشد برای اتاق "${room.name}".`);
          return false;
        }

        if (!room.similar_count || room.similar_count < 1) {
          toast.error(`لطفا تعداد اتاق‌های مشابه برای اتاق "${room.name}" را وارد کنید.`);
          return false;
        }

        if (!room.extra_person_rate || Number(room.extra_person_rate) < 10000) {
          toast.error(`نرخ نفر اضافه باید حداقل 10,000 تومان باشد برای اتاق "${room.name}".`);
          return false;
        }

        // Validate images (at least one image is required)
        if (!room.images || room.images.length === 0) {
          toast.error(`لطفا حداقل یک عکس برای اتاق "${room.name}" آپلود کنید.`);
          return false;
        }

        // Validate facilities (at least one should be selected)
        if (!room.facilities || room.facilities.length === 0) {
          toast.error(`لطفا حداقل یک امکانات برای اتاق "${room.name}" انتخاب کنید.`);
          return false;
        }

        // Validate seasonal prices (at least 10,000 toman)
        const seasons = ['spring', 'summer', 'autumn', 'winter'];
        const seasonNames = {
          spring: 'بهار',
          summer: 'تابستان',
          autumn: 'پاییز',
          winter: 'زمستان',
        };
        const priceTypes = ['weekday', 'weekend', 'peak'];
        const priceTypeNames = { weekday: 'وسط هفته', weekend: 'آخر هفته', peak: 'پیک' };

        for (const season of seasons) {
          for (const priceType of priceTypes) {
            const price = room.seasonal_prices?.[season]?.[priceType];
            if (!price || Number(price) < 10000) {
              toast.error(
                `قیمت ${priceTypeNames[priceType]} فصل ${seasonNames[season]} برای اتاق "${room.name}" باید حداقل 10,000 تومان باشد.`,
              );
              return false;
            }
          }
        }
      }
    } else {
      // Validate general pricing for non-ecolodge
      const seasons = ['spring', 'summer', 'autumn', 'winter'];
      const seasonNames = {
        spring: 'بهار',
        summer: 'تابستان',
        autumn: 'پاییز',
        winter: 'زمستان',
      };
      const priceTypes = ['weekday', 'weekend', 'peak'];
      const priceTypeNames = { weekday: 'وسط هفته', weekend: 'آخر هفته', peak: 'پیک' };

      for (const season of seasons) {
        for (const priceType of priceTypes) {
          const price = generalSeasonalPrices?.[season]?.[priceType];
          if (!price || price.trim() === '') {
            toast.error(
              `لطفا قیمت ${priceTypeNames[priceType]} فصل ${seasonNames[season]} را وارد کنید.`,
            );
            return false;
          }
          if (Number(price) < 10000) {
            toast.error(
              `قیمت ${priceTypeNames[priceType]} فصل ${seasonNames[season]} باید حداقل 10,000 تومان باشد.`,
            );
            return false;
          }
        }
      }

      // Validate facilities
      if (!generalFacilities || generalFacilities.length === 0) {
        toast.error('لطفا حداقل یک امکانات برای اقامتگاه انتخاب کنید.');
        return false;
      }
    }

    return true;
  };

  const validationStep6 = () => {
    if (!selectedCancellationPolicy) {
      toast.error('لطفا سیاست لغو رزرو را انتخاب کنید.');
      return false;
    }

    if (shortDiscounts.discount === undefined || !shortDiscounts.duration) {
      toast.error('لطفا تخفیف رزرو کوتاه مدت را انتخاب کنید.');
      return false;
    }

    if (longDiscounts.discount === undefined || !longDiscounts.duration) {
      toast.error('لطفا تخفیف رزرو بلند مدت را انتخاب کنید.');
      return false;
    }

    return true;
  };

  const validationStep7 = () => {
    if (!termsAccepted) {
      toast.error('لطفا قوانین وب سایت را بپذیرید.');
      return false;
    }
    return true;
  };

  const handleSubmitAdd = async () => {
    console.log('permit_number :', licenseNumber);
    console.log('permit_type :', accomLicense);

    const token = await getToken();
    // ----------------------------------------------------------------------------
    if (step === 1) {
      // VALIDATION FOR FIRST STEP IS PROVINCE AND CITY AND NAME AND ADDRESS
      if (!validationStep1()) return;

      // ----------------------------------------------------------------------------
      // PARSING DATA
      const parsedProvince = JSON.parse(selectedProvince);
      const parsedCity = JSON.parse(selectedCity);
      const parsedVillage = selectedVillage ? JSON.parse(selectedVillage) : selectedVillage;
      // ----------------------------------------------------------------------------
      // SENDING REQUEST
      setIsLoading(true);
      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 1, {
        name: accommodationName,
        address,
        province_id: parsedProvince.id,
        city_id: parsedCity.id,
        village_id: parsedVillage?.id || null,
        latitude: direction[0],
        longitude: direction[1],
      });

      if (addAccomRes) {
        setStep(prevState => prevState + 1);
      } else if (addAccomErr) {
        console.log('add accom err :', addAccomErr);
        toast.error('در ثبت اطلاعات شما با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 2) {
      const formattedEnter =
        initialInformations?.data?.check_in_time && !enterTime
          ? initialInformations?.data?.check_in_time
          : formatEnglishNumberText(normalizeTime(enterTime));

      const formattedExit =
        initialInformations?.data?.check_out_time && !exitTime
          ? initialInformations?.data?.check_out_time
          : formatEnglishNumberText(normalizeTime(exitTime));

      const formattedLicenseDate = initialInformations?.data?.permit_expiry_date
        ? licenseDate
        : licenseDate
          ? formatEnglishNumberText(licenseDate?.format('YYYY/MM/DD'))
          : null;

      // VALIDATIONS FOR STEP 2 (required fields marked with *)
      if (!validationStep2(formattedEnter, formattedExit)) return;
      // ----------------------------------------------------------------------------
      // SEND DATA
      setIsLoading(true);
      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 2, {
        description: aboutAccom,
        type: selectedAccomType,
        space_type: selectedAccomSpace,
        area_type: selectedAccomZone,
        permit_type: accomLicense,
        permit_number: licenseNumber && accomLicense !== 'no_permit' ? licenseNumber : null,
        permit_expiry_date: formattedLicenseDate,
        ownership_type: ownershipType,
        parking_count: parkingNumber,
        check_in_time: formattedEnter,
        check_out_time: formattedExit,
      });
      if (addAccomRes) {
        setStep(prevState => prevState + 1);
      } else if (addAccomErr) {
        console.log('add accom err :', addAccomErr);
        toast.error('در ثبت اطلاعات شما با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 3) {
      const mainImageFile = files[0] || null; // فایل اصلی
      const otherImageFiles = files.slice(1, 5); // بقیه تصاویر (حداقل 4 تا)

      // VALIDATIONS FOR STEP 3
      if (!validationStep3()) return;

      setIsLoading(true);

      // ساخت FormData
      const formData = new FormData();
      if (mainImageFile) {
        formData.append('main_images', mainImageFile); // فیلد اصلی
      }

      otherImageFiles.forEach((file, index) => {
        formData.append('images[]', file); // اضافه کردن چند فایل
      });

      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 3, formData, {
        'Content-Type': 'multipart/form-data',
      });

      if (addAccomRes) {
        setStep(prevState => prevState + 1);
      } else if (addAccomErr) {
        console.log('add Accom err :', addAccomErr);
        console.log(addAccomErr?.message || addAccomErr);
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 4) {
      // VALIDATIONS FOR STEP 4
      if (!validationStep4()) return;

      setIsLoading(true);

      // Prepare data based on accommodation type
      const bodyData = {
        standard_capacity: standardCapacity,
        max_capacity: maxCapacity,
        land_area: landArea || null,
        area: area || null,
      };

      // Only include sleeping_spaces if NOT ecolodge
      if (selectedAccomType !== 'ecolodge') {
        bodyData.sleeping_spaces = bedrooms.map(bedroom => ({
          room_name: bedroom.room_name,
          type: bedroom.type,
          count: bedroom.count,
        }));
      }

      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 4, bodyData);

      if (addAccomRes) {
        setStep(prevState => prevState + 1);
      } else if (addAccomErr) {
        console.log('add accom err :', addAccomErr);
        toast.error('در ثبت اطلاعات شما با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 5) {
      // VALIDATIONS FOR STEP 5
      if (!validationStep5()) return;

      setIsLoading(true);

      if (selectedAccomType === 'ecolodge') {
        // For ecolodge: send rooms data
        console.log('========== STEP 5 - Rooms State Before Processing ==========');
        console.log('Rooms State:', JSON.stringify(rooms, null, 2));

        const formData = new FormData();

        rooms.forEach((room, index) => {
          formData.append(`rooms[${index}][name]`, room.name);
          formData.append(`rooms[${index}][min_capacity]`, room.min_capacity);
          formData.append(`rooms[${index}][max_capacity]`, room.max_capacity);
          formData.append(`rooms[${index}][extra_person_price]`, Number(room.extra_person_rate));
          formData.append(`rooms[${index}][count]`, room.similar_count);
          formData.append(`rooms[${index}][description]`, room.description || '');

          // Facilities
          if (room.facilities && room.facilities.length > 0) {
            room.facilities.forEach(facilityId => {
              formData.append(`rooms[${index}][facilities][]`, facilityId);
            });
          }

          // Pricing calendars
          const seasonalPrices = room.seasonal_prices || {
            spring: { weekday: '', weekend: '', peak: '' },
            summer: { weekday: '', weekend: '', peak: '' },
            autumn: { weekday: '', weekend: '', peak: '' },
            winter: { weekday: '', weekend: '', peak: '' },
          };

          const seasons = ['spring', 'summer', 'autumn', 'winter'];
          seasons.forEach((season, seasonIndex) => {
            const prices = seasonalPrices[season] || { weekday: '', weekend: '', peak: '' };

            formData.append(
              `rooms[${index}][pricing_calendars][${seasonIndex}][season_name]`,
              season,
            );
            formData.append(
              `rooms[${index}][pricing_calendars][${seasonIndex}][weekday_price]`,
              prices.weekday || '',
            );
            formData.append(
              `rooms[${index}][pricing_calendars][${seasonIndex}][weekend_price]`,
              prices.weekend || '',
            );
            formData.append(
              `rooms[${index}][pricing_calendars][${seasonIndex}][peak_price]`,
              prices.peak || '',
            );
          });

          // Images
          if (room.images && room.images.length > 0) {
            room.images.forEach(image => {
              if (image instanceof File) {
                formData.append(`rooms[${index}][images][]`, image);
              }
            });
          }
        });

        const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 5, formData, {
          'Content-Type': 'multipart/form-data',
        });

        if (addAccomRes) {
          setStep(prevState => prevState + 1);
        } else if (addAccomErr) {
          console.log('ERROR :', addAccomErr);
          toast.error('در ثبت اطلاعات اتاق‌ها با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
        }
      } else {
        // For non-ecolodge: send general pricing and facilities
        console.log('========== STEP 5 - General Pricing Before Processing ==========');
        console.log('General Seasonal Prices:', generalSeasonalPrices);
        console.log('General Facilities:', generalFacilities);

        const bodyData = {
          pricing_calendars: [],
          facilities: generalFacilities,
        };

        // Convert seasonal prices to array
        const seasons = ['spring', 'summer', 'autumn', 'winter'];
        seasons.forEach(season => {
          const prices = generalSeasonalPrices[season] || {
            weekday: '',
            weekend: '',
            peak: '',
          };
          bodyData.pricing_calendars.push({
            season_name: season,
            weekday_price: Number(prices.weekday),
            weekend_price: Number(prices.weekend),
            peak_price: Number(prices.peak),
          });
        });

        console.log('Body Data:', bodyData);

        const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 5, bodyData);

        if (addAccomRes) {
          setStep(prevState => prevState + 1);
        } else if (addAccomErr) {
          console.log('ERROR :', addAccomErr);
          toast.error('در ثبت اطلاعات نرخ‌گذاری با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
        }
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 6) {
      // VALIDATIONS FOR STEP 6
      if (!validationStep6()) return;

      setIsLoading(true);

      const bodyData = {
        rules: [
          {
            rule_key: 'party_music_rule',
            value: isAllowedCeremonies ? 'allowed' : 'forbidden',
          },
          {
            rule_key: 'smoking_rule',
            value: isAllowedDrugs ? 'allowed' : 'forbidden',
          },
          {
            rule_key: 'home_responsibility_rule',
            value: isAllowedPets ? 'allowed' : 'forbidden',
          },
        ],
        discount_rules: [
          {
            title: 'short',
            min_days: shortDiscounts.duration ? Number(shortDiscounts.duration) : 0,
            discount_percent:
              shortDiscounts.discount !== undefined ? Number(shortDiscounts.discount) : 0,
          },
          {
            title: 'long',
            min_days: longDiscounts.duration ? Number(longDiscounts.duration) : 0,
            discount_percent:
              longDiscounts.discount !== undefined ? Number(longDiscounts.discount) : 0,
          },
        ],
        cancel_policy: selectedCancellationPolicy,
        additional_rules: moreRules || null,
      };

      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 6, bodyData);

      if (addAccomRes) {
        setStep(prevState => prevState + 1);
      } else if (addAccomErr) {
        console.log('ERROR :', addAccomErr);
        toast.error(
          'در ثبت اطلاعات مقررات و تخفیف‌ها با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.',
        );
      }
    }
    // ----------------------------------------------------------------------------
    if (step === 7) {
      // VALIDATIONS FOR STEP 7
      if (!validationStep7()) return;

      setIsLoading(true);

      const bodyData = {
        requires_approval: requiresApproval,
        terms_accepted: termsAccepted,
      };

      const { addAccomRes, addAccomErr } = await addAccommodation(token, id, 7, bodyData);

      if (addAccomRes) {
        // Set active role to boombaan
        setActiveRole('boombaan');
        const token = await getToken();
        // Update user type from 0 to 1 in cookies
        SaveTokenUser(token, JSON.stringify(addAccomRes.user));
        setUserInfo(addAccomRes.user);

        toast.success('اقامتگاه شما با موفقیت ثبت شد!');
        router.push('/profile/host/accommodations');
        // You can add redirect logic here if needed
      } else if (addAccomErr) {
        console.log('ERROR :', addAccomErr);
        toast.error('در ثبت نهایی اقامتگاه با مشکل مواجه شدیم. لطفا دوباره امتحان کنید.');
      }
    }
    // ----------------------------------------------------------------------------

    setIsLoading(false);
  };

  switch (step) {
    case 1:
      content = (
        <GeneralInformationsForms
          selectedCity={selectedCity}
          selectedProvince={selectedProvince}
          selectedVillage={selectedVillage}
          accommodationName={accommodationName}
          address={address}
          direction={direction}
          setSelectedCity={setSelectedCity}
          setSelectedProvince={setSelectedProvince}
          setSelectedVillage={setSelectedVillage}
          setAccommodationName={setAccommodationName}
          setAddress={setAddress}
          setDirection={setDirection}
        />
      );
      image = {
        src: '/assets/img/background/step-1-back.png',
        alt: 'add accommodation step 1',
      };
      informations = [
        'آدرس اقامتگاه را دقیق وارد نمایید تا مسافر بعد از رزرو به راحتی بتواند آدرس را پیدا کند.',
        'لوکیشن ثبت شده برای مهمانان ارسال میشود.طبق ضمانت بومیرو هرگونه مغایرت باعث لغو رزرو میشود.',
      ];
      break;
    case 2:
      content = (
        <AdditionalInformationsForms
          aboutAccom={aboutAccom}
          selectedAccomType={selectedAccomType}
          selectedAccomSpace={selectedAccomSpace}
          selectedAccomZone={selectedAccomZone}
          accomLicense={accomLicense}
          licenseNumber={licenseNumber}
          licenseDate={licenseDate}
          ownershipType={ownershipType}
          parkingNumber={parkingNumber}
          enterTime={enterTime}
          exitTime={exitTime}
          setAboutAccom={setAboutAccom}
          setSelectedAccomType={setSelectedAccomType}
          setSelectedAccomSpace={setSelectedAccomSpace}
          setSelectedAccomZone={setSelectedAccomZone}
          setAccomLicense={setAccomLicense}
          setLicenseNumber={setLicenseNumber}
          setLicenseDate={setLicenseDate}
          setOwnershipType={setOwnershipType}
          setParkingNumber={setParkingNumber}
          setEnterTime={setEnterTime}
          setExitTime={setExitTime}
          enterPlaceholder={initialInformations?.data?.check_in_time}
          exitPlaceholder={initialInformations?.data?.check_out_time}
        />
      );
      image = {
        src: '/assets/img/background/step-2-back.png',
        alt: 'add accommodation step 2',
      };
      informations = [
        'حداکثر کاراکتر مجاز 1000',
        'اتاق مشترک : وضعیتی است که در آن یک اتاق به چند نفر به صورت مشترک اختصاص میابد .به عنوان مثال اتاق مشترک یک هاستل با چند تخت طبقاتی',
        'اتاق خصوصی : به یک نفر میهمان اختصاص داده میشود و سایر فضاها همچون آشپزخانه سالن و حیاط منزل به صورت مشترک با میزبان یا سایر میهمانان مورد استفاده قرار میگیرد.',
        'نیمه دربست : در این حالت یک واحد مسکونی در اختیار میهمان قرار میگیرد ولی مواردی همچون ورودی منزل و حیاط یا محوطه با میزبان یا سایر میهمانان مشترک میباشد.',
        'دربست : در این حالت اقامتگاه به صورت کامل مستقل و در اختیار میهمان قرار میگیرد.',
      ];
      break;
    case 3:
      content = <UploadImagesForms files={files} setFiles={setFiles} />;
      image = {
        src: '/assets/img/background/step-3-back.png',
        alt: 'add accommodation step 3',
      };
      informations = ['حداقل چهار عکس فرعی الزامی است.', 'فرمت عکس باید png . jpeg باشد.'];
      break;
    case 4:
      content = (
        <DescriptionsForms
          standardCapacity={standardCapacity}
          setStandardCapacity={setStandardCapacity}
          maxCapacity={maxCapacity}
          setMaxCapacity={setMaxCapacity}
          bedrooms={bedrooms}
          setBedrooms={setBedrooms}
          landArea={landArea}
          setLandArea={setLandArea}
          area={area}
          setArea={setArea}
          selectedAccomType={selectedAccomType}
        />
      );
      image = {
        src: '/assets/img/background/step-4-back.png',
        alt: 'add accommodation step 4',
      };
      informations = [
        'اگر تعداد میهمانان بیشتر از ظرفیت استاندارد باشد هزینه نفر اضافه اعمال میشود.',
      ];
      break;
    case 5:
      if (selectedAccomType === 'ecolodge') {
        content = <RoomsForms rooms={rooms} setRooms={setRooms} />;
        informations = [
          `در این صفحه اقلام ایمنی منزل که در هنگام اضطرار مورد نیاز میهمانان میباشد را مشخص کنید .مواردی همچون :
مکان کپسول آتش نشانی/مکان شیر گاز اصلی ساختمان/خروجی به پله های اضطراری آپارتمان/شماره تماس آتش نشانی و اورژانس
در صورتی که موارد بیشتری وجود دارد در کادر موارد بیشتر اضافه کنید.
همچنین بهتر است موارد فوق را در برگه ای پرینت کرده و در اقامتگاه خود در معرض دید میهمانان قرار دهید.`,
        ];
      } else {
        content = (
          <PricingForm
            seasonalPrices={generalSeasonalPrices}
            setSeasonalPrices={setGeneralSeasonalPrices}
            facilities={generalFacilities}
            setFacilities={setGeneralFacilities}
          />
        );
        informations = [
          'قیمت‌های فصلی برای اقامتگاه خود را مشخص کنید.',
          'حداقل قیمت مجاز 10,000 تومان است.',
          'انتخاب امکانات اقامتگاه الزامی است.',
        ];
      }
      image = {
        src: '/assets/img/background/step-5-back.png',
        alt: 'add accommodation step 5',
      };
      break;

    case 6:
      content = (
        <LawsAndDiscountsForms
          isAllowedPets={isAllowedPets}
          setIsAllowedPets={setIsAllowedPets}
          isAllowedCeremonies={isAllowedCeremonies}
          setIsAllowedCeremonies={setIsAllowedCeremonies}
          isAllowedDrugs={isAllowedDrugs}
          setIsAllowedDrugs={setIsAllowedDrugs}
          moreRules={moreRules}
          setMoreRules={setMoreRules}
          selectedCancellationPolicy={selectedCancellationPolicy}
          setSelectedCancellationPolicy={setSelectedCancellationPolicy}
          shortDiscounts={shortDiscounts}
          setShortDiscounts={setShortDiscounts}
          longDiscounts={longDiscounts}
          setLongDiscounts={setLongDiscounts}
        />
      );
      image = {
        src: '/assets/img/background/step-6-back.png',
        alt: 'add accommodation step 6',
      };
      informations = [
        'تعیین و درج مقررات اقامتگاه به صورت گویا و شفاف باعث حداقل شدن مشکلات آینده خواهد شد.توجه داشته باشید که تنها میمهانانی که تمامی مقررات اقامتگاه شما را میپذیرند قادر به رزرو اقامتگاه خواهند بود.لذا با رعایت تعادل میزان کمتری میهمان از دست خواهید داد.',
        'در قسمت سیاسیت لغو رزرو میزبان تععین خواهد کرد در صورتی که میهمان رزرو قطعی شده خود را لغو کند چه مبلغی از اجاره بها به میمهان قابل برگشت خواهد بود .سیاست لغو رزرو هر اقامتگاه در نمایه آن اقامتگاه و همچنین در سند رزرو ثبت میشودو برای میهمان و میزبان قابل مشاهده خواهد بود .لذا میهمان پیش از رزرو اقامتگاه و یا لغو رزرو از عواقب مالی آن اگاه خواهد بود. در صورت لغو رزرو قطعی هرگونه بازگشت وجه مطابق مقررات لغو رزرو همان اقامتگاه انجام خواهد شد.',
        `در قسمت رزرو کوتاه و بلند مدت می توانید با تعیین 2 پیشنهاد تخفیف برای رزروهای چند روزه میهمانان خود را به رزرو بلند مدت تشویق کنید به عنوان مثال :
10 درصد تخفیف برای رزرو بیشتر از 3 روز
20 درصد تخفیف برای رزرو بیشتر از 8 روز`,
      ];
      break;

    case 7:
      content = (
        <>
          {/* Pending Approval Message */}
          {isPendingApproval && (
            <div className="mb-6 flex w-full flex-col gap-[16px] rounded-[8px] bg-[#FEF3E4] p-[20px]">
              <div className="flex items-start gap-[12px]">
                <Icon name={InfoCircleIcon} className="icon-secondary h-[24px] w-[24px] flex-shrink-0" />
                <div className="flex flex-col gap-[8px]">
                  <h3 className="text-txt-900 text-right text-[16px] font-[600]">
                    اقامتگاه شما در انتظار تایید است
                  </h3>
                  <p className="text-txt-700 text-right text-[14px] leading-[24px]">
                    اقامتگاه شما با موفقیت ثبت شده و در حال حاضر در انتظار بررسی و تایید توسط تیم
                    بومیرو می‌باشد. پس از تایید، اقامتگاه شما در سایت منتشر خواهد شد و قابل رزرو
                    می‌باشد.
                  </p>
                  <p className="text-txt-600 text-right text-[13px]">
                    ⏱️ زمان تقریبی بررسی: 24 تا 48 ساعت کاری
                  </p>
                </div>
              </div>
            </div>
          )}
          
          <FinalSettingsForms
            termsAccepted={termsAccepted}
            setTermsAccepted={setTermsAccepted}
            requiresApproval={requiresApproval}
            setRequiresApproval={setRequiresApproval}
            isPendingApproval={isPendingApproval}
          />
        </>
      );
      image = {
        src: '/assets/img/background/step-7-back.png',
        alt: 'add accommodation step 7',
      };
      informations = [
        'پذیرش قوانین و مقررات وب سایت برای فعالیت در سایت بومیرو بعنوان میهمان یا میزبان الزامی است.',
      ];
      break;

    default:
      return;
  }

  mainContent = (
    <>
      <AddAccommodationSteps
        step={step}
        setStep={setStep}
        setShowContent={setShowContent}
        steps={steps}
      />

      <div className="grid w-full grid-cols-1 items-start justify-start gap-[16px] rounded-[8px] bg-[#FEF3E4] p-[16px] lg:hidden">
        {informations.map((info, index) => (
          <div className="flex items-start justify-start gap-[8px]" key={index}>
            <Icon name={InfoCircleIcon} className="icon-secondary icon-15-24" />
            <p className="text-txt-500 text-justify text-[14px] font-[600]">{info}</p>
          </div>
        ))}
      </div>

      <section className="flex-center w-full flex-col gap-[32px] rounded-[12px] bg-white py-[34px]">
        <div className="flex-start border-txt-200 w-full border-b px-[32px] pb-[24px]">
          <p className="text-[18px] font-[600] text-[#0c0c0c]">لطفا اطلاعات زیر را کامل کنید.</p>
        </div>
        <div className="grid w-full grid-cols-1 items-start justify-center gap-[24px] px-[32px] lg:grid-cols-3">
          <div className="col-span-2 grid grid-cols-1 items-start justify-start gap-[32px]">
            {content}

            <div className={`flex w-full items-center justify-end gap-[16px] whitespace-nowrap`}>
              {step > 1 ? (
                <button
                  className="flex-center bg-back-200 border-txt-400 h-[48px] w-[50%] cursor-pointer gap-[4px] rounded-[8px] border p-[4px_16px] sm:max-w-[188px] lg:w-[30%] lg:max-w-[162px]"
                  onClick={() => {
                    // If coming back from step 6 and NOT ecolodge, skip step 5
                    if (step === 6 && selectedAccomType !== 'ecolodge') {
                      setStep(4);
                    } else {
                      setStep(prevState => prevState - 1);
                    }
                  }}
                >
                  <Icon name={ArrowRightIcon} className="icon-txt-500 icon-24" />
                  <p className="text-txt-500 text-[16px]">بازگشت به قبلی</p>
                </button>
              ) : null}

              {/* Show "Go to accommodations" button if pending approval in step 7 */}
              {isPendingApproval && step === 7 ? (
                <button
                  className="flex-center bg-brand-primary h-[48px] w-[50%] cursor-pointer gap-[4px] rounded-[8px] p-[4px_16px] sm:max-w-[240px] lg:w-auto lg:max-w-[240px]"
                  onClick={() => router.push('/profile/host/accommodations')}
                >
                  <p className="text-[16px] text-white">بازگشت به لیست اقامتگاه‌ها</p>
                  <Icon name={ArrowCircleLeftV2} className="icon-white icon-24" />
                </button>
              ) : (
                <button
                  className={`flex-center bg-brand-primary h-[48px] w-[50%] cursor-pointer gap-[4px] rounded-[8px] p-[4px_16px] sm:max-w-[188px] lg:w-[30%] lg:max-w-[162px]`}
                  onClick={handleSubmitAdd}
                >
                  {isLoading ? (
                    <DotsLoading dotClassName="!bg-white" />
                  ) : (
                    <>
                      <p className="text-[16px] text-white">مرحله بعدی</p>
                      <Icon name={ArrowCircleLeftV2} className="icon-white icon-24" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
          <InfoBox image={image} informations={informations} />
        </div>
      </section>
    </>
  );

  if (isMobile) {
    if (!showContent) {
      return (
        <AddAccommodationStepsMobile
          setShowContent={setShowContent}
          steps={steps}
          step={step}
          setStep={setStep}
        />
      );
    } else {
      return mainContent;
    }
  }

  return mainContent;
}

export default AddAccommodationContent;
