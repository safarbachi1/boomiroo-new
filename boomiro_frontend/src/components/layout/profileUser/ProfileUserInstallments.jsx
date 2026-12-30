'use client';

import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { CustomSelect } from '@/components/ui/select';
import { SelectItem } from '@/components/ui/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  ArrowDownIcon,
  CardIconV2,
  CheckIconV2,
  closeSquareIconV2,
  ElementBlocks,
  ReceiptIcon,
  ToomanIcon,
  UserIcon,
  WarningIcon,
  WarningRedIcon,
} from '@/icons';
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { CustomAccordion } from '@/components/ui/accordion';
import { CustomDrawer } from '@/components/ui/drawer';

import { Button } from '@/components/ui/button';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { ProfileUserInstallmentsSkeleton } from '@/components/ui/loading/skeleton';
import { getToken } from '@/lib/server/actions/cookies';
import {
  getUserInstallments,
  payInstallmentByWallet,
  payInstallmentByOnline,
} from '@/lib/server/actions/profile';
import toast from 'react-hot-toast';
import moment from 'jalali-moment';
import { formatPersianNumber } from '@/lib/client/convertors';
import { CustomPagination } from '@/components/ui/pagination';
import ProfileInstallmentResponsiveRow from './ProfileInstallmentResponsiveRow';
import { CustomDialog } from '@/components/ui/dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { SpinLoading } from '@/components/ui/loading';

// Helper function to check if due_date has passed
const isDueDatePassed = dueDate => {
  if (!dueDate) return false;
  const today = moment();
  const dueDateMoment = moment(dueDate, 'YYYY-MM-DD');
  return dueDateMoment.isBefore(today, 'day');
};

// Helper function to calculate days passed since due date
const getDaysPassed = dueDate => {
  if (!dueDate) return 0;
  const today = moment();
  const dueDateMoment = moment(dueDate, 'YYYY-MM-DD');
  return today.diff(dueDateMoment, 'days');
};

const tabs = [
  {
    name: 'همه اقساط',
    icon: '',
    value: 'all',
  },
  {
    name: 'پرداخت نشده',
    icon: closeSquareIconV2,
    value: 'unpaid',
  },
  {
    name: 'پرداخت شده',
    icon: CheckIconV2,
    value: 'paid',
  },
];

const paymentGateways = [
  {
    value: 'sep',
    image: '/assets/img/payment/sep.png',
    name: 'بانک سامان (سپ)',
  },
  {
    value: 'mellat',
    image: '/assets/img/payment/behpardakht.jpeg',
    name: 'به‌پرداخت ملت',
  },
  {
    value: 'sadad',
    image: '/assets/img/payment/sadad.jpg',
    name: 'سداد',
  },
];

function ProfileUserInstallments({ initialInstallments, walletAmount = 0 }) {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'all';
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');
  const isDesktopScreen = useMediaQuery('only screen and (min-width: 1024px)');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isLoading, setIsLoading] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedInstallment, setSelectedInstallment] = useState(null);
  const [openPaymentDialog, setOpenPaymentDialog] = useState(false);
  const [paymentInstallment, setPaymentInstallment] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('wallet'); // 'wallet' or 'online'
  const [selectedGateway, setSelectedGateway] = useState('mellat');
  const [isPaying, setIsPaying] = useState(false);

  // Pages
  const allInstallmentsPage = activeTab === 'all' ? searchParams.get('page') || 1 : 1;
  const paidInstallmentsPage = activeTab === 'paid' ? searchParams.get('page') || 1 : 1;
  const unpaidInstallmentsPage = activeTab === 'unpaid' ? searchParams.get('page') || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  // Data and page states
  const [allInstallments, setAllInstallments] = useState(
    buildInitialState('all', allInstallmentsPage, initialInstallments?.all_installments?.data),
  );
  const [paidInstallments, setPaidInstallments] = useState(
    buildInitialState('paid', paidInstallmentsPage, initialInstallments?.paid_installments?.data),
  );
  const [unpaidInstallments, setUnpaidInstallments] = useState(
    buildInitialState(
      'unpaid',
      unpaidInstallmentsPage,
      initialInstallments?.unpaid_installments?.data,
    ),
  );
  const [allInstallmentsMeta, setAllInstallmentsMeta] = useState(
    buildInitialState('all', allInstallmentsPage, initialInstallments?.all_installments?.meta),
  );
  const [paidInstallmentsMeta, setPaidInstallmentsMeta] = useState(
    buildInitialState('paid', paidInstallmentsPage, initialInstallments?.paid_installments?.meta),
  );
  const [unpaidInstallmentsMeta, setUnpaidInstallmentsMeta] = useState(
    buildInitialState(
      'unpaid',
      unpaidInstallmentsPage,
      initialInstallments?.unpaid_installments?.meta,
    ),
  );

  // Refs
  const isTabChanged = useRef(false);
  const visitedAllInstallmentsPages = useRef(
    new Set(initialTab === 'all' ? [allInstallmentsPage] : []),
  );
  const visitedPaidInstallmentsPages = useRef(
    new Set(initialTab === 'paid' ? [paidInstallmentsPage] : []),
  );
  const visitedUnpaidInstallmentsPages = useRef(
    new Set(initialTab === 'unpaid' ? [unpaidInstallmentsPage] : []),
  );

  const changeTab = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`);
  };

  // Fetch function
  const fetchInstallments = async (allPage, paidPage, unpaidPage) => {
    // Avoid re-fetch if exists
    if (
      allInstallments[allInstallmentsPage] &&
      paidInstallments[paidInstallmentsPage] &&
      unpaidInstallments[unpaidInstallmentsPage]
    ) {
      if (!allInstallmentsPage || visitedAllInstallmentsPages.current.has(allInstallmentsPage))
        return;
      if (!paidInstallmentsPage || visitedPaidInstallmentsPages.current.has(paidInstallmentsPage))
        return;
      if (
        !unpaidInstallmentsPage ||
        visitedUnpaidInstallmentsPages.current.has(unpaidInstallmentsPage)
      )
        return;
    }

    const token = await getToken();
    setIsLoading(true);
    const { installmentsRes, installmentsErr } = await getUserInstallments(
      token,
      allPage,
      paidPage,
      unpaidPage,
      10,
      10,
      10,
    );
    if (installmentsRes) {
      if (activeTab === 'all' && Number(allPage) <= installmentsRes?.all_installments?.meta.total) {
        visitedAllInstallmentsPages.current.add(allPage);
      } else if (
        activeTab === 'paid' &&
        Number(paidPage) <= installmentsRes?.paid_installments?.meta.total
      ) {
        visitedPaidInstallmentsPages.current.add(paidPage);
      } else if (
        activeTab === 'unpaid' &&
        Number(unpaidPage) <= installmentsRes?.unpaid_installments?.meta.total
      ) {
        visitedUnpaidInstallmentsPages.current.add(unpaidPage);
      }
      setAllInstallments(prev => ({
        ...prev,
        [allInstallmentsPage]: installmentsRes?.all_installments?.data,
      }));
      setAllInstallmentsMeta(prev => ({
        ...prev,
        [allInstallmentsPage]: installmentsRes?.all_installments?.meta,
      }));
      setPaidInstallments(prev => ({
        ...prev,
        [paidInstallmentsPage]: installmentsRes?.paid_installments?.data,
      }));
      setPaidInstallmentsMeta(prev => ({
        ...prev,
        [paidInstallmentsPage]: installmentsRes?.paid_installments?.meta,
      }));
      setUnpaidInstallments(prev => ({
        ...prev,
        [unpaidInstallmentsPage]: installmentsRes?.unpaid_installments?.data,
      }));
      setUnpaidInstallmentsMeta(prev => ({
        ...prev,
        [unpaidInstallmentsPage]: installmentsRes?.unpaid_installments?.meta,
      }));
    } else if (installmentsErr) {
      toast.error('خطا در نمایش اقساط!');
    }
    setIsLoading(false);
  };

  // To fetch first pages when reload on (pages > 1)
  useEffect(() => {
    const fetchData = async () => {
      // Avoid fetch when tab changes
      if (isTabChanged.current) {
        isTabChanged.current = false;
        return;
      }

      // All comments
      if (
        activeTab === 'all' &&
        (!allInstallments[allInstallmentsPage] ||
          !visitedAllInstallmentsPages.current.has(allInstallmentsPage))
      ) {
        await fetchInstallments(allInstallmentsPage, 1, 1);
        return;
      }

      // Approved comments
      if (
        activeTab === 'paid' &&
        (!paidInstallments[paidInstallmentsPage] ||
          !visitedPaidInstallmentsPages.current.has(paidInstallmentsPage))
      ) {
        await fetchInstallments(1, paidInstallmentsPage, 1);
        return;
      }

      // Accommodations
      if (
        activeTab === 'unpaid' &&
        (!unpaidInstallments[unpaidInstallmentsPage] ||
          !visitedUnpaidInstallmentsPages.current.has(unpaidInstallmentsPage))
      ) {
        await fetchInstallments(1, 1, unpaidInstallmentsPage);
        return;
      }
    };

    fetchData();
  }, [activeTab, allInstallmentsPage, paidInstallmentsPage, unpaidInstallmentsPage]);

  // Handle payment submission
  const handlePaymentSubmit = async () => {
    const installmentId = paymentInstallment?.id || paymentInstallment?.installment_request_id;
    if (!installmentId) {
      toast.error('خطا در دریافت اطلاعات قسط');
      return;
    }

    const token = await getToken();
    if (!token) {
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید');
      return;
    }

    setIsPaying(true);

    if (paymentMethod === 'wallet') {
      const { payInstallmentByWalletRes, payInstallmentByWalletErr } = await payInstallmentByWallet(
        token,
        installmentId,
      );
      if (payInstallmentByWalletRes) {
        toast.success('پرداخت با موفقیت انجام شد');
        setOpenPaymentDialog(false);
        setPaymentInstallment(null);
        // Refresh page to update data
        window.location.reload();
      } else if (payInstallmentByWalletErr) {
        toast.error(payInstallmentByWalletErr || 'خطا در پرداخت قسط');
      }
    } else if (paymentMethod === 'online') {
      const bodyData = { gateway: selectedGateway };
      const { payInstallmentOnlineRes, payInstallmentOnlineErr } = await payInstallmentByOnline(
        token,
        installmentId,
        bodyData,
      );
      if (payInstallmentOnlineRes) {
        if (payInstallmentOnlineRes.ok && payInstallmentOnlineRes.payment_url) {
          // Redirect to payment gateway
          window.location.href = payInstallmentOnlineRes.payment_url;
        } else {
          toast.error('مشکلی در ایجاد درخواست پرداخت پیش آمده');
        }
      } else if (payInstallmentOnlineErr) {
        toast.error(
          typeof payInstallmentOnlineErr === 'string'
            ? payInstallmentOnlineErr
            : payInstallmentOnlineErr?.message || 'خطا در پرداخت قسط',
        );
      }
    }

    setIsPaying(false);
  };

  // Accordion constructor
  const buildInstallmentAccordion = installments => {
    console.log('LOG: ', installments);
    const installmentsData = installments?.flatMap(installment => ({
      id: `${installment?.installment_request_id}_${installment?.installment_number}`,
      title: (
        <div className="grid w-full grid-cols-6 items-center">
          <p
            className={`text-center text-sm ${
              !installment?.is_paid && isDueDatePassed(installment?.due_date)
                ? 'text-error-500 font-[600]'
                : ''
            }`}
          >
            {installment?.installment_number ?? 'نامشخص'}
          </p>
          <p className="text-center text-xs xl:text-sm">
            {moment(installment?.created_at, 'YYYY-MM-DD HH:mm:ss').format(
              'HH:mm:ss - jYYYY/jMM/jDD',
            ) ?? 'نامشخص'}
          </p>
          <p
            className={`text-center text-sm ${
              !installment?.is_paid && isDueDatePassed(installment?.due_date)
                ? 'text-error-500 font-[600]'
                : ''
            }`}
          >
            {moment(installment?.due_date, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')}
          </p>
          <div className="flex-center gap-[6px]">
            <p className="text-sm xl:text-base">
              {formatPersianNumber(installment?.amount) ?? '-'}
            </p>
            <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
          </div>
          <div className="flex-center w-full">
            <div
              className={`flex-center h-[35px] w-[85px] rounded-[8px] text-xs lg:h-[38px] lg:w-[102px] lg:text-sm ${installment?.is_paid ? 'bg-success-100' : 'bg-error-100'}`}
            >
              {installment?.is_paid ? 'پرداخت شده' : 'پرداخت نشده'}
            </div>
          </div>
          <div className="flex-center w-full">
            <div className="relative">
              <div
                className={`flex-center h-[24px] w-[24px] rounded-[4px] border-2 ${
                  !installment?.is_paid && isDueDatePassed(installment?.due_date)
                    ? 'border-red-500'
                    : 'border-[#D3DBE0]'
                }`}
              >
                <Icon
                  name={ArrowDownIcon}
                  className={`h-[16px] w-[16px] ${
                    !installment?.is_paid && isDueDatePassed(installment?.due_date)
                      ? 'icon-red'
                      : ''
                  }`}
                />
              </div>
              {!installment?.is_paid && isDueDatePassed(installment?.due_date) && (
                <Icon
                  name={WarningRedIcon}
                  className="text-error-500 absolute -top-2 -right-2 z-50 h-[12px] w-[12px]"
                />
              )}
            </div>
          </div>
        </div>
      ),
      content: (
        <div className="border-t border-[#D3DBE0] px-6 pt-3">
          <div className="flex-between">
            <div className="flex-center gap-[8px]">
              <div className="relative h-[64px] w-[64px] overflow-hidden rounded-[8px]">
                <Image
                  src={
                    installment?.reservation?.main_images || '/assets/img/sample/sample-img2.png'
                  }
                  fill
                  className="object-cover"
                  alt="img"
                />
              </div>
              <div className="flex flex-col justify-center gap-[6px]">
                <p className="text-sm font-[600] lg:text-base">
                  {installment?.reservation?.type === 'tour'
                    ? installment?.reservation?.title
                    : installment?.reservation?.accommodation_name}
                </p>
                <div className="flex-start gap-[4px]">
                  <Icon name={UserIcon} className="icon-black h-[16px] w-[16px]" />
                  <p className="text-txt-500 text-xs">
                    {installment?.reservation?.type === 'tour'
                      ? `مجری تور: ${installment?.reservation?.tour_leader}`
                      : `بومبان: ${installment?.reservation?.boombaan}`}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-center gap-[8px]">
              <p className="text-sm font-[600]">
                {!installment?.is_paid
                  ? isDueDatePassed(installment?.due_date)
                    ? 'تعداد روزهای گذشته:'
                    : 'تعداد روزهای باقی مانده:'
                  : 'تاریخ پرداخت:'}
              </p>
              <div
                className={`flex-center h-[30px] rounded-[4px] px-[8px] text-sm ${
                  !installment?.is_paid && isDueDatePassed(installment?.due_date)
                    ? 'bg-error-100 text-error-500'
                    : 'bg-back-50'
                }`}
              >
                {!installment?.is_paid
                  ? isDueDatePassed(installment?.due_date)
                    ? `${getDaysPassed(installment?.due_date)} روز (گذشته)`
                    : (`${Math.floor(installment?.days_left)} روز` ?? 'نامشخص')
                  : moment(installment?.paid_at, 'YYYY-MM-DD HH:mm:ss').format(
                      'HH:mm:ss - jYYYY/jMM/jDD',
                    )}
              </div>
            </div>
          </div>
          {!installment?.is_paid && (
            <div className="mt-4 flex justify-end">
              <Button
                className="bg-brand-primary !h-10 !w-[160px] !text-sm"
                onClick={() => {
                  setPaymentInstallment(installment);
                  setOpenPaymentDialog(true);
                }}
              >
                {isDueDatePassed(installment?.due_date) ? 'پرداخت' : 'پرداخت زودتر از موعد'}
              </Button>
            </div>
          )}
        </div>
      ),
    }));

    return installmentsData;
  };

  const allInstallmentsAccordion = buildInstallmentAccordion(allInstallments[allInstallmentsPage]);
  const paidInstallmentsAccordion = buildInstallmentAccordion(
    paidInstallments[paidInstallmentsPage],
  );
  const unpaidInstallmentsAccordion = buildInstallmentAccordion(
    unpaidInstallments[unpaidInstallmentsPage],
  );

  if (isLoading) {
    return <ProfileUserInstallmentsSkeleton />;
  }

  return (
    <div>
      <SectionBox title="اقساط" titleIcon={ReceiptIcon} variant="profile">
        <div className="mt-4 px-1 lg:px-[20px]">
          <Tabs dir="rtl" value={activeTab} onValueChange={changeTab}>
            {isLargeScreen ? (
              <TabsList className="hidden w-full !items-center !justify-start gap-1 rounded-[12px] bg-transparent md:!flex lg:gap-4">
                {tabs.map((tab, index) => (
                  <TabsTrigger
                    key={index}
                    value={tab.value}
                    className={`flex-center h-9 !flex-initial cursor-pointer gap-1 rounded-[8px] border px-1 text-xs md:gap-2 md:text-sm lg:px-4 lg:text-base ${activeTab === tab.value ? 'border-[#194BF0] bg-red-500 text-[#194BF0]' : 'border-[#C2C2C2] text-[#9A9A9A]'}`}
                  >
                    {tab.icon ? (
                      <Icon
                        name={tab.icon}
                        className={`${activeTab === tab.value ? 'icon-blue' : ''}`}
                      />
                    ) : null}
                    <span>{tab.name}</span>
                  </TabsTrigger>
                ))}
              </TabsList>
            ) : (
              <CustomSelect
                selectClassName="flex bg-white md:!hidden !w-[50%] !h-[36px] !text-[14px] data-[placeholder]:!text-[14px]"
                variant="base"
                triggerIcon={<Icon name={ElementBlocks} className="h-[24px] w-[24px]" />}
                value={activeTab || 'all'}
                onValueChange={changeTab}
                items={tabs.map(tab => (
                  <SelectItem key={tab?.value} value={tab?.value}>
                    {tab.name}
                  </SelectItem>
                ))}
              />
            )}

            <TabsContent value="all" className="mt-[16px] flex flex-col gap-[16px] lg:mt-[24px]">
              {allInstallments[allInstallmentsPage]?.length ? (
                <>
                  <div className="bg-back-50 grid grid-cols-4 justify-center rounded-[8px] border border-[#F5F8FC] py-[16px] lg:grid-cols-6 lg:rounded-none lg:border-[0px_0px_1px_0px] lg:border-[#D3DBE0] lg:bg-transparent">
                    <p className="text-center text-xs font-[600] lg:text-sm">شماره قسط </p>
                    <p className="text-center text-xs font-[600] lg:hidden">روزهای باقی مانده</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ ایجاد</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ سررسید</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">هزینه هر قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">وضعیت قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">جزئیات</p>
                  </div>
                  <div className="py-[8px]">
                    {isDesktopScreen ? (
                      <CustomAccordion
                        type="multiple"
                        groupItems={allInstallmentsAccordion}
                        hasCustomArrowButton={true}
                        triggerClassName="flex items-center cursor-pointer"
                        mainAccordionClassName="border border-[#D3DBE0] mb-[16px] py-[8px] rounded-[8px] last:border-b"
                      />
                    ) : (
                      <div className="flex flex-col gap-[16px]">
                        {allInstallments[allInstallmentsPage]?.map(installment => (
                          <ProfileInstallmentResponsiveRow
                            key={`${installment?.installment_request_id}_${installment?.installment_number}`}
                            installment={installment}
                            activeTab={activeTab}
                            openDrawer={openDrawer}
                            setOpenDrawer={setOpenDrawer}
                            selectedInstallment={selectedInstallment}
                            setSelectedInstallment={setSelectedInstallment}
                            walletAmount={walletAmount}
                            openPaymentDialog={openPaymentDialog}
                            setOpenPaymentDialog={setOpenPaymentDialog}
                            paymentInstallment={paymentInstallment}
                            setPaymentInstallment={setPaymentInstallment}
                            paymentMethod={paymentMethod}
                            setPaymentMethod={setPaymentMethod}
                            selectedGateway={selectedGateway}
                            setSelectedGateway={setSelectedGateway}
                            isPaying={isPaying}
                            setIsPaying={setIsPaying}
                            handlePaymentSubmit={handlePaymentSubmit}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                  هیچ قسطی یافت نشد!
                </p>
              )}
              {!isLoading ? (
                <CustomPagination pages={allInstallmentsMeta[allInstallmentsPage]} />
              ) : null}
            </TabsContent>

            <TabsContent value="unpaid" className="mt-[16px] flex flex-col gap-[16px] lg:mt-[24px]">
              {unpaidInstallments[unpaidInstallmentsPage]?.length ? (
                <>
                  <div className="bg-back-50 grid grid-cols-4 justify-center rounded-[8px] border border-[#F5F8FC] py-[16px] lg:grid-cols-6 lg:rounded-none lg:border-[0px_0px_1px_0px] lg:border-[#D3DBE0] lg:bg-transparent">
                    <p className="text-center text-xs font-[600] lg:text-sm">شماره قسط</p>
                    <p className="text-center text-xs font-[600] lg:hidden">روزهای باقی مانده</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ ایجاد</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ سررسید</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">هزینه هر قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">وضعیت قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">جزئیات</p>
                  </div>
                  <div className="py-[8px]">
                    {isDesktopScreen ? (
                      <CustomAccordion
                        type="multiple"
                        groupItems={unpaidInstallmentsAccordion}
                        hasCustomArrowButton={true}
                        triggerClassName="flex items-center cursor-pointer"
                        mainAccordionClassName="border border-[#D3DBE0] mb-[16px] py-[8px] rounded-[8px] last:border-b"
                      />
                    ) : (
                      <div className="flex flex-col gap-[16px]">
                        {unpaidInstallments[unpaidInstallmentsPage]?.map(installment => (
                          <ProfileInstallmentResponsiveRow
                            key={`${installment?.installment_request_id}_${installment?.installment_number}`}
                            installment={installment}
                            activeTab={activeTab}
                            openDrawer={openDrawer}
                            setOpenDrawer={setOpenDrawer}
                            selectedInstallment={selectedInstallment}
                            setSelectedInstallment={setSelectedInstallment}
                            walletAmount={walletAmount}
                            openPaymentDialog={openPaymentDialog}
                            setOpenPaymentDialog={setOpenPaymentDialog}
                            paymentInstallment={paymentInstallment}
                            setPaymentInstallment={setPaymentInstallment}
                            paymentMethod={paymentMethod}
                            setPaymentMethod={setPaymentMethod}
                            selectedGateway={selectedGateway}
                            setSelectedGateway={setSelectedGateway}
                            isPaying={isPaying}
                            setIsPaying={setIsPaying}
                            handlePaymentSubmit={handlePaymentSubmit}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                  هیچ نظری یافت نشد!
                </p>
              )}
              {!isLoading ? (
                <CustomPagination pages={unpaidInstallmentsMeta[unpaidInstallmentsPage]} />
              ) : null}
            </TabsContent>

            <TabsContent value="paid" className="mt-[16px] flex flex-col gap-[16px] lg:mt-[24px]">
              {paidInstallments[paidInstallmentsPage]?.length ? (
                <>
                  <div className="bg-back-50 grid grid-cols-4 justify-center rounded-[8px] border border-[#F5F8FC] py-[16px] lg:grid-cols-6 lg:rounded-none lg:border-[0px_0px_1px_0px] lg:border-[#D3DBE0] lg:bg-transparent">
                    <p className="text-center text-xs font-[600] lg:text-sm">شماره قسط</p>
                    <p className="text-center text-xs font-[600] lg:hidden">تاریخ پرداخت</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ ایجاد</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">تاریخ سررسید</p>
                    <p className="hidden text-center text-sm font-[600] lg:block">هزینه هر قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">وضعیت قسط</p>
                    <p className="text-center text-xs font-[600] lg:text-sm">جزئیات</p>
                  </div>
                  <div className="py-[8px]">
                    {isDesktopScreen ? (
                      <CustomAccordion
                        type="multiple"
                        groupItems={paidInstallmentsAccordion}
                        hasCustomArrowButton={true}
                        triggerClassName="flex items-center cursor-pointer"
                        mainAccordionClassName="border border-[#D3DBE0] mb-[16px] py-[8px] rounded-[8px] last:border-b"
                      />
                    ) : (
                      <div className="flex flex-col gap-[16px]">
                        {paidInstallments[paidInstallmentsPage]?.map(installment => (
                          <ProfileInstallmentResponsiveRow
                            key={`${installment?.installment_request_id}_${installment?.installment_number}`}
                            installment={installment}
                            activeTab={activeTab}
                            openDrawer={openDrawer}
                            setOpenDrawer={setOpenDrawer}
                            selectedInstallment={selectedInstallment}
                            setSelectedInstallment={setSelectedInstallment}
                            walletAmount={walletAmount}
                            openPaymentDialog={openPaymentDialog}
                            setOpenPaymentDialog={setOpenPaymentDialog}
                            paymentInstallment={paymentInstallment}
                            setPaymentInstallment={setPaymentInstallment}
                            paymentMethod={paymentMethod}
                            setPaymentMethod={setPaymentMethod}
                            selectedGateway={selectedGateway}
                            setSelectedGateway={setSelectedGateway}
                            isPaying={isPaying}
                            setIsPaying={setIsPaying}
                            handlePaymentSubmit={handlePaymentSubmit}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                  هیچ نظری یافت نشد!
                </p>
              )}
              {!isLoading ? (
                <CustomPagination pages={paidInstallmentsMeta[paidInstallmentsPage]} />
              ) : null}
            </TabsContent>
          </Tabs>
        </div>
      </SectionBox>

      {/* Payment Dialog */}
      {openPaymentDialog && paymentInstallment && (
        <CustomDialog
          open={openPaymentDialog}
          setOpen={setOpenPaymentDialog}
          headerIcon={ReceiptIcon}
          hasCloseIcon={false}
        >
          <div className="flex-center my-4 flex-col gap-6 sm:my-6">
            <p className="text-sm font-[600] sm:text-base">پرداخت قسط</p>
            <p className="text-sm sm:text-base">
              مبلغ قابل پرداخت: {formatPersianNumber(paymentInstallment?.amount || 0)} تومان
            </p>

            {/* Payment Method Selection */}
            <div className="w-full">
              <RadioGroup
                value={paymentMethod}
                onValueChange={setPaymentMethod}
                className="flex flex-col gap-4"
                dir="rtl"
              >
                {/* Wallet Payment Option */}
                <div className="flex items-center gap-3 rounded-[8px] border border-[#D3DBE0] p-4">
                  <RadioGroupItem value="wallet" id="payment-wallet" />
                  <label
                    htmlFor="payment-wallet"
                    className="flex flex-1 cursor-pointer flex-col gap-1"
                  >
                    <span className="text-sm font-[600] sm:text-base">پرداخت با کیف پول</span>
                    <span className="text-xs text-[#9A9A9A] sm:text-sm">
                      موجودی کیف پول: {formatPersianNumber(walletAmount || 0)} تومان
                    </span>
                  </label>
                </div>

                {/* Online Payment Option */}
                <div className="flex flex-col gap-3 rounded-[8px] border border-[#D3DBE0] p-4">
                  <div className="flex items-center gap-3">
                    <RadioGroupItem value="online" id="payment-online" />
                    <label
                      htmlFor="payment-online"
                      className="cursor-pointer text-sm font-[600] sm:text-base"
                    >
                      پرداخت آنلاین
                    </label>
                  </div>
                  {paymentMethod === 'online' && (
                    <div className="mt-2 mr-8">
                      <RadioGroup
                        value={selectedGateway}
                        onValueChange={setSelectedGateway}
                        className="grid grid-cols-3 gap-1"
                      >
                        {paymentGateways.map(gateway => (
                          <div key={gateway.value} className="flex flex-col items-center gap-2">
                            <div className="border-input relative rounded-xl border">
                              <Image
                                src={gateway.image}
                                alt={gateway.name}
                                width={80}
                                height={64}
                                className="h-12 w-16 rounded-md border object-contain p-1 sm:h-16 sm:w-20"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <RadioGroupItem
                                value={gateway.value}
                                id={`gateway-${gateway.value}`}
                                dir="rtl"
                              />
                              <label
                                htmlFor={`gateway-${gateway.value}`}
                                className="cursor-pointer text-xs font-medium text-gray-700 sm:text-sm"
                              >
                                {gateway.name}
                              </label>
                            </div>
                          </div>
                        ))}
                      </RadioGroup>
                    </div>
                  )}
                </div>
              </RadioGroup>
            </div>

            {/* Action Buttons */}
            <div className="flex-center gap-1 sm:gap-4">
              <Button
                variant="outlined"
                className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                onClick={() => {
                  setOpenPaymentDialog(false);
                  setPaymentInstallment(null);
                }}
                disabled={isPaying}
              >
                انصراف
              </Button>
              <Button
                className="bg-brand-primary !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                onClick={handlePaymentSubmit}
                disabled={isPaying}
              >
                {!isPaying ? (
                  'تایید'
                ) : (
                  <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                )}
              </Button>
            </div>
          </div>
        </CustomDialog>
      )}
    </div>
  );
}

export default ProfileUserInstallments;
