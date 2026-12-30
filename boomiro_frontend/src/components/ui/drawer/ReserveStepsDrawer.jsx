import {
  ArrowLeftIcon,
  ArrowSquareLeft,
  CalendarIcon,
  CalendarIconOutline,
  CalendarIconV2,
  CardIconV2,
  CloseIcon,
  EnvelopeIcon,
  InfoCircleIcon,
  MessagesIcon,
  ReceiptIcon,
  TicketIconV2,
  UsersIcon,
} from '@/icons';
import Icon from '../icon';
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle } from '../shadcn/drawer';
import moment from 'jalali-moment';
import { Fragment, useState } from 'react';
import toast from 'react-hot-toast';
import { sendReserveInfoAccommodations } from '@/lib/server/actions/reservation';
import { createNewChat } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';
import { usePublicStore } from '@/app/store/publicStore';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Textarea } from '../shadcn/textarea';

function ReserveStepsDrawer({ open, setOpen, step, setStep, receipt, reserveReceiverId }) {
  const pathname = usePathname();
  const params = useParams();
  const router = useRouter();
  const [showChat, setShowChat] = useState(false);
  const [message, setMessage] = useState('');
  const roomId = usePublicStore(state => state.roomId);
  const setOpenRulesSidebar = usePublicStore(state => state.setOpenRulesSidebar);
  const userInfo = usePublicStore(state => state.userInfo);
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
          sender_type: 'traveler',
          sender_id: userInfo?.id,
          receiver_type: 'boombaan',
          message: message,
          reservation_id: null,
        };

        const { createChatRes, createChatErr } = await createNewChat(token, chatInfo);
        if (createChatRes) {
          toast.success('گفتگو با میزبان با موفقیت ثبت شد');
        } else if (createChatErr) {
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
            icon: ReceiptIcon,
          },
          {
            title: 'تاریخ خروج',
            value: `${moment(receipt?.checkout, 'YYYY/MM/DD')
              .locale('fa')
              .format('dddd YYYY/MM/DD')
              .toString()
              .replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[d])}`,
            icon: ReceiptIcon,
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
      <div
        className="border-back-200 mt-[24px] flex w-full flex-col items-center justify-center overflow-x-hidden rounded-[8px] border bg-white p-[16px] shadow-[0_4px_4px_0_rgba(0,0,0,0.15)]"
        key={idx}
      >
        <div className="grid w-full grid-cols-1 items-center justify-start gap-[25px]">
          {row.rowOne.map((item, index) => (
            <div className="flex-start gap-[4px]" key={index}>
              <Icon name={item.icon} className="icon-txt-900 icon-24" />
              <p className="text-right text-[16px] font-[600] text-[#353535]">
                {item.title} : {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className="flex-between circle-textures mt-[32px] w-full border-b border-dashed border-b-[#d3d3d3] pb-[50px] whitespace-nowrap">
          {row.rowTwo.map((item, index) => (
            <div className="flex-start gap-[4px]" key={index}>
              <Icon name={item.icon} className="icon-txt-900 icon-24" />
              <p className="text-right text-[16px] font-[600] text-[#353535]">
                {item.title} : {item.value}
              </p>
            </div>
          ))}
        </div>
        <div className="flex-center mt-[30px] w-full">
          <div className="flex-between w-full rounded-[32px] bg-[#F5F8FC] p-[11px]">
            <span className="flex-start gap-[5px]">
              <Icon name={CardIconV2} />
              <p className="text-right text-[14px] font-[600] text-[#353535] lg:text-[20px]">
                مبلغ قابل پرداخت{' '}
              </p>
            </span>
            <p className="text-right text-[14px] font-[600] text-[#353535] lg:text-[20px]">
              {Number(receipt?.bill?.payable).toLocaleString('fa-IR')} تومان{' '}
            </p>
          </div>
        </div>
      </div>
    ));
  }
  if (step === 2) {
    content = items.step2.map((row, index) => (
      <div
        className="border-back-200 mt-[24px] flex w-full flex-col items-center justify-center overflow-x-hidden rounded-[8px] border bg-white p-[16px] shadow-[0_4px_4px_0_rgba(0,0,0,0.15)]"
        key={index}
      >
        <div className="bg-back-50 flex w-full shrink-0 flex-col items-center justify-start gap-[10px] rounded-[8px] p-[16px]">
          {row.rowOne.map((item, idx) => (
            <Fragment key={idx}>
              <div className="flex-start w-full gap-[6px]">
                <Icon name={item.icon} className="icon-24" />
                <p className="text-right text-[14px] font-[600] text-[#353535]">{item.title}</p>
              </div>
              <div className="grid w-full grid-cols-1">
                {item.value.map((val, valdx) => (
                  <p
                    className="relative self-stretch text-right text-[14px] font-[600] text-nowrap text-[#353535] before:absolute before:top-0 before:right-[-12px] before:text-[16px] before:content-['•'] lg:text-[20px]"
                    key={valdx}
                  >
                    {val}
                  </p>
                ))}
              </div>
            </Fragment>
          ))}
        </div>
        <button
          className="flex-center flex-center mt-[8px] h-[40px] w-[90%] cursor-pointer gap-[6px] rounded-[8px] border border-[#117E7C] bg-white p-[8px]"
          onClick={() => {
            setOpenRulesSidebar(true);
          }}
        >
          <p className="text-brand-primary text-[14px] font-[600]">قوانین سایت بومیرو</p>
          <Icon name={ArrowLeftIcon} className="icon-20 icon-primary" />
        </button>
        <div className="bg-back-50 mt-[24px] flex w-full shrink-0 flex-col items-center justify-start gap-[10px] rounded-[8px] p-[16px]">
          {row.rowTwo.map((item, idx) => (
            <Fragment key={idx}>
              <div className="flex-start w-full gap-[6px]">
                <Icon name={item.icon} className="icon-24" />
                <p className="text-right text-[14px] font-[600] text-[#353535]">{item.title}</p>
              </div>
              <div className="grid w-full grid-cols-1">
                <p className="relative self-stretch text-right text-[14px] font-[600] text-[#353535] before:absolute before:top-0 before:right-[-12px] before:text-[16px] before:content-['•'] lg:text-[20px]">
                  {item.value}
                </p>
              </div>
            </Fragment>
          ))}
        </div>
      </div>
    ));
  }
  if (step === 3) {
    content = items.step3.map((row, index) => (
      <Fragment key={index}>
        <div className="flex-center border-txt-200 h-auto w-full flex-col gap-[16px] rounded-[8px] border bg-white p-[8px]">
          <div className="flex-between h-[40px] w-full">
            <div className="flex-start gap-[6px]">
              <Icon name={MessagesIcon} className="icon-24 icon-txt-500" />
              <p className="text-txt-500 text-right text-[14px] font-[600]">
                {`گفت و گو با میزبان (${row.hostName})`}
              </p>
            </div>
            <button className="flex-start gap-[6px]">
              <p
                className="text-brand-primary text-right text-[12px] font-[600]"
                onClick={() => setShowChat(prevState => !prevState)}
              >
                {showChat ? 'بستن گفتگو' : 'شروع گفتگو'}
              </p>
              <Icon
                name={ArrowLeftIcon}
                className={`transition-all duration-300 ${showChat && '-rotate-90'} icon-primary icon-24`}
              />
            </button>
          </div>
          {showChat && (
            <div className="flex-center w-full flex-col gap-[8px] rounded-[12px]">
              <Textarea
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="متن پیام"
                className="bg-back-100 placeholder:text-txt-400 text-txt-900 h-[132px] rounded-[12px] text-[12px]"
              />
              <p className="self-stretch text-right text-[12px] text-[#353535]">
                با شروع گفتگو رزرو از حالت فوری خارج میشود.
              </p>
            </div>
          )}
        </div>
        <div className="flex-center w-full flex-col gap-[8px]">
          <div className="bg-back-100 flex-center w-full flex-col gap-[16px] rounded-[8px] p-[16px]">
            <div className="flex-between w-full">
              <p className="text-[14px] font-[600] text-[#353535]">مبلغ صورتحساب</p>
              <p className="text-[14px] font-[600] text-[#353535]">
                {Number(row.receiptPrice).toLocaleString('fa-IR')} تومان
              </p>
            </div>
            <div className="flex-between w-full">
              <p className="text-[14px] font-[600] text-[#353535]"> مبلغ قابل پرداخت</p>
              <p className="text-[14px] font-[600] text-[#353535]">
                {Number(row.finalPrice).toLocaleString('fa-IR')} تومان
              </p>
            </div>
          </div>
          <div className="flex-start mt-[16px] w-full gap-[6px]">
            <Icon name={InfoCircleIcon} className="icon-24" />
            <p className="text-right text-[12px] text-[#353535]">
              پرداخت از طریق درگاه های امن بانکی و با استفاده از تمامی کارت های بانکی عضو شتاب قابل
              انجام است.
            </p>
          </div>
        </div>
      </Fragment>
    ));
  }
  return (
    <Drawer open={open} onOpenChange={setOpen}>
      <DrawerContent className="mx-auto w-full max-w-[440px]">
        <DrawerHeader className="border-b-txt-200 grid w-full grid-cols-2 border-b border-dashed sm:text-center">
          <DrawerTitle>
            <div className="flex-start w-full gap-[4px]">
              <Icon name={ReceiptIcon} className="icon-24 icon-txt-900" />
              <p className="text-txt-900 text-[16px] font-[600]">اطلاعات رزرو</p>
            </div>
          </DrawerTitle>
          <DrawerClose className="flex-end">
            <Icon name={CloseIcon} className="icon-24" />
          </DrawerClose>
        </DrawerHeader>
        <div className="custom-scrollbar h-full max-h-[500px] overflow-y-auto" dir="ltr">
          <div
            className="flex w-full flex-col items-start justify-center gap-[24px] px-[24px]"
            dir="rtl"
          >
            <div className="flex-center w-full">
              <div className="grid w-full grid-cols-3 gap-[30px] py-[20px]">
                {steps.map((item, index) => (
                  <button
                    onClick={() => setStep(index + 1)}
                    className={`flex-start cursor-pointer gap-[8px] whitespace-nowrap`}
                    key={index}
                  >
                    <span
                      className={`flex-center ${item.active ? 'bg-brand-primary' : 'bg-txt-200'} h-[32px] w-[32px] rounded-[20px] p-[8px]`}
                    >
                      <Icon name={ReceiptIcon} className={`icon-white icon-20`} />
                    </span>
                    <p
                      className={`${item.active ? 'text-brand-primary' : 'text-txt-200'} text-right text-[12px] font-[600]`}
                    >
                      {item.title}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {content}

            <div className="grid w-full grid-cols-2 items-center justify-center gap-[16px] whitespace-nowrap">
              <button
                className="flex-center border-brand-primary h-[48px] rounded-[8px] border-[1.5px] bg-white p-[4px_16px]"
                onClick={() => {
                  setOpen(false);
                  setStep(1);
                }}
              >
                <p className="text-brand-primary text-center text-[16px]">ویرایش</p>
              </button>
              <button className="flex-center bg-brand-primary h-[48px] gap-[6px] rounded-[8px] p-[4px_16px]">
                <p
                  className="text-center text-[16px] text-white"
                  onClick={e => handleReserveSteps(e)}
                >
                  {step !== 3 ? 'تایید و ادامه' : 'ثبت اطلاعات'}
                </p>
                {step !== 3 ? <Icon name={ArrowSquareLeft} className="icon-24 icon-white" /> : null}
              </button>
            </div>
          </div>
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export default ReserveStepsDrawer;
