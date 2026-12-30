'use client';

import http from '@/app/api/axiosInstance';
import { useEffect, useRef, useState } from 'react';
import { CounterPopover } from '../popover';
import { DotsLoading } from '../loading';
import { TourReceipt } from '../receipt';
import Icon from '../icon';
import { ReserveSteps, TourReserveSteps } from '../steps';
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from '../shadcn/dialog';
import { Drawer, DrawerClose, DrawerContent, DrawerTitle } from '../shadcn/drawer';
import { Button } from '../shadcn/button';
import { CloseCircleIcon, CloseIcon, InfoCircleIcon, MessagesIcon, PointingArrow } from '@/icons';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';
import { TourReserveStepsDrawer } from '../drawer';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { DiscountButton } from '../button';
import { useParams } from 'next/navigation';

function TourReservationBox({
  destinationCities,
  title,
  basePrice,
  departureAt,
  returnAt,
  durationDays,
  rules,
  cancellationPolicy,
  tourLeader,
  disabled,
  receiverId,
}) {
  console.log('TOUR LEADER: ', tourLeader);
  const params = useParams();
  const isDesktop = useMediaQuery('only screen and (min-width : 767.5px)');
  const isSmall = useMediaQuery('only screen and (max-width:1024px)');

  console.log('🎯 TourReservationBox initialized with params:', params);
  console.log('🎯 Props received:', {
    title,
    basePrice,
    departureAt,
    returnAt,
    durationDays,
    disabled,
    receiverId,
  });

  const [adultsCount, setAdultsCount] = useState(0);
  const [babysCount, setBabysCount] = useState(0);
  const [confirmCounts, setConfirmCounts] = useState(false);
  const [showReceipt, setShowReceipt] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const [openDesktopDialog, setOpenDesktopDialog] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState({
    counter: '',
  });

  const dataFetchedRef = useRef(false);

  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const setTriggerFocus = usePublicStore(state => state.setTriggerFocus);

  const destinationCity = destinationCities[destinationCities?.length - 1]?.name;

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  const handleReserveTour = async () => {
    console.log('🚀 handleReserveTour started');
    console.log('📊 Current state:', {
      disabled,
      dataFetchedRef: dataFetchedRef.current,
      adultsCount,
      babysCount,
      tourId: params.id,
    });

    if (!disabled) {
      if (dataFetchedRef.current) {
        console.log('✅ Data already fetched, opening dialog');
        setOpenDesktopDialog(true);
        setOpenDrawer(false);
        return;
      } else {
        if (adultsCount < 1) {
          console.log('❌ Adults count validation failed:', adultsCount);
          setError(prevState => ({
            ...prevState,
            counter: 'لطفا تعداد نفرات را انتخاب کنید',
          }));
          return;
        } else {
          console.log('✅ Adults count validation passed');
          setError(prevState => ({
            ...prevState,
            counter: '',
          }));

          console.log('🔑 Getting token...');
          const token = await getToken();
          console.log('🔑 Token received:', token ? 'Yes' : 'No');

          if (!token) {
            console.log('❌ No token found');
            toast.error('برای ثبت رزرو ابتدا وارد حساب کاربری خود شوید!');
            setShowLogin(true);
            return;
          }

          try {
            setLoading(true);
            console.log('🔄 Starting API calls...');

            // First verify user authentication
            console.log('👤 Calling /auth/get-me...');
            const userResponse = await http({
              url: `/auth/get-me`,
              method: 'GET',
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
              },
            });

            console.log('👤 User response:', userResponse.data);

            if (userResponse.data.response == 200) {
              console.log('✅ User authenticated successfully');

              // Then get tour invoice
              const guests = Number(adultsCount + babysCount);
              const invoicePayload = {
                guests,
                babys_count: babysCount,
                adults_count: adultsCount,
                tour_id: params.id,
              };

              console.log('🧾 Calling /Tour/invoice with payload:', invoicePayload);

              const invoiceResponse = await http({
                url: `/Tour/invoice`,
                method: 'POST',
                data: invoicePayload,
                headers: {
                  Authorization: `Bearer ${token}`,
                  Accept: 'application/json',
                },
              });

              console.log('🧾 Invoice response:', invoiceResponse.data);

              if (invoiceResponse.data) {
                console.log('✅ Invoice received successfully');
                setReceipt(invoiceResponse.data);
                setShowReceipt(true);
                dataFetchedRef.current = true;
              } else {
                console.log('❌ Invoice response not 200:', invoiceResponse.data.response);
                toast.error('در محاسبه قیمت تور با مشکل مواجه شدیم!');
              }
            } else {
              console.log('❌ User authentication failed:', userResponse.data.response);
            }
          } catch (err) {
            console.log('💥 Error in handleReserveTour:', err);
            console.log('💥 Error details:', {
              message: err.message,
              response: err.response?.data,
              status: err.response?.status,
              statusText: err.response?.statusText,
            });
            toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
          } finally {
            console.log('🏁 Setting loading to false');
            setLoading(false);
          }
        }
      }
    } else {
      console.log('❌ Tour is disabled');
      toast.error('امکان رزرو این تور وجود ندارد.');
      return;
    }
  };

  // const handleCalcTourPrice = async () => {
  //   const guests = Number(adultsCount + babysCount);

  //   const payload = {
  //     guests,
  //   };

  //   setShowReceipt(true);
  //   setLoading(false);
  //   dataFetchedRef.current = true;
  //   // try {
  //   //   const response = await http({
  //   //     url: "/invoice",
  //   //     method: "POST",
  //   //     data: payload,
  //   //   });
  //   //   if (response.data) {
  //   //     const groupPrices = groupByField(
  //   //       response.data.bill.nights,
  //   //       "price_after_discount",
  //   //     );
  //   //     setSamePrices(groupPrices);
  //   //     setReceipt(response.data);
  //   //     setShowReceipt(true);
  //   //     setLoading(false);
  //   //     dataFetchedRef.current = true;
  //   //   }
  //   // } catch (error) {
  //   //   console.error("Invoice calculation failed:", error);
  //   // }
  //   setLoading(false);
  // };

  const handleOpenDrawer = state => {
    setOpenDrawer(state);
  };

  const handleDialogOpenChange = state => {
    setOpenDesktopDialog(state);
  };

  useEffect(() => {
    // For tours, check guest count when confirmCounts is true
    if (adultsCount >= 1 && confirmCounts) {
      handleReserveTour();
      setError({ counter: '' });
    }
  }, [adultsCount, confirmCounts]);

  return (
    <>
      <div className="hidden w-full flex-col space-y-6 rounded-[12px] border border-[#E0E6F2] p-[24px_23px_31px] md:flex">
        <div className="flex-center w-full flex-col">
          <div className="flex-between bg-secondary-shade-900 z-10 h-[40px] w-full rounded-[4px] px-[10px]">
            <p className="text-[14px] font-[600] text-white">نرخ تور برای هر نفر :</p>
            <p className="text-[14px] font-[600] text-white">{formatNumber(basePrice)} تومان</p>
          </div>
          {/* {discount ? (
              <div className="flex-between mt-[-2px] h-[40px] w-full rounded-[0px_0px_4px_4px] bg-[#ffc94d] px-[10px]">
                <span className="bg-error-500 flex-center h-[25px] w-auto rounded-[32px] p-[8px] text-[14px] font-[600] text-white">
                  {discount}
                </span>
                <p className="text-[14px] font-[600] text-white">
                  {Number(finalPrice).toLocaleString("fa-IR")} تومان
                </p>
              </div>
            ) : null} */}
        </div>

        {/* old style----------------- */}
        {/* <div className="bg-secondary-shade-800 w-full rounded-t-2xl py-4 text-center text-[18px] text-white">
            تور {destinationCity}
          </div> */}
        {/* <div className="space-y-4 rounded-b-2xl border border-t-0 border-[#E0E6F2] p-[24px_23px_31px]"> */}

        {/* <div className="flex w-full flex-col justify-between">
            <p className="text-[20px] font-bold lg:text-[24px]">{title}</p>
          </div> */}
        {/* <div className="bg-secondary-shade-800 h-[1px] w-full rounded-full"></div>
          <div className="flex w-full flex-col justify-between lg:flex-row lg:items-center">
            <p className="text-sm lg:text-[18px]">قیمت برای هر نفر:</p>
            <p className="text-left font-semibold lg:text-[18px]">
              {formatNumber(basePrice)}
              <span className="mr-1">تومان</span>
            </p>
          </div>
          <div className="bg-secondary-shade-800 h-[1px] w-full rounded-full"></div> */}
        {/* old style ----------------- */}

        <div className="w-full">
          <CounterPopover
            placeholder="تعداد نفرات"
            className="sm:h-[48px]"
            adultsCount={adultsCount}
            setAdultsCount={setAdultsCount}
            babysCount={babysCount}
            setBabysCount={setBabysCount}
            error={error.counter}
            onDeleteCounts={() => {
              dataFetchedRef.current = false;
              setAdultsCount(0);
              setBabysCount(0);
              setConfirmCounts(false);
              setShowReceipt(false);
            }}
            onApplyCounts={() => {
              if (disabled) {
                toast.error('امکان رزرو این تور وجود ندارد!');
                return;
              }

              // فقط اگر شرایط درست بود این‌ها اجرا می‌شن
              setConfirmCounts(true);
              dataFetchedRef.current = false;
            }}
            fullWidth
          />
        </div>

        {loading ? (
          <div className="flex-center mt-[12px] w-full">
            <DotsLoading />
          </div>
        ) : showReceipt ? (
          <>
            <TourReceipt
              adultsCount={adultsCount}
              babysCount={babysCount}
              tourBasePricePerPerson={receipt?.price_per_guest || basePrice}
              tourData={receipt}
              discounts={receipt?.discounts}
            />
            <DiscountButton
              setReceipt={setReceipt}
              babysCount={babysCount}
              adultsCount={adultsCount}
              type="tour"
              tourId={params.id}
            />
          </>
        ) : null}

        <div className="flex-center full mx-auto mt-[20px] w-full flex-col gap-[12px]">
          <button
            disabled={disabled}
            className={`flex-center bg-brand-primary/90 shine h-[48px] w-full ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'} rounded-[32px] text-[16px] text-white`}
            onClick={handleReserveTour}
          >
            ثبت درخواست رزرو
          </button>
        </div>

        {!openDesktopDialog ? null : !isSmall ? (
          <Dialog open={openDesktopDialog} onOpenChange={handleDialogOpenChange}>
            <DialogContent className="scrollbar-hide mt-[15px] hidden h-auto w-[90%] max-w-[979px] min-w-[90%] flex-col items-center justify-start overflow-auto rounded-[16px] border-none p-[30px] py-[10px] lg:flex lg:w-[60%] lg:min-w-[60%] xl:w-[55%] xl:min-w-[55%]">
              <DialogTitle></DialogTitle>
              <DialogClose asChild>
                <span className="absolute top-3 left-3 cursor-pointer">
                  <Icon name={CloseIcon} />
                </span>
              </DialogClose>
              <TourReserveSteps
                returnAt={returnAt}
                departureAt={departureAt}
                adultsCount={adultsCount}
                babysCount={babysCount}
                tourTotalPrice={receipt?.total_price}
                durationDays={durationDays}
                rules={rules}
                cancellationPolicy={cancellationPolicy}
                tourLeader={tourLeader}
                receiverId={receiverId}
              />
            </DialogContent>
          </Dialog>
        ) : (
          <TourReserveStepsDrawer
            open={openDesktopDialog}
            setOpen={setOpenDesktopDialog}
            returnAt={returnAt}
            departureAt={departureAt}
            adultsCount={adultsCount}
            babysCount={babysCount}
            tourTotalPrice={receipt?.total_price}
            durationDays={durationDays}
            rules={rules}
            cancellationPolicy={cancellationPolicy}
            tourLeader={tourLeader}
          />
        )}
        {/* </div> */}
      </div>

      {/* // Mobile */}
      <div className="fixed right-0 bottom-0 left-0 z-[9999] w-full">
        <section className="flex-between pointer-events-auto relative z-2 h-full w-[98%] rounded-[16px] border border-[#E0E6F2] bg-white/60 p-[10px] backdrop-blur-md md:hidden">
          <div className="flex-start flex-col gap-[10px]">
            {/* {discount ? (
                <p className="self-stretch text-right text-[12px] text-[#000] line-through">
                  {Number(discount).toLocaleString("fa-IR")}
                </p>
              ) : null} */}

            <p className="self-stretch text-right text-[14px] text-[#000]">
              هر نفر {formatNumber(basePrice)} تومان
            </p>
            <button className="flex w-full cursor-pointer items-start justify-start gap-[4px]">
              <span className="flex-center h-[20px] w-[20px] rounded-full bg-[#F5F8FC] p-[5px]">
                <Icon name={InfoCircleIcon} />
              </span>
              <p className="flex-center text-txt-500 self-stretch text-right text-[10px]">
                راهنمای رزرو
              </p>
            </button>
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
                امکان چت آنلاین با میزبان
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
        <DrawerContent className="mx-auto flex h-auto min-h-[60%] max-w-[440px] flex-col p-[20px]">
          <DrawerTitle></DrawerTitle>
          <DrawerClose asChild>
            <Button
              variant="outline"
              className="absolute top-4 left-4 h-[20px] w-[20px] border-none"
            >
              <Icon name={CloseCircleIcon} className="icon-black" sm />
            </Button>
          </DrawerClose>
          <div className="datepicker-full flex w-full flex-1 flex-col items-start justify-between gap-[20px] px-[20px]">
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
                  dataFetchedRef.current = false;
                  setAdultsCount(0);
                  setBabysCount(0);
                  setConfirmCounts(false);
                  setShowReceipt(false);
                }}
                onApplyCounts={() => {
                  if (disabled) {
                    toast.error('امکان رزرو این تور وجود ندارد!');
                    return;
                  }

                  // فقط اگر شرایط درست بود این‌ها اجرا می‌شن
                  setConfirmCounts(true);
                  dataFetchedRef.current = false;
                }}
                fullWidth
              />
            </div>
            {loading ? (
              <div className="flex-center mt-[12px] w-full">
                <DotsLoading />
              </div>
            ) : showReceipt ? (
              <>
                <TourReceipt
                  adultsCount={adultsCount}
                  babysCount={babysCount}
                  tourBasePricePerPerson={receipt?.price_per_guest || basePrice}
                  tourData={receipt}
                  discounts={receipt?.discounts}
                />
                <DiscountButton
                  setReceipt={setReceipt}
                  babysCount={babysCount}
                  adultsCount={adultsCount}
                  type="tour"
                  tourId={params.id}
                />
              </>
            ) : null}
            <div className="flex h-full w-full flex-col items-center justify-end gap-[10px] self-center">
              <button
                className="bg-brand-primary flex-center shine pointer-events-auto z-10 h-[32px] w-full rounded-[32px] p-[20px]"
                onClick={handleReserveTour}
              >
                <p className="text-center text-[14px] text-white">ثبت درخواست رزرو</p>
              </button>
              <div className="flex-center gap-[4px]">
                <Icon name={MessagesIcon} />
                <p className="text-txt-500 self-stretch text-right text-[10px]">
                  با امکان چت آنلاین با مجری تور
                </p>
              </div>
            </div>
          </div>
        </DrawerContent>
      </Drawer>
    </>
  );
}

export default TourReservationBox;
