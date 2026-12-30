'use client';

import Image from 'next/image';
import CustomRangePickerV2 from '@/components/ui/datepicker/CustomDatepicker';
import { CounterPopover } from '@/components/ui/popover';
import { CustomDatepicker, CustomRangePicker } from '../datepicker';
import { useEffect, useRef, useState } from 'react';
import Icon from '../icon';
import {
  CalendarIcon,
  CalendarIconOutline,
  CalendarIconV2,
  CalendarIconV3,
  CardIcon,
  CardIconV2,
  CloseCircleIcon,
  CloseIcon,
  GalleryIcon,
  InfoCircleIcon,
  MessagesIcon,
  PointingArrow,
  ReceiptIcon,
  TicketIcon,
  TicketIconV2,
  UsersIcon,
} from '@/icons';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../shadcn/dialog';
import { useParams, useRouter } from 'next/navigation';
import { usePublicStore } from '@/app/store/publicStore';
import http from '@/app/api/axiosInstance';
import toast from 'react-hot-toast';
import { Input } from '../shadcn/input';
import { DotsLoading, SpinLoading } from '../loading';
import { Receipt, TourReceipt } from '../receipt';
import { ReserveSteps } from '../steps';
import { groupByField } from '@/lib/utils';
import { Drawer, DrawerClose, DrawerContent, DrawerFooter, DrawerTitle } from '../shadcn/drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { Button } from '../shadcn/button';
import { getUserProfile } from '@/lib/server/actions/profile';
import { calculatePriceAccom } from '@/lib/server/actions/reservation';
import { DiscountButton } from '../button';
import { getToken } from '@/lib/server/actions/cookies';
import { CustomDrawer, ReserveStepsDrawer } from '../drawer';
import Link from 'next/link';

function ReservationBox({ finalPrice, price, discount, type, max, receiverId }) {
  // PARAMS
  const params = useParams();
  const [step, setStep] = useState(1);
  const [openDrawer, setOpenDrawer] = useState(false);
  const accomDate = usePublicStore(state => state.accomDate);
  const setAccomDate = usePublicStore(state => state.setAccomDate);
  const [receipt, setReceipt] = useState([]);
  const [adultsCount, setAdultsCount] = useState(0);
  const [babysCount, setBabysCount] = useState(0);
  const [confirmCounts, setConfirmCounts] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [samePrices, setSamePrices] = useState([]);
  const [openReservationBox, setOpenReservationBox] = useState(false);
  const [loading, setLoading] = useState(false);
  const [minMax, setMinMax] = useState({ min: 1, max });
  const [error, setError] = useState({
    counter: '',
    datepicker: '',
  });
  // Zustand States
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const roomId = usePublicStore(state => state.roomId);
  const roomDetails = usePublicStore(state => state.roomDetails);
  const quickReserveAdults = usePublicStore(state => state.quickReserveAdults);
  const quickReserveBabys = usePublicStore(state => state.quickReserveBabys);
  const triggerReservation = usePublicStore(state => state.triggerReservation);
  const setTriggerReservation = usePublicStore(state => state.setTriggerReservation);
  const setQuickReserveAdults = usePublicStore(state => state.setQuickReserveAdults);
  const setQuickReserveBabys = usePublicStore(state => state.setQuickReserveBabys);
  const setDateSelectedFromCalendar = usePublicStore(state => state.setDateSelectedFromCalendar);
  const isDesktop = useMediaQuery('only screen and (max-width:1024px)');

  // Refs
  const dataFetchedRef = useRef(false);
  const [isSliderVisible, setIsSliderVisible] = useState(false);

  // Wrapper برای setAccomDate که flag را هم false می‌کند
  const handleSetAccomDate = date => {
    setAccomDate(date);
    // مطمئن شویم که از ReservationBox انتخاب شده، نه از AccomCalendar
    setDateSelectedFromCalendar(false);
  };

  // Hide reservation box on mobile when MoreAccommodationsSlider is visible
  useEffect(() => {
    const sliderElement = document.getElementById('more-accommodations-slider');
    if (!sliderElement) return;

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          setIsSliderVisible(entry.isIntersecting);
        });
      },
      {
        threshold: 0.01, // Trigger when 10% of the slider is visible
        rootMargin: '0px',
      },
    );

    observer.observe(sliderElement);

    return () => {
      observer.disconnect();
    };
  }, []);

  // Breakpoints using js
  const handleCalcPrice = async () => {
    if (type === 'tour') {
      // Handle tour invoice calculation
      const guests = Number(adultsCount + babysCount);

      const payload = {
        guests,
        babys_count: babysCount,
        adults_count: adultsCount,
        tour_id: params.id,
      };

      try {
        const token = await getToken();
        const response = await http({
          url: `/Tour/invoice`,
          method: 'POST',
          data: payload,
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: 'application/json',
          },
        });

        if (response.data.response === 200) {
          setReceipt(response.data);
          setShowReceipt(true);
          setLoading(false);
          setConfirmCounts(false);
        } else {
          toast.error('در محاسبه قیمت تور با مشکل مواجه شدیم!');
        }
      } catch (error) {
        toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
        console.error('Tour invoice calculation failed:', error);
      }
    } else {
      // Handle accommodation price calculation (existing logic)
      if (!accomDate?.[0] || !accomDate?.[1]) return;

      const checkin = accomDate[0].format('YYYY-MM-DD');
      const checkout = accomDate[1].format('YYYY-MM-DD');
      const guests = Number(adultsCount + babysCount);

      const payload = {
        checkin,
        checkout,
        guests,
        babys_count: babysCount,
        adults_count: adultsCount,
        ...(type === 'ecolodge' ? { room_id: roomId } : { accommodation_id: params.id }),
      };

      const { calcRes, calcErr } = await calculatePriceAccom(payload);

      if (calcRes) {
        const groupPrices = groupByField(calcRes.bill.nights, 'price_after_discount');
        setSamePrices(groupPrices);
        setReceipt(calcRes);
        setShowReceipt(true);
        setLoading(false);
        setConfirmCounts(false);
      } else if (calcErr) {
        toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
      }
    }
    setLoading(false);
  };

  const handleReserve = async () => {
    if (dataFetchedRef.current) {
      setOpenReservationBox(true);
      setOpenDrawer(false);
      return;
    }

    let hasError = false;
    const errors = {};

    // اعتبارسنجی تاریخ (فقط برای اقامتگاه‌ها)
    if (type !== 'tour' && (!accomDate || accomDate.length !== 2)) {
      errors.datepicker = 'لطفا تاریخ ورود و خروج را انتخاب کنید';
      hasError = true;
    }

    // اعتبارسنجی نفرات
    if (adultsCount < 1) {
      errors.counter = 'لطفا تعداد نفرات را انتخاب کنید';
      hasError = true;
    }

    if (hasError) {
      setError(errors);
      return;
    }

    // بررسی توکن
    const token = await getToken();
    if (!token) {
      toast.error('برای ثبت رزرو ابتدا وارد حساب کاربری خود شوید!');
      setShowLogin(true);
      return;
    }

    setConfirmCounts(true);
    setLoading(true);

    const { getRes, getErr } = await getUserProfile(token);

    if (getRes.response === 200) {
      dataFetchedRef.current = true;
      handleCalcPrice();
    } else if (getErr) {
      toast.error('برای ثبت رزرو ابتدا وارد حساب کاربری خود شوید!');
      setShowLogin(true);
      setLoading(false);
    }
  };

  const handleOpenDrawer = state => {
    setOpenDrawer(state);
  };
  useEffect(() => {
    if (type === 'tour') {
      // For tours, only check guest count since dates are fixed
      if (adultsCount >= 1 && confirmCounts) {
        handleReserve();
        setError({ datepicker: '', counter: '' });
      }
    } else {
      // For accommodations, check both dates and guest count
      if (accomDate?.length == 2 && adultsCount >= 1 && confirmCounts) {
        handleReserve();
        setError({ datepicker: '', counter: '' });
      }
    }
  }, [accomDate, adultsCount, confirmCounts, type]);

  // Clear values on room change
  useEffect(() => {
    setAdultsCount(0);
    setBabysCount(0);
    setConfirmCounts(false);
    setShowReceipt(false);
    setAccomDate([]);
  }, [roomId]);

  // Handle quick reservation from calendar dialog
  useEffect(() => {
    if (triggerReservation && quickReserveAdults > 0 && accomDate?.length === 2) {
      // تنظیم نفرات از dialog
      setAdultsCount(quickReserveAdults);
      setBabysCount(quickReserveBabys);
      
      // تنظیم confirmCounts برای تریگر کردن handleReserve
      setConfirmCounts(true);
      
      // Reset trigger
      setTriggerReservation(false);
      
      // Reset quick reserve counts
      setQuickReserveAdults(0);
      setQuickReserveBabys(0);
    }
  }, [triggerReservation, quickReserveAdults, quickReserveBabys, accomDate]);

  return (
    <>
      <section 
        data-reservation-box
        className="relative hidden h-full w-full flex-col items-center justify-center rounded-[16px] border border-[#E0E6F2] bg-white md:flex"
      >
        {/* ------------------------------------------------------ */}
        {/* Icon Removed  */}
        {/* <div className="mt-[10px] h-[95px] w-[95px]">
             <Image
                src={LogoIcon}
                   alt="logo"
                 height={95}
                 width={95}
                    className="h-full w-full"
                      />
              </div> */}
        {/* ------------------------------------------------------ */}

        {/* ------------------------------------------------------ */}
        <div className="flex-center w-full flex-col p-[10px]">
          <div className="flex-center w-[90%] flex-col">
            <div className="flex-between bg-secondary-shade-900 z-10 h-[40px] w-full rounded-[4px] px-[10px]">
              <p className="text-[14px] font-[600] text-white">نرخ هر شب از :</p>
              <p className="text-[14px] font-[600] text-white">
                {Number(price).toLocaleString('fa-IR')} تومان
              </p>
            </div>
            {discount ? (
              <div className="flex-between mt-[-2px] h-[40px] w-full rounded-[0px_0px_4px_4px] bg-[#ffc94d] px-[10px]">
                <span className="bg-error-500 flex-center h-[25px] w-auto rounded-[32px] p-[8px] text-[14px] font-[600] text-white">
                  {discount}
                </span>
                <p className="text-[14px] font-[600] text-white">
                  {Number(finalPrice).toLocaleString('fa-IR')} تومان
                </p>
              </div>
            ) : null}
          </div>
          <div className="flex-center datepicker-full mt-[15px] w-[90%] flex-col gap-[12px]">
            <CustomDatepicker
              withChildren={true}
              className="datepicker-days-full-v1 datepicker-days-full-ml w-full"
              datepickerClassName="sm:!h-[48px]"
              placeholder="تاریخ ورود و خروج"
              date={accomDate}
              setDate={handleSetAccomDate}
              error={error.datepicker}
              type={type}
            />
            <CounterPopover
              placeholder="تعداد نفرات"
              className="sm:h-[48px]"
              adultsCount={adultsCount}
              setAdultsCount={setAdultsCount}
              babysCount={babysCount}
              setBabysCount={setBabysCount}
              error={error.counter}
              onDeleteCounts={() => {
                setAdultsCount(0);
                setBabysCount(0);
                setConfirmCounts(false);
              }}
              onApplyCounts={() => {
                const babyGuestsMinusOne = babysCount ? Number(babysCount - 1) : Number(babysCount);
                const totalGuests = Number(adultsCount) + babyGuestsMinusOne;
                if (roomId) {
                  if (totalGuests > roomDetails.max) {
                    setAdultsCount(0);
                    setBabysCount(0);
                    setConfirmCounts(false);
                    toast.error('لطفا به حداقل و حداکثر ظرفیت اتاق موردنظر دقت بفرمایید.');
                    return;
                  }
                } else {
                  if (totalGuests > max) {
                    setAdultsCount(0);
                    setBabysCount(0);
                    setConfirmCounts(false);
                    toast.error('تعداد افراد با ظرفیت این اقامتگاه مطابقت ندارد.');
                    return;
                  }
                }

                // فقط اگر شرایط درست بود این‌ها اجرا می‌شن
                setConfirmCounts(true);
                dataFetchedRef.current = false;
              }}
              fullWidth
            />
          </div>
          {loading ? (
            <div className="flex-center relative mt-[20px] w-full">
              <DotsLoading />
            </div>
          ) : showReceipt ? (
            <>
              {type === 'tour' ? (
                <TourReceipt
                  adultsCount={adultsCount}
                  babysCount={babysCount}
                  tourBasePricePerPerson={receipt?.price_per_guest}
                  tourData={receipt}
                />
              ) : (
                <>
                  <Receipt
                    groupedNights={samePrices}
                    totalCount={receipt?.bill?.nights?.length}
                    totalSum={receipt?.bill?.total}
                    payBank={receipt?.bill?.pay_bank}
                    payable={receipt?.bill?.payable}
                    extra={receipt?.bill?.extra}
                    discounts={receipt?.bill?.discounts}
                  />
                  <DiscountButton
                    setReceipt={setReceipt}
                    setSamePrices={setSamePrices}
                    checkin={accomDate[0].format('YYYY-MM-DD')}
                    checkout={accomDate[1].format('YYYY-MM-DD')}
                    babysCount={babysCount}
                    adultsCount={adultsCount}
                    type={type}
                  />
                </>
              )}
            </>
          ) : null}

          <div className="flex-center mt-[20px] w-[90%] flex-col gap-[12px]">
            <button
              className="flex-center bg-brand-primary/90 shine h-[48px] w-full cursor-pointer rounded-[32px] text-[16px] text-white"
              onClick={handleReserve}
            >
              ثبت درخواست رزرو
            </button>
          </div>

          {!openReservationBox ? null : !isDesktop ? (
            <Dialog open={openReservationBox}>
              <DialogContent className="scrollbar-hide mt-[15px] hidden h-auto w-[90%] max-w-[979px] min-w-[90%] flex-col items-center justify-start overflow-auto rounded-[16px] border-none p-[30px] py-[10px] lg:flex lg:w-[60%] lg:min-w-[60%] xl:w-[55%] xl:min-w-[55%]">
                <DialogTitle className="sr-only">مراحل تکمیل رزرو</DialogTitle>
                <span
                  className="absolute top-3 left-3 cursor-pointer"
                  onClick={() => setOpenReservationBox(false)}
                >
                  <Icon name={CloseIcon} />
                </span>
                <ReserveSteps
                  step={step}
                  setStep={setStep}
                  type={type}
                  setOpen={setOpenReservationBox}
                  receipt={receipt}
                  reserveReceiverId={receiverId}
                />
              </DialogContent>
              {/* ------------------------------------------------------ */}

              {/* Removed Section  */}
              {/* <div className="flex-center flex-between w-full gap-[15px]">
          <button className="flex-center text-txt-900 hover:bg-accent/60 h-[48px] w-full cursor-pointer gap-[4px] rounded-[8px] border border-[#e0e6f2] text-[14px] transition duration-200">
          <span className="flex-center h-[35px] w-[35px] rounded-full bg-[#F5F8FC] p-[5px]">
          <Icon name={MessagesIcon} />
          </span>
          چت آنلاین با میزبان
          </button>
          <button className="flex-center text-txt-900 hover:bg-accent/60 h-[48px] w-full cursor-pointer gap-[4px] rounded-[8px] border border-[#e0e6f2] text-[14px] transition duration-200">
          <span className="flex-center h-[35px] w-[35px] rounded-full bg-[#F5F8FC] p-[5px]">
          <Icon name={InfoCircleIcon} />
          </span>
          راهنمای رزرو
          </button>
          </div> */}
              {/* ------------------------------------------------------ */}
            </Dialog>
          ) : (
            <ReserveStepsDrawer
              step={step}
              setStep={setStep}
              type={type}
              open={open}
              setOpen={setOpenReservationBox}
              receipt={receipt}
              reserveReceiverId={receiverId}
            />
          )}
        </div>
      </section>
      {/* Mobile  */}
      <div
        data-reservation-box
        className={`fixed right-0 bottom-0 left-0 z-[9999] w-full transition-all duration-100 ease-out md:hidden ${
          isSliderVisible
            ? 'pointer-events-none translate-x-full opacity-0'
            : 'translate-x-0 opacity-100'
        }`}
      >
        <section className="pointer-events-auto flex h-full w-full items-center justify-between rounded-[16px] border border-[#E0E6F2] bg-white/60 p-[10px] px-[20px] backdrop-blur-md">
          <div className="flex-start flex-col gap-[10px]">
            {discount ? (
              <p className="self-stretch text-right text-[12px] text-[#000] line-through">
                {Number(discount).toLocaleString('fa-IR')}
              </p>
            ) : null}

            <p className="self-stretch text-right text-[14px] text-[#000]">
              هر شب از {Number(price).toLocaleString('fa-IR')} تومان
            </p>
            <Link href="/faq" className="flex w-full cursor-pointer items-start justify-start gap-[4px]">
              <span className="flex-center h-[20px] w-[20px] rounded-full bg-[#F5F8FC] p-[5px]">
                <Icon name={InfoCircleIcon} />
              </span>
              <p className="flex-center text-txt-500 self-stretch text-right text-[10px]">
                راهنمای رزرو
              </p>
            </Link>
          </div>
          <div className="flex-center flex-col gap-[6px]">
            <button
              className="bg-brand-primary flex-center shine h-[32px] w-auto rounded-[32px] p-[20px]"
              onClick={() => handleOpenDrawer(true)}
            >
              <p className="text-center text-[14px] text-white">ثبت درخواست رزرو</p>
            </button>
            <div className="flex-center gap-[4px]">
              <Icon name={MessagesIcon} />
              <p className="flex-center text-txt-500 self-stretch text-right text-[10px]">
                امکان چت آنلاین با بومبان
              </p>
            </div>
          </div>
        </section>
      </div>
      <Drawer
        open={openDrawer}
        onOpenChange={() => setOpenDrawer(prevState => !prevState)}
        direction="bottom"
      >
        <DrawerContent className="mx-auto flex h-auto min-h-[80%] w-full max-w-[440px] flex-col p-[20px]">
          <DrawerTitle></DrawerTitle>
          <DrawerClose asChild>
            <Button
              variant="outline"
              className="absolute top-4 left-4 h-[20px] w-[20px] border-none"
            >
              <Icon name={CloseCircleIcon} className="icon-black" sm />
            </Button>
          </DrawerClose>
          <div className="datepicker-full flex h-[80vh] w-full flex-col items-start justify-between gap-[20px] overflow-x-hidden overflow-y-auto px-[20px] md:hidden">
            <div className="flex-center w-full flex-col gap-[5px]">
              <p className="text-txt-900 self-stretch text-right text-[14px]">
                تاریخ سفر را انتخاب کنید
              </p>
              {/* <Drawer>
              <DrawerTrigger className="w-full">
                <Button
                  onClick={() => setOpenDatepicker((prevState) => !prevState)}
                  className={`flex h-[48px] cursor-pointer items-center justify-between rounded-[32px] border bg-white hover:bg-white ${error.datepicker ? "border-error-500" : accomDate?.length >= 2 ? "border-brand-primary" : "border-[#C4D3E2]"} w-full`}
                >
                  <div className="flex-start gap-[5px]">
                    <Icon
                      name={CalendarIcon}
                      className="icon-txt-500 location-icon-searchbar"
                    />
                    <p
                      className={`w-full text-right text-[12px] sm:text-[14px] md:text-[16px] ${accomDate?.length >= 2 ? "text-brand-primary" : "text-txt-500"}`}
                    >
                      تاریخ ورود و خروج
                    </p>
                  </div>
                  <span
                    className={`transition-transform duration-200 ${openDatepicker ? "rotate-180" : ""}`}
                  >
                    <Icon
                      name={ArrowDownIcon}
                      className={`icon-10-16 ${accomDate?.length >= 2 ? "icon-primary" : ""}`}
                    />
                  </span>
                </Button>
              </DrawerTrigger>
              <DrawerContent className="flex-center h-auto flex-col">
                <DrawerTitle></DrawerTitle>
                <CustomCalendar
                  withChildren={true}
                  className="datepicker-days-full-v2 flex-center datepicker-days-50 z-0 w-full"
                  datepickerClassName="h-full"
                  date={accomDate}
                  setDate={setAccomDate}
                />
              </DrawerContent>
            </Drawer> */}
              <CustomDatepicker
                withChildren={true}
                className="datepicker-days-full-v1 h-[48px] w-full"
                datepickerClassName="h-[48px] sm:h-[48px]"
                placeholder="تاریخ ورود و خروج"
                setDate={handleSetAccomDate}
                date={accomDate}
                error={error.datepicker}
                numMonth={1}
                type={type}
              />
            </div>
            <div className="flex-center w-full flex-col gap-[5px]">
              <p className="text-txt-900 self-stretch text-right text-[14px]">
                تعداد نفرات را مشخص کنید
              </p>
              <CounterPopover
                placeholder="تعداد نفرات"
                className="h-[48px] sm:h-[48px]"
                adultsCount={adultsCount}
                setAdultsCount={setAdultsCount}
                babysCount={babysCount}
                setBabysCount={setBabysCount}
                error={error.counter}
                onDeleteCounts={() => {
                  setAdultsCount(0);
                  setBabysCount(0);
                  setConfirmCounts(false);
                }}
                onApplyCounts={() => setConfirmCounts(true)}
                fullWidth
              />
              <p className="text-txt-500 self-stretch text-right text-[10px]">
                تا 1 کودک زیر 5 سال در صورتحساب لحاظ نمیگردد.
              </p>
            </div>
            {loading ? (
              <div className="flex-center mt-[12px] w-full">
                <DotsLoading />
              </div>
            ) : showReceipt ? (
              <>
                {type === 'tour' ? (
                  <TourReceipt
                    adultsCount={adultsCount}
                    babysCount={babysCount}
                    tourBasePricePerPerson={receipt?.price_per_guest}
                    tourData={receipt}
                  />
                ) : (
                  <>
                    <Receipt
                      groupedNights={samePrices}
                      totalCount={receipt?.bill?.nights?.length}
                      totalSum={receipt?.bill?.total}
                      payBank={receipt?.bill?.pay_bank}
                      payable={receipt?.bill?.payable}
                    />
                    <DiscountButton
                      setReceipt={setReceipt}
                      setSamePrices={setSamePrices}
                      checkin={accomDate[0].format('YYYY-MM-DD')}
                      checkout={accomDate[1].format('YYYY-MM-DD')}
                      babysCount={babysCount}
                      adultsCount={adultsCount}
                      type={type}
                    />
                  </>
                )}
              </>
            ) : null}
            {/* <div className="flex-center flex-between w-full gap-[15px]">
            <button className="flex-center gap-[6px] text-txt-900 hover:bg-accent/60 h-[48px] w-full cursor-pointer rounded-[8px] border border-[#e0e6f2] text-[14px] transition duration-200">
              <span className="flex-center h-[35px] w-[35px] rounded-full bg-[#F5F8FC] p-[5px]">
                <Icon name={MessagesIcon} />
              </span>
              چت آنلاین با میزبان
            </button>
            <button className="flex-center gap-[6px] text-txt-900 hover:bg-accent/60 h-[48px] w-full cursor-pointer rounded-[8px] border border-[#e0e6f2] text-[14px] transition duration-200">
              <span className="flex-center h-[35px] w-[35px] rounded-full bg-[#F5F8FC] p-[5px]">
                <Icon name={InfoCircleIcon} />
              </span>
              راهنمای رزرو
            </button>
          </div> */}
            <div className="flex h-full w-full flex-col items-center justify-end gap-[10px] self-center">
              <button
                className="bg-brand-primary flex-center shine h-[32px] w-full rounded-[32px] p-[20px]"
                onClick={handleReserve}
              >
                <p className="text-center text-[14px] text-white">ثبت درخواست رزرو</p>
              </button>
              <div className="flex-center gap-[4px]">
                <Icon name={MessagesIcon} />
                <p className="text-txt-500 self-stretch text-right text-[10px]">
                  با امکان چت آنلاین با بومبان
                </p>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export default ReservationBox;
