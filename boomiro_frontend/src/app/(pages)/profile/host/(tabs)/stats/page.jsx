import { CustomBarChart, CustomPieChart } from '@/components/ui/chart';
import Icon from '@/components/ui/icon';
import { CustomSkeleton } from '@/components/ui/loading';
import { Slider } from '@/components/ui/shadcn/slider';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { LikeIcon, MessagesIcon, MoonIconV2, PeopleIcon, ScoreIcon } from '@/icons';
import { getActiveRole, getToken } from '@/lib/server/actions/cookies';
import { getHostStats } from '@/lib/server/actions/profileHost';
import { cn } from '@/lib/utils';
import moment from 'jalali-moment';

async function ProfileHostStatisticsPage() {
  let stats = [];
  const token = await getToken();
  const activeRole = await getActiveRole();
  const { statRes, statErr } = await getHostStats(token, activeRole);
  const data = [
    {
      name: 'دی',
      test: 4000,
    },
    {
      name: 'اسفند',
      test: 3000,
    },
    {
      name: 'اردیبهشت',
      test: 2000,
    },
    {
      name: 'خرداد',
      test: 2780,
    },
    {
      name: 'مهر',
      test: 1890,
    },
    {
      name: 'آبان',
      test: 2390,
    },
    {
      name: 'آذر',
      test: 3490,
    },
  ];

  const allPerformanceParameters = [
    {
      name: 'کل رزرو موفق',
      background: 'bg-brand-primary',
    },
    {
      name: 'درآمد کل',
      background: 'bg-brand-secondary',
    },
  ];

  const thisYearPerformanceParameters = [
    {
      name: 'رزرو موفق',
      background: 'bg-brand-primary',
    },
    {
      name: 'رزرو رد شده',
      background: 'bg-brand-secondary',
    },
    {
      name: 'رزرو تایید شده',
      background: 'bg-back-900',
    },
    {
      name: 'لغو رزرو قطعی',
      background: 'bg-error-500',
    },
  ];

  const accommodationPoints =
    activeRole === 'tourleader'
      ? [
          {
            title: 'صحت مطالب',
            description: 'میزان درستی مطالب درج شده در مشخصات تور',
            value: Number(statRes?.reviews?.criteria?.accuracy),
          },
          {
            title: 'شیوه برخورد مجری تور',
            description: 'میهمان نوازی و نوع برخورد مجری تور با مسافران',
            value: Number(statRes?.reviews?.criteria?.communication),
          },
        ]
      : [
          {
            title: 'صحت مطالب',
            description: 'میزان درستی مطالب درج شده در مشخصات اقامتگاه',
            value: Number(statRes?.reviews?.criteria?.accuracy),
          },
          {
            title: 'شیوه برخورد میزبان',
            description: 'میهمان نوازی و نوع برخورد میزبان با میهمان',
            value: Number(statRes?.reviews?.criteria?.communication),
          },
          {
            title: 'پاکیزگی اقامتگاه',
            description: 'میزان پاکیزگی و نظافت اقامتگاه',
            value: Number(statRes?.reviews?.criteria?.cleanliness),
          },
          {
            title: 'مکان اقامتگاه',
            description: 'موقعیت مکانی اقامتگاه از نظر دسترس پذیر بودن و غیره',
            value: Number(statRes?.reviews?.criteria?.value),
          },
        ];
  return (
    <section className="flex-center w-full">
      <div className="flex-center bg-back-200 w-full flex-col gap-[25px] rounded-[8px] px-[22px] py-[24px]">
        <Tabs className="w-full" defaultValue="all-stats" dir="rtl">
          <TabsList className="custom-scrollbar flex h-full w-full items-center justify-start gap-[16px] overflow-auto bg-transparent pb-[20px] lg:grid lg:grid-cols-5 lg:justify-center lg:pb-0">
            <TabsTrigger
              value="all-stats"
              className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center !max-w-auto h-[40px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white lg:h-[32px]"
            >
              نمای کلی
            </TabsTrigger>
            <TabsTrigger
              value="views"
              className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[40px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white lg:h-[32px]"
            >
              تعداد بازدید
            </TabsTrigger>
            <TabsTrigger
              value="reservations"
              className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[40px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white lg:h-[32px]"
            >
              تعداد ررزو
            </TabsTrigger>
            <TabsTrigger
              value="income"
              className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[40px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white lg:h-[32px]"
            >
              درآمد
            </TabsTrigger>
            <TabsTrigger
              value="rating"
              className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[40px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white lg:h-[32px]"
            >
              امتیاز {activeRole === 'boombaan' ? 'اقامتگاه' : 'تور'}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all-stats" className="mt-[25px] overflow-hidden">
            <Tabs className="w-full" defaultValue="stats-all" dir="rtl">
              <div className="flex w-full flex-col items-start justify-between gap-[20px] rounded-[8px] bg-white px-[24px] py-[14px]">
                <div className="flex-start gap-[30px]">
                  <TabsList className="grid w-full grid-cols-2 gap-[16px] bg-transparent">
                    <TabsTrigger
                      value="stats-all"
                      className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] w-full cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                    >
                      عملکرد کل
                    </TabsTrigger>
                    <TabsTrigger
                      value="stats-this-year"
                      className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                    >
                      عملکرد یکسال اخیر
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent
                  value="stats-all"
                  className="flex w-full flex-col-reverse items-center justify-center md:flex-row md:items-start lg:justify-between"
                >
                  {statRes?.pie?.total_reservations || statRes?.pie?.total_income ? (
                    <>
                      <div className="mt-10 grid w-full grid-cols-1 gap-[20px] whitespace-nowrap lg:w-auto lg:grid-cols-2 lg:gap-[46px]">
                        {allPerformanceParameters?.map((parameter, index) => (
                          <div className="flex items-center justify-start gap-[8px]" key={index}>
                            <span
                              className={cn(
                                'h-[22px] w-[25px] rounded-[4px]',
                                parameter.background,
                              )}
                            />
                            <p className="text-txt-900 text-[14px] font-[600]">{parameter.name}</p>
                          </div>
                        ))}
                      </div>
                      <div className="w-full lg:w-[30%]">
                        <CustomPieChart
                          data={[
                            { name: 'Group A', value: Number(statRes?.pie?.total_reservations) }, // کل رزرو موفق
                            { name: 'Group B', value: Number(statRes?.pie?.total_income) }, // درآمد کل
                          ]}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="text-txt-500 text-right text-[14px]">
                      اطلاعاتی برای نمایش وجود ندارد.
                    </p>
                  )}
                </TabsContent>
                <TabsContent
                  value="stats-this-year"
                  className="flex w-full grid-cols-2 flex-col-reverse items-center justify-center md:flex-row md:items-start md:justify-between lg:grid"
                >
                  {statRes?.yearly?.approved ||
                  statRes?.yearly?.rejected ||
                  statRes?.yearly?.successful ||
                  statRes?.yearly?.cancelled ? (
                    <>
                      <div className="mt-10 grid w-full grid-cols-2 items-center justify-center gap-x-[20px] gap-y-[10px] sm:grid-cols-4 md:grid-cols-1 lg:w-auto lg:grid-cols-2 lg:items-start lg:justify-start lg:gap-x-[46px] lg:gap-y-[24px]">
                        {thisYearPerformanceParameters.map((parameter, index) => (
                          <div
                            className="flex items-start justify-start gap-[8px] whitespace-nowrap lg:w-auto lg:grid-cols-2"
                            key={index}
                          >
                            <span
                              className={cn(
                                'h-[22px] w-[25px] rounded-[4px]',
                                parameter.background,
                              )}
                            />
                            <p className="text-txt-900 text-[14px] font-[600]">{parameter.name}</p>
                          </div>
                        ))}
                      </div>
                      <div className="flex-end w-full">
                        <CustomPieChart
                          data={[
                            { name: 'Group A', value: statRes?.yearly?.approved }, // رزرو رد شده
                            { name: 'Group B', value: statRes?.yearly?.rejected }, // رزرو موفق
                            { name: 'Group C', value: statRes?.yearly?.successful }, // رزرو تایید شده
                            { name: 'Group D', value: statRes?.yearly?.cancelled }, // رزرو لغو شده
                          ]}
                        />
                      </div>
                    </>
                  ) : (
                    <p className="text-txt-500 text-right text-[14px]">
                      اطلاعاتی برای نمایش وجود ندارد.
                    </p>
                  )}
                </TabsContent>
              </div>
              <div className="mt-6 grid grid-cols-1 rounded-[8px] bg-white px-[24px] py-[14px] md:grid-cols-2 lg:grid-cols-3">
                <div className="flex items-start gap-2 text-sm font-[500]">
                  <Icon name={PeopleIcon} className="icon-primary icon-15-24" />
                  <span>
                    کل {activeRole === 'boombaan' ? 'مهمان ها' : 'شرکت کنندگان'} :{' '}
                    {activeRole === 'boombaan'
                      ? Number(statRes?.statics?.total_guests)
                      : Number(statRes?.statics?.total_participants)}
                  </span>
                </div>
                {activeRole === 'boombaan' && (
                  <div className="flex items-start gap-2 text-sm font-[500]">
                    <Icon name={MoonIconV2} className="icon-primary icon-15-24" />
                    <span>کل شب های رزرو شده : {Number(statRes?.statics?.total_nights)}</span>
                  </div>
                )}
                <div className="flex items-start gap-2 text-sm font-[500]">
                  <Icon name={LikeIcon} className="icon-primary icon-15-24" />
                  <span>
                    کل افزودن به علاقه مندی های کاربران :{' '}
                    {Number(statRes?.statics?.total_favorites)}
                  </span>
                </div>
              </div>
            </Tabs>
          </TabsContent>

          <TabsContent value="views" className="mt-[25px] overflow-hidden">
            <Tabs className="w-full" defaultValue="views-monthly" dir="rtl">
              <div className="grid grid-cols-1 items-center justify-center gap-[10px] whitespace-nowrap sm:grid-cols-2 lg:grid-cols-3">
                <TabsContent value="views-monthly" className="col-span-2 grid grid-cols-2">
                  <p className="text-txt-900 text-[16px] font-[600]">تعداد بازدید (12 ماه گذشته)</p>
                  <p className="text-txt-900 text-[16px] font-[600]">بازدید کل : 1280 </p>
                </TabsContent>
                <TabsContent value="views-yearly" className="col-span-2 grid grid-cols-2">
                  <p className="text-txt-900 text-[16px] font-[600]">تعداد بازدید (12 ماه گذشته)</p>
                  <p className="text-txt-900 text-[16px] font-[600]">بازدید کل : 1280 </p>
                </TabsContent>

                <TabsList className="col-span-1 grid w-[50%] grid-cols-2 gap-[16px] bg-transparent sm:w-full">
                  <TabsTrigger
                    value="views-monthly"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    ماهانه
                  </TabsTrigger>
                  <TabsTrigger
                    value="views-yearly"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    سالانه
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="views-monthly" className="flex-end mt-[25px] w-full">
                <CustomBarChart data={data} />
              </TabsContent>
              <TabsContent value="views-yearly" className="flex-end mt-[25px] w-full">
                <CustomBarChart data={data} />
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="reservations" className="mt-[25px] overflow-hidden">
            <Tabs className="w-full" defaultValue="reservation-monthly" dir="rtl">
              <div className="grid grid-cols-1 items-center justify-center gap-[10px] whitespace-nowrap sm:grid-cols-2 lg:grid-cols-3">
                <TabsContent value="reservation-monthly" className="grid grid-cols-1">
                  <p className="text-txt-900 text-[16px] font-[600]">
                    تعداد رزرو (12 ماه گذشته) : {Number(statRes?.reservations_chart?.total_year)}
                  </p>
                </TabsContent>
                <TabsContent value="reservation-daily" className="grid grid-cols-1">
                  <p className="text-txt-900 text-[16px] font-[600]">
                    تعداد رزرو (7 روز گذشته) : {Number(statRes?.reservations_chart?.total_week)}
                  </p>
                </TabsContent>
                <p className="text-txt-900 text-[16px] font-[600]">
                  رزرو کل : {Number(statRes?.reservations_chart?.total_reservations)}{' '}
                </p>

                <TabsList className="col-span-1 grid w-[50%] grid-cols-2 gap-[16px] bg-transparent sm:w-full">
                  <TabsTrigger
                    value="reservation-monthly"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    ماهانه
                  </TabsTrigger>
                  <TabsTrigger
                    value="reservation-daily"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    روزانه
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent
                value="reservation-monthly"
                className={`${statRes?.reservations_chart?.monthly?.length ? 'flex-end' : 'flex-start'} mt-[25px] w-full`}
              >
                {statRes?.reservations_chart?.monthly?.length ? (
                  <CustomBarChart
                    data={statRes?.reservations_chart?.monthly.map(item => ({
                      name: item.month_shamsi,
                      value: item.count,
                    }))}
                  />
                ) : (
                  <p className="text-txt-500 text-right text-[14px]">
                    اطلاعاتی برای نمایش وجود ندارد.
                  </p>
                )}
              </TabsContent>
              <TabsContent
                value="reservation-daily"
                className={`${statRes?.reservations_chart?.daily?.length ? 'flex-end' : 'flex-start'} mt-[25px] w-full`}
              >
                {statRes?.reservations_chart?.daily?.length ? (
                  <CustomBarChart
                    data={statRes?.reservations_chart?.daily.map(item => ({
                      name: item.date,
                      value: item.count,
                    }))}
                  />
                ) : (
                  <p className="text-txt-500 text-right text-[14px]">
                    اطلاعاتی برای نمایش وجود ندارد.
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent value="income" className="mt-[25px] overflow-hidden">
            <Tabs className="w-full" defaultValue="income-monthly" dir="rtl">
              <div className="grid grid-cols-1 items-center justify-center gap-[10px] whitespace-nowrap sm:grid-cols-2 lg:grid-cols-3">
                <TabsContent value="income-monthly" className="grid grid-cols-1">
                  <p className="text-txt-900 text-[16px] font-[600]">
                    درآمد (12 ماه گذشته) : {Number(statRes?.income_chart?.total_year)} تومان
                  </p>
                </TabsContent>
                <TabsContent value="income-daily" className="grid grid-cols-1">
                  <p className="text-txt-900 text-[16px] font-[600]">
                    درآمد (7 روز گذشته) : {Number(statRes?.income_chart?.total_week)} تومان
                  </p>
                </TabsContent>
                <p className="text-txt-900 text-[16px] font-[600]">
                  درآمد کل : {Number(statRes?.income_chart?.total_income)} تومان{' '}
                </p>

                <TabsList className="col-span-1 grid w-[50%] grid-cols-2 gap-[16px] bg-transparent sm:w-full">
                  <TabsTrigger
                    value="income-monthly"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    ماهانه
                  </TabsTrigger>
                  <TabsTrigger
                    value="income-daily"
                    className="data-[state=active]:hover:bg-brand-primary/98 text-brand-primary border-brand-primary data-[state=active]:bg-brand-primary flex-center h-[32px] cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-[12px] shadow-none ring-0 transition-all duration-100 hover:bg-white/30 hover:shadow-sm data-[state=active]:border-0 data-[state=active]:text-white"
                  >
                    روزانه
                  </TabsTrigger>
                </TabsList>
              </div>
              <TabsContent
                value="income-monthly"
                className={`${statRes?.income_chart?.monthly?.length ? 'flex-end' : 'flex-start'} mt-[25px] w-full`}
              >
                {statRes?.income_chart?.monthly?.length ? (
                  <CustomBarChart
                    data={statRes?.income_chart?.monthly.map(item => ({
                      name: item.month_shamsi,
                      value: item.income,
                    }))}
                  />
                ) : (
                  <p className="text-txt-500 text-right text-[14px]">
                    اطلاعاتی برای نمایش وجود ندارد.
                  </p>
                )}
              </TabsContent>
              <TabsContent
                value="income-daily"
                className={`${statRes?.income_chart?.daily?.length ? 'flex-end' : 'flex-start'} mt-[25px] w-full`}
              >
                {statRes?.income_chart?.daily?.length ? (
                  <CustomBarChart
                    data={statRes?.income_chart?.daily.map(item => ({
                      name: item.date,
                      value: item.income,
                    }))}
                  />
                ) : (
                  <p className="text-txt-500 text-right text-[14px]">
                    اطلاعاتی برای نمایش وجود ندارد.
                  </p>
                )}
              </TabsContent>
            </Tabs>
          </TabsContent>

          <TabsContent
            value="rating"
            className="mt-[25px] rounded-[8px] bg-white px-[24px] py-[20px]"
          >
            <div className="border-txt-200 flex flex-col items-start justify-start gap-[32px] border-b pb-[17px] sm:flex-row sm:items-center">
              <div className="flex-center gap-1 font-[600]">
                <Icon name={MessagesIcon} className="icon-15-24" />
                تعداد نظرها: {Number(statRes?.reviews?.total_reviews)}
              </div>
              <div className="flex-center gap-1 font-[600]">
                <Icon name={ScoreIcon} className="icon-15-24" />
                میانگین امتیاز : {Number(statRes?.reviews?.average_rating)}
              </div>
            </div>
            <div className="mt-[24px] mb-[80px] grid grid-cols-1 gap-y-[32px] lg:grid-cols-2">
              {accommodationPoints.map((point, index) => (
                <div className="flex flex-col items-start gap-[10px]" key={index}>
                  <p className="font-[600]">{point.title}</p>
                  <p className="text-xs">{point.description}</p>
                  <div className="flex w-full items-center gap-2">
                    <Slider
                      defaultValue={[point?.value]}
                      min={0}
                      max={5}
                      className="w-[80%]"
                      trackClassName="data-[slot=slider-track]:h-[10px]"
                      thumbClassName="data-[slot=slider-thumb]:bg-brand-primary !h-[10px]"
                      style={{ pointerEvents: 'none' }} // جلوگیری از تغییر
                      disable
                    />
                    <p className="text-xs">{Number(point?.value)} از 5</p>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </section>
  );
}

export default ProfileHostStatisticsPage;
