'use client';

import { getToken } from '@/lib/server/actions/cookies';
import { getTransactions } from '@/lib/server/actions/profile';
import { CustomAccordion } from '@/components/ui/accordion';
import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { ProfileUserTransactionSkeleton } from '@/components/ui/loading/skeleton';
import { CustomPagination } from '@/components/ui/pagination';
import { CardIconV2, ToomanIcon } from '@/icons';
import moment from 'jalali-moment';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { CustomDrawer } from '@/components/ui/drawer';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';

function TableHead({ children, className, isWallet = false }) {
  return (
    <th
      className={cn(
        'flex-center border border-[#E9EFF4] py-3 text-xs sm:text-sm',
        isWallet ? 'w-[calc(100%/3)]' : 'w-[calc(100%/4)]',
        className,
      )}
    >
      {children}
    </th>
  );
}

function TableCell({ children, className, isWallet = false }) {
  return (
    <td
      className={cn(
        'flex-center border border-[#E9EFF4] py-3 text-xs sm:text-sm md:text-xs',
        isWallet ? 'w-[calc(100%/3)]' : 'w-[calc(100%/4)]',
        className,
      )}
    >
      {children}
    </td>
  );
}

function Transactions({ initialTransactions }) {
  console.log('INITIAL TRANSACTIONS: ', initialTransactions);

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const initialTab = searchParams.get('tab') || 'wallet';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isLoading, setIsLoading] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const isLargeScreen = useMediaQuery('only screen and (min-width: 1024px)');

  const walletPage = activeTab === 'wallet' ? searchParams.get('page') || 1 : 1;
  const onlinePage = activeTab === 'online' ? searchParams.get('page') || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  const [wallet, setWallet] = useState(
    buildInitialState('wallet', walletPage, initialTransactions?.wallet?.data),
  );
  const [walletMeta, setWalletMeta] = useState(
    buildInitialState('wallet', walletPage, initialTransactions?.wallet?.meta),
  );
  const [online, setOnline] = useState(
    buildInitialState('online', onlinePage, initialTransactions?.online?.data),
  );
  const [onlineMeta, setOnlineMeta] = useState(
    buildInitialState('online', onlinePage, initialTransactions?.online?.meta),
  );

  const isTabChanged = useRef(false);
  const visitedWalletPages = useRef(new Set(initialTab === 'wallet' ? [walletPage] : []));
  const visitedOnlinePages = useRef(new Set(initialTab === 'online' ? [onlinePage] : []));

  const handleTabChange = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams);
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`, { scroll: false });
  };

  const fetchTransactions = async (wallet_page, online_page) => {
    // Avoid re-fetch if data exists
    if (wallet[walletPage] && online[onlinePage]) {
      if (!walletPage || visitedWalletPages.current.has(walletPage)) return;
      if (!onlinePage || visitedOnlinePages.current.has(onlinePage)) return;
    }

    const token = await getToken();
    setIsLoading(true);
    const { transactionRes, transactionErr } = await getTransactions(token, {
      page_online: online_page,
      per_page_online: 5,
      page_wallet: wallet_page,
      per_page_wallet: 5,
    });
    if (transactionRes) {
      if (activeTab === 'wallet' && Number(wallet_page) <= transactionRes?.wallet?.meta.total) {
        visitedWalletPages.current.add(wallet_page);
      } else if (
        activeTab === 'online' &&
        Number(online_page) <= transactionRes?.online?.meta.total
      ) {
        visitedOnlinePages.current.add(online_page);
      }
      setWallet(prev => ({
        ...prev,
        [wallet_page]: transactionRes.wallet.data,
      }));
      setWalletMeta(prev => ({
        ...prev,
        [wallet_page]: transactionRes.wallet.meta,
      }));
      setOnline(prev => ({
        ...prev,
        [online_page]: transactionRes.online.data,
      }));
      setOnlineMeta(prev => ({
        ...prev,
        [online_page]: transactionRes.online.meta,
      }));
    } else if (transactionErr) {
      toast.error('خطا در دریافت تراکنش ها!');
    }
    setIsLoading(false);
  };

  // Fetch when page changes
  useEffect(() => {
    const fetchData = async () => {
      // Avoid fetch when tab changes
      if (isTabChanged.current) {
        isTabChanged.current = false;
        return;
      }

      // TOUR
      if (
        activeTab === 'wallet' &&
        (!wallet[walletPage] || !visitedWalletPages.current.has(walletPage))
      ) {
        await fetchTransactions(walletPage, 1);
        return;
      }

      // ACCOMMODATION
      if (
        activeTab === 'online' &&
        (!online[onlinePage] || !visitedOnlinePages.current.has(onlinePage))
      ) {
        await fetchTransactions(1, onlinePage);
        return;
      }
    };

    fetchData();
  }, [walletPage, onlinePage, activeTab]);

  const buildTransactionDataAccordion = (transactions, isOnline = false) => {
    const transactionData = transactions?.map(item => ({
      id: item.id,
      title: (
        <div
          className={`grid w-full ${
            isOnline ? 'grid-cols-[1fr_0.9fr_1.1fr_1fr]' : 'grid-cols-[1.2fr_1fr_1.2fr]'
          } items-center px-6 py-2`}
        >
          <span className="text-start text-sm md:text-sm xl:text-base">
            {isOnline ? (
              <span className={item?.state === 'پرداخت موفق' ? 'text-green-600' : 'text-red-600'}>
                {item?.state || 'نامشخص'}
              </span>
            ) : (
              item.section
            )}
          </span>
          <div className="hidden items-center gap-1 lg:flex">
            <p className="text-brand-primary text-sm md:text-base lg:text-sm xl:text-base">
              {formatNumber(item.amount)}
            </p>
            <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
          </div>
          {isOnline && (
            <span className="hidden text-start text-sm lg:block">
              {item?.sale_order_id || 'نامشخص'}
            </span>
          )}
          <span className="text-center text-[11px] xl:text-start xl:text-base">
            {moment(item.created_at, 'YYYY-MM-DDTHH-mm-ss').format('HH:mm:ss - jYYYY/jMM/jDD')}
          </span>
        </div>
      ),
      content: (
        <div className="px-6">
          <div className="flex-start flex-wrap gap-[10px]">
            {/* {!isOnline && (
              <>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>شماره ارجاع</span>
                  <span>{item?.ref_id || 'نامشخص'}</span>
                </div>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>درگاه بانک</span>
                  <span>{item?.gateway_label || 'نامشخص'}</span>
                </div>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>نام مسافر</span>
                  <span>{item?.passenger_name || 'نامشخص'}</span>
                </div>
              </>
            )} */}
            {isOnline && (
              <>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>شماره ارجاع</span>
                  <span>{item?.ref_id || 'نامشخص'}</span>
                </div>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>درگاه بانک</span>
                  <span>{item?.gateway_label || 'نامشخص'}</span>
                </div>
                <div className="border-brand-primary flex-center h-[38px] gap-2 rounded-[8px] border bg-[#DFFBFA] px-2 text-sm">
                  <span>نام مسافر</span>
                  <span>{item?.passenger_name || 'نامشخص'}</span>
                </div>
              </>
            )}
          </div>
        </div>
      ),
    }));

    return transactionData;
  };

  const walletTransactionsAccordion = buildTransactionDataAccordion(wallet[walletPage], false);
  const onlineTransactionsAccordion = buildTransactionDataAccordion(online[onlinePage], true);

  if (isLoading) {
    return <ProfileUserTransactionSkeleton />;
  }

  return (
    <SectionBox title="تراکنش ها" titleIcon={CardIconV2} variant="profile">
      <div className="mt-[8px] lg:mt-[24px]">
        <Tabs dir="rtl" value={activeTab} onValueChange={handleTabChange}>
          <TabsList className="!flex h-[48px] w-full !items-center gap-2 rounded-[12px] bg-transparent sm:h-[80px] sm:gap-4 lg:!justify-start lg:border lg:border-[#D3DBE0] lg:px-[15px] xl:px-[30px]">
            <TabsTrigger
              value="wallet"
              className="!bg-brand-primary flex-center w-full !flex-initial cursor-pointer rounded-[8px] border-0 p-0 px-2 text-white opacity-50 shadow-none ring-0 transition-all duration-100 hover:shadow-md data-[state=active]:opacity-100 sm:h-[48px] lg:w-auto lg:px-[16px]"
            >
              تراکنش های کیف پول
            </TabsTrigger>
            <TabsTrigger
              value="online"
              className="!bg-brand-primary flex-center w-full !flex-initial cursor-pointer rounded-[8px] border-0 p-0 px-2 text-white opacity-50 shadow-none ring-0 transition-all duration-100 hover:shadow-md data-[state=active]:opacity-100 sm:h-[48px] lg:w-auto lg:px-[16px]"
            >
              تراکنش های آنلاین
            </TabsTrigger>
          </TabsList>

          <TabsContent value="wallet" className="flex flex-col gap-[24px]">
            {/* Large screen UI */}
            {isLargeScreen ? (
              wallet[walletPage]?.length ? (
                <div className="mt-[24px] px-[16px] xl:px-[35px]">
                  <div className="grid grid-cols-[1.2fr_1fr_1.2fr] px-6 font-[600]">
                    <span>نوع تراکنش</span>
                    <span>مبلغ</span>
                    <span className="text-start">زمان تراکنش</span>
                  </div>
                  <div className="my-[40px]">
                    <CustomAccordion
                      type="multiple"
                      groupItems={walletTransactionsAccordion}
                      triggerClassName="flex items-center cursor-pointer"
                      mainAccordionClassName="border-b border-[#D3DBE0]"
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-6 w-full text-center text-base">هیچ تراکنشی یافت نشد!</p>
              )
            ) : null}
            {/* Medium and Small screen UI */}
            {!isLargeScreen ? (
              wallet[walletPage]?.length ? (
                <div className="rounded-[12px] border border-[#E0E6F2] bg-white p-[16px]">
                  <div className="overflow-hidden rounded-[8px] border border-[#E0E6F2]">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-back-50 flex">
                          <TableHead isWallet={true}>نوع تراکنش</TableHead>
                          <TableHead isWallet={true}>مبلغ</TableHead>
                          <TableHead isWallet={true}>جزئیات</TableHead>
                        </tr>
                      </thead>
                      <tbody>
                        {wallet[walletPage].map((item, index) => (
                          <tr
                            className={`flex ${index % 2 !== 0 ? 'bg-back-50' : ''}`}
                            key={item.id}
                          >
                            <TableCell isWallet={true}>{item.section || 'ثبت نشده'}</TableCell>
                            <TableCell isWallet={true}>
                              {(
                                <div className="text-brand-primary flex-center gap-[4px] text-xs font-[600] sm:text-sm">
                                  <p>{formatNumber(item.amount)}</p>
                                  <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                                </div>
                              ) || 'ثبت نشده'}
                            </TableCell>
                            <TableCell isWallet={true}>
                              <CustomDrawer
                                variant="profile.user"
                                title="جزئیات تراکنش"
                                titleIcon={
                                  <Icon
                                    name={CardIconV2}
                                    className="icon-black h-[20px] w-[20px]"
                                  />
                                }
                                placeholder="مشاهده"
                                open={openDrawer}
                                setOpen={setOpenDrawer}
                                className="!h-auto"
                                titleClassName="text-base"
                                triggerClassName="!text-brand-primary !text-center !text-sm hover:text-brand-primary/80 cursor-pointer"
                                triggerOnClick={() => setSelectedTransaction(item)}
                              >
                                {selectedTransaction && (
                                  <div className="bg-back-50 mt-[24px] flex flex-col divide-y divide-[#D3DBE0] rounded-[8px] px-[16px]">
                                    <div className="flex-between py-[16px]">
                                      <p>نوع تراکنش:</p>
                                      <p>{selectedTransaction?.section || 'ثبت نشده'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>مبلغ:</p>
                                      <div className="text-brand-primary flex-center gap-[4px] font-[600]">
                                        <p>{formatNumber(selectedTransaction.amount)}</p>
                                        <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                                      </div>
                                    </div>
                                    {/* <div className="flex-between py-[16px]">
                                      <p>شناسه تراکنش:</p>
                                      <p>{selectedTransaction?.sale_order_id || 'نامشخص'}</p>
                                    </div> */}
                                    <div className="flex-between py-[16px]">
                                      <p>زمان تراکنش:</p>
                                      <p>
                                        {moment(
                                          selectedTransaction.created_at,
                                          'YYYY-MM-DDTHH-mm-ss',
                                        ).format('HH:mm:ss - jYYYY/jMM/jDD') || 'ثبت نشده'}
                                      </p>
                                    </div>
                                    {/* <div className="flex-between py-[16px]">
                                      <p>شماره ارجاع:</p>
                                      <p>{selectedTransaction?.ref_id || 'نامشخص'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>درگاه بانک:</p>
                                      <p>{selectedTransaction?.gateway_label || 'نامشخص'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>نام مسافر:</p>
                                      <p>{selectedTransaction?.passenger_name || 'نامشخص'}</p>
                                    </div> */}
                                  </div>
                                )}
                              </CustomDrawer>
                            </TableCell>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="mt-10 w-full text-center text-sm sm:mt-6 sm:text-base">
                  هیچ تراکنشی یافت نشد!
                </p>
              )
            ) : null}
            {!isLoading ? <CustomPagination pages={walletMeta[walletPage]} /> : null}
          </TabsContent>
          <TabsContent value="online" className="flex flex-col gap-[24px]">
            {/* Large screen UI */}
            {isLargeScreen ? (
              online[onlinePage]?.length ? (
                <div className="mt-[24px] px-[16px] xl:px-[35px]">
                  <div className="grid grid-cols-[1fr_0.9fr_1.1fr_1fr] px-6 font-[600]">
                    <span>وضعیت تراکنش</span>
                    <span>مبلغ</span>
                    <span>شناسه تراکنش</span>
                    <span className="text-start">زمان تراکنش</span>
                  </div>
                  <div className="my-[40px]">
                    <CustomAccordion
                      type="multiple"
                      groupItems={onlineTransactionsAccordion}
                      triggerClassName="flex items-center cursor-pointer"
                      mainAccordionClassName="border-b border-[#D3DBE0]"
                    />
                  </div>
                </div>
              ) : (
                <p className="mt-6 w-full text-center text-base">هیچ تراکنشی یافت نشد!</p>
              )
            ) : null}
            {/* Medium and Small screen UI */}
            {!isLargeScreen ? (
              online[onlinePage]?.length ? (
                <div className="rounded-[12px] border border-[#E0E6F2] bg-white p-[16px]">
                  <div className="overflow-hidden rounded-[8px] border border-[#E0E6F2]">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-back-50 flex">
                          <TableHead isWallet={false}>وضعیت تراکنش</TableHead>
                          <TableHead isWallet={false}>مبلغ</TableHead>
                          <TableHead isWallet={false}>شناسه تراکنش</TableHead>
                          <TableHead isWallet={false}>جزئیات</TableHead>
                        </tr>
                      </thead>
                      <tbody>
                        {online[onlinePage].map((item, index) => (
                          <tr
                            className={`flex ${index % 2 !== 0 ? 'bg-back-50' : ''}`}
                            key={item.id}
                          >
                            <TableCell isWallet={false}>
                              <span
                                className={
                                  item?.state === 'پرداخت موفق' ? 'text-green-600' : 'text-red-600'
                                }
                              >
                                {item?.state || 'نامشخص'}
                              </span>
                            </TableCell>
                            <TableCell isWallet={false}>
                              {(
                                <div className="text-brand-primary flex-center gap-[4px] text-xs font-[600] sm:text-sm">
                                  <p>{formatNumber(item.amount)}</p>
                                  <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                                </div>
                              ) || 'ثبت نشده'}
                            </TableCell>
                            <TableCell isWallet={false}>
                              {item?.sale_order_id || 'نامشخص'}
                            </TableCell>
                            <TableCell isWallet={false}>
                              <CustomDrawer
                                variant="profile.user"
                                title="جزئیات تراکنش"
                                titleIcon={
                                  <Icon
                                    name={CardIconV2}
                                    className="icon-black h-[20px] w-[20px]"
                                  />
                                }
                                placeholder="مشاهده"
                                open={openDrawer}
                                setOpen={setOpenDrawer}
                                className="!h-auto"
                                titleClassName="text-base"
                                triggerClassName="!text-brand-primary !text-center !text-sm hover:text-brand-primary/80 cursor-pointer"
                                triggerOnClick={() => setSelectedTransaction(item)}
                              >
                                {selectedTransaction && (
                                  <div className="bg-back-50 mt-[24px] flex flex-col divide-y divide-[#D3DBE0] rounded-[8px] px-[16px]">
                                    <div className="flex-between py-[16px]">
                                      <p>وضعیت تراکنش:</p>
                                      <p
                                        className={
                                          selectedTransaction?.state === 'پرداخت موفق'
                                            ? 'text-green-600'
                                            : 'text-red-600'
                                        }
                                      >
                                        {selectedTransaction?.state || 'نامشخص'}
                                      </p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>مبلغ:</p>
                                      <div className="text-brand-primary flex-center gap-[4px] font-[600]">
                                        <p>{formatNumber(selectedTransaction.amount)}</p>
                                        <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                                      </div>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>شناسه تراکنش:</p>
                                      <p>{selectedTransaction?.sale_order_id || 'نامشخص'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>زمان تراکنش:</p>
                                      <p>
                                        {moment(
                                          selectedTransaction.created_at,
                                          'YYYY-MM-DDTHH-mm-ss',
                                        ).format('HH:mm:ss - jYYYY/jMM/jDD') || 'ثبت نشده'}
                                      </p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>شماره ارجاع:</p>
                                      <p>{selectedTransaction?.ref_id || 'نامشخص'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>درگاه بانک:</p>
                                      <p>{selectedTransaction?.gateway_label || 'نامشخص'}</p>
                                    </div>
                                    <div className="flex-between py-[16px]">
                                      <p>نام مسافر:</p>
                                      <p>{selectedTransaction?.passenger_name || 'نامشخص'}</p>
                                    </div>
                                  </div>
                                )}
                              </CustomDrawer>
                            </TableCell>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <p className="mt-10 w-full text-center text-sm sm:mt-6 sm:text-base">
                  هیچ تراکنشی یافت نشد!
                </p>
              )
            ) : null}
            {!isLoading ? <CustomPagination pages={onlineMeta[onlinePage]} /> : null}
          </TabsContent>
        </Tabs>
      </div>
    </SectionBox>
  );
}

export default Transactions;
