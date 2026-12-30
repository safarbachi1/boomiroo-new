'use client';

import {
  ArrowLeftIcon,
  CalendarIconOutline,
  CardIconV2,
  EnvelopeIcon,
  InfoCircleIcon,
  MessagesIcon,
  ReceiptIcon,
  TicketIconV2,
  UsersIcon,
} from '@/icons';
import Icon from '../icon';
import { Fragment, useState } from 'react';
import moment from 'jalali-moment';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Textarea } from '../shadcn/textarea';
import { usePublicStore } from '@/app/store/publicStore';
import {
  sendAccommodationReserve,
  sendReserveInfoAccommodations,
} from '@/lib/server/actions/reservation';
import { SpinLoading } from '../loading';
import { getToken } from '@/lib/server/actions/cookies';
import { createNewChat } from '@/lib/server/actions/chat';
import toast from 'react-hot-toast';

function ReserveSteps({ setOpen, receipt, type, reserveReceiverId, step, setStep }) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const [showChat, setShowChat] = useState(false);
  const setOpenRulesSidebar = usePublicStore(state => state.setOpenRulesSidebar);
  const [message, setMessage] = useState('');
  const roomId = usePublicStore(state => state.roomId);
  // const setAccomDate = usePublicStore(state => state.setAccomDate);
  const [loading, setLoading] = useState(false);
  const setReserveInfo = usePublicStore(state => state.setReserveInfo);

  const handleReserveSteps = async e => {
    e.stopPropagation();
    if (step === 3) {
      const token = await getToken();

      const payload = {
        checkin: receipt.checkin,
        checkout: receipt.checkout,
        guest_count: receipt.guests.total,
        adults_count: receipt.adults_count,
        babys_count: receipt.babys_count,
        room_id: roomId,
        accommodation_id: params.id,
      };
      setLoading(true);
      if (message.trim() !== '') {
        const chatInfo = {
          topic: 'other',
          receiver_id: reserveReceiverId,
          receiver_type: 'boombaan',
          message: message,
          reservation_id: null,
        };

        const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
        if (createChatRes) {
          toast.success('گفتگو با میزبان با موفقیت ثبت شد');
        } else if (createChatErr) {
          console.log(createChatErr);
          toast.error('مشکلی در ثبت گفتگو به وجود آمده');
        }
      }
      const { reserveRes, reserveErr } = await sendReserveInfoAccommodations(payload, token);
      if (reserveRes) {
        setReserveInfo(reserveRes);
        if (roomId) {
          router.push(`${pathname}/passengers?room=${roomId}`);
        } else {
          router.push(`${pathname}/passengers`);
        }
      } else if (reserveErr) {
        toast.error('مشکلی در ثبت رزرو به وجود آمده');
      }
      setLoading(false);
    }

    setStep(prevState => {
      if (prevState === 3) return prevState;
      else return prevState + 1;
    });
  };

  const steps = [
    {
      title: 'اطلاعات رزرو',
      active: step >= 1,
    },
    {
      title: 'قوانین و مقررات',
      active: step >= 2,
    },
    {
      title: 'ثبت رزرو',
      active: step === 3,
    },
  ];

  const items = {
    step1: [
      {
        rowOne: [
          {
            title: 'تاریخ ورود',
            value: `${moment(receipt?.checkin, 'YYYY/MM/DD')
              .locale('fa')
              .format('dddd YYYY/MM/DD')
              .toString()
              .replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])}`,
            icon: CalendarIconOutline,
          },
          {
            title: 'تاریخ خروج',
            value: `${moment(receipt?.checkout, 'YYYY/MM/DD')
              .locale('fa')
              .format('dddd YYYY/MM/DD')
              .toString()
              .replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])}`,
            icon: CalendarIconOutline,
          },
        ],
        rowTwo: [
          {
            title: 'تعداد نفرات',
            value: `${receipt?.guests?.total} نفر`,
            icon: UsersIcon,
          },
          {
            title: 'به مدت',
            value: `${receipt?.stays_count} شب`,
            icon: TicketIconV2,
          },
        ],
      },
    ],
    step2: [
      {
        rowOne: [
          {
            title: 'مقررات اقامتگاه',
            icon: EnvelopeIcon,
            value: receipt?.bill?.rules,
          },
        ],
        rowTwo: [
          {
            title: 'سیاست لغو رزرو',
            icon: EnvelopeIcon,
            value: receipt?.bill?.cancellation_policy,
          },
        ],
      },
    ],
    step3: [
      {
        hostName: receipt?.bill?.boombaan?.full_name,
        receiptPrice: `${receipt?.bill?.pay_bank}`,
        finalPrice: `${receipt?.bill?.payable}`,
      },
    ],
  };
  let content;
  if (step === 1) {
    content = items.step1.map((row, idx) => (
      <Fragment key={idx}>
        <div
          className="flex w-full flex-col items-center justify-between gap-[10px] border-b border-dashed border-b-[#d3d3d3] pb-[30px] xl:flex-row"
          key={idx}
        >
          {row.rowOne.map((item, index) => (
            <div
              className="flex-start mr-[10px] w-full gap-[6px] whitespace-nowrap lg:mr-0 xl:w-[50%]"
              key={index}
            >
              <Icon name={item.icon} className="icon-txt-900 icon-15-24" />
              <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                {item.title} : {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className="circle-textures mt-[30px] grid w-full grid-cols-1 border-b border-dashed border-b-[#d3d3d3] pb-[50px] whitespace-nowrap xl:grid-cols-2">
          {row.rowTwo.map((item, index) => (
            <div className="flex-start w-[50%] gap-[6px]" key={index}>
              <Icon name={item.icon} className="icon-txt-900 icon-15-24" />
              <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                {item.title} : {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className="flex-center mt-[30px] w-full">
          <div className="flex-between w-full rounded-[32px] bg-[#F5F8FC] p-[11px]">
            <span className="flex-start gap-[5px]">
              <Icon name={CardIconV2} />
              <p className="text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                مبلغ قابل پرداخت{' '}
              </p>
            </span>
            <p className="text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
              {Number(receipt?.bill?.payable).toLocaleString('fa-IR')} تومان{' '}
            </p>
          </div>
        </div>
      </Fragment>
    ));
  }
  if (step === 2) {
    content = items.step2.map((row, idx) => (
      <Fragment key={idx}>
        <div className="flex w-full flex-col items-start justify-start border-b border-dashed border-b-[#d3d3d3] pb-[30px] lg:flex-row lg:items-center lg:justify-between">
          {row.rowOne.map((item, index) => (
            <div className="flex w-[50%] flex-col items-start justify-start gap-[6px]" key={index}>
              <span className="flex-start gap-[4px]">
                <Icon name={item.icon} className="icon-txt-900 icon-15-24" />
                <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                  {item.title}
                </p>
              </span>
              {item.value.map((val, valdx) => (
                <p
                  className="relative self-stretch text-right text-[14px] font-[500] text-nowrap text-[#353535] before:absolute before:right-[-12px] before:bottom-[2px] before:text-[16px] before:content-['•'] lg:text-[20px]"
                  key={valdx}
                >
                  {val}
                </p>
              ))}
            </div>
          ))}
          <button
            className="text-brand-primary flex-center cursor-pointer self-end text-center text-[14px] font-[500] md:text-[18px]"
            onClick={() => {
              setOpenRulesSidebar(true);
            }}
          >
            قوانین سایت بومیرو
            <Icon name={ArrowLeftIcon} className="icon-15-24 icon-primary" />
          </button>
        </div>
        <div className="flex-between mt-[30px] w-full">
          {row.rowTwo.map((item, index) => (
            <div className="flex w-full flex-col items-start justify-start gap-[6px]" key={index}>
              <span className="flex-start gap-[4px]">
                <Icon name={item.icon} className="icon-txt-900 icon-15-24" />
                <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                  {item.title}
                </p>
              </span>
              <p className="relative self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
                {item.value}
              </p>
            </div>
          ))}
        </div>
      </Fragment>
    ));
  }
  if (step === 3) {
    content = items.step3.map((row, index) => (
      <Fragment key={index}>
        <div className="flex-center w-full flex-col gap-[10px]">
          <div className="flex-between border-txt-200 h-[55px] w-[95%] rounded-[8px] border bg-white px-[5px] py-[12px] lg:w-full">
            <div className="flex-start gap-[4px]">
              <Icon name={MessagesIcon} className="icon-15-24 icon-txt-900" />
              <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[18px]">{`گفت و گو با میزبان (${row.hostName})`}</p>
            </div>
            <button
              className="text-brand-primary flex-center cursor-pointer gap-[6px] text-center text-[14px] font-[500] lg:text-[18px]"
              onClick={() => setShowChat(prevState => !prevState)}
            >
              {showChat ? 'بستن گفتگو' : 'شروع گفتگو'}
              <Icon
                name={ArrowLeftIcon}
                className={`transition-all duration-300 ${showChat && '-rotate-90'} icon-24 icon-primary flex-center`}
              />
            </button>
          </div>
          {showChat && (
            <div className="flex-center w-full rounded-[12px]">
              <Textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="متن پیام"
                className="bg-back-100 placeholder:text-txt-400 text-txt-900 h-[160px] rounded-[12px] text-[14px]"
              />
            </div>
          )}
        </div>
        <div className="mt-[16px] flex w-[95%] flex-col items-center justify-start gap-[16px] rounded-[8px] border border-[#E9EFF4] bg-[#F3F3F3] px-[12px] py-[20px] lg:w-full">
          <div className="flex-between w-full">
            <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
              مبلغ صورتحساب
            </p>
            <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
              {Number(row.receiptPrice).toLocaleString('fa-IR')} تومان
            </p>
          </div>
          <div className="flex-between w-full">
            <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
              مبلغ قابل پرداخت
            </p>
            <p className="self-stretch text-right text-[14px] font-[500] text-[#353535] lg:text-[20px]">
              {Number(row.finalPrice).toLocaleString('fa-IR')} تومان
            </p>
          </div>
        </div>
        <div className="flex-start mt-[16px] w-full gap-[6px]">
          <Icon name={InfoCircleIcon} className="icon-15-24" />
          <p className="text-right text-[14px] text-[#353535]">
            پرداخت از طریق درگاه های امن بانکی و با استفاده از تمامی کارت های بانکی عضو شتاب قابل
            انجام است.
          </p>
        </div>
      </Fragment>
    ));
  }

  return (
    <div className="h-auto w-full lg:px-[20px] lg:py-[12px]">
      <div className="flex w-[95%] flex-col items-start justify-start gap-[10px] lg:flex-row lg:justify-between">
        {steps.map((item, index) => (
          <button
            onClick={() => setStep(index + 1)}
            className="flex-start cursor-pointer gap-[8px]"
            key={index}
          >
            <span
              className={`flex-center ${item.active ? 'bg-brand-primary' : 'bg-txt-200'} h-[20px] w-[20px] rounded-[20px] p-[8px] lg:h-[40px] lg:w-[40px]`}
            >
              <Icon
                name={ReceiptIcon}
                className={`${item.active ? 'icon-white' : 'icon-white'} icon-15-24`}
              />
            </span>
            <p
              className={`${item.active ? 'text-brand-primary block' : 'text-txt-200 hidden md:block'} text-right text-[16px] font-[500] text-nowrap lg:text-[20px]`}
            >
              {item.title}
            </p>
          </button>
        ))}
      </div>
      <div className="mt-[12px] flex h-auto flex-col overflow-hidden rounded-[16px] border-[#d3d3d3] bg-white lg:mt-[40px] lg:items-center lg:justify-center lg:border lg:p-[20px]">
        <div className="flex-center w-full flex-col lg:p-[10px]">{content}</div>
        <div className="flex-end mt-[20px] w-full gap-[16px] px-[10px] lg:mt-[30px]">
          <button
            className="border-brand-primary flex-center text-brand-primary h-[40px] w-auto cursor-pointer rounded-[8px] border bg-white p-[4px_16px] text-center text-[16px]"
            onClick={() => {
              setOpen(false);
              setStep(1);
            }}
          >
            {step === 1 ? 'ویرایش' : 'بازگشت'}
          </button>
          <button
            className="bg-brand-primary flex-center h-[40px] w-auto cursor-pointer rounded-[8px] p-[4px_16px] text-center text-[16px] text-white"
            onClick={e => handleReserveSteps(e)}
          >
            {loading ? (
              <SpinLoading className="!h-[20px] !w-[20px] border-4 border-white md:!h-[30px] md:w-[30px] lg:!h-[36px] lg:!w-[36px]" />
            ) : step === 3 ? (
              'ثبت درخواست'
            ) : (
              'تایید و ادامه'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReserveSteps;
