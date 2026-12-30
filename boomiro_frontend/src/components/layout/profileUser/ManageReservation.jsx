import Icon from '@/components/ui/icon';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeftIcon, ToomanIcon } from '@/icons';

// Assign status border and color
const reserveStatus = {
  expired: {
    name: 'منقضی شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  rejected: {
    name: 'رد شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  cancelled: {
    name: 'لغو شده',
    borderColor: 'border-[var(--error-color-500)]',
    textColor: 'text-error-500',
  },
  awaiting_payment: {
    name: 'در انتظار پرداخت',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  awaiting_host: {
    name: 'در انتظار تایید',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  paid: {
    name: 'پرداخت شده',
    borderColor: 'border-[var(--color-success-500)]',
    textColor: 'text-success-500',
  },
  paid_installment: {
    name: 'پیش پرداخت شده',
    borderColor: 'border-[var(--color-success-500)]',
    textColor: 'text-success-500',
  },
  awaiting_installment_approval: {
    name: 'در انتظار تایید قسط',
    borderColor: 'border-[var(--warning-color-500)]',
    textColor: 'text-warning-500',
  },
  'awaiting_installment_approval-approved': {
    name: 'قسط تایید شده',
    borderColor: 'border-[var(--color-success-500)]',
    textColor: 'text-success-500',
  },
  'awaiting_installment_approval-rejected': {
    name: 'قسط رد شده',
    borderColor: 'border-[var(--color-error-500)]',
    textColor: 'text-error-500',
  },
};

function ManageReservation({ reserveType, reserves }) {
  console.log('reserves', reserves);

  const formatNumber = num => Number(num).toLocaleString('fa-IR');

  return (
    <section className="flex w-full flex-col gap-[16px]">
      {reserves?.map(reserve => {
        const name = reserveType === 'tour' ? reserve.tour?.name : reserve.accommodation?.name;
        const mainImage =
          reserveType === 'tour'
            ? reserve.tour?.images[0].url
            : reserve.accommodation?.images[0].url;
        return (
          <div
            key={`${reserveType}-${reserve.id}`}
            className={`flex items-center rounded-[12px] border bg-white p-4 shadow-[0px_4px_4px_0px_rgb(0,0,0,0.10)] lg:grid lg:grid-cols-[1.1fr_0.8fr_1.1fr] lg:gap-0 lg:border-none lg:shadow-none xl:grid-cols-[1.4fr_1fr_1fr] ${reserveStatus[reserve.status].borderColor}`}
          >
            <div className="ml-[6px] flex items-center gap-[16px] sm:ml-[16px] lg:ml-0 xl:gap-[32px]">
              <Image
                src={mainImage}
                width={80}
                height={80}
                className="h-[80px] w-[80px] rounded-[8px] object-cover"
                alt="tour-img"
              />
              <p className="hidden text-sm font-[600] sm:text-base lg:!line-clamp-2 lg:items-center lg:justify-start lg:text-sm xl:text-base">
                {name}
              </p>
            </div>
            <div className="ml-auto flex flex-col items-start gap-[10px] lg:w-full lg:flex-row lg:items-center lg:justify-center">
              <p className="line-clamp-1 max-w-[120px] text-sm font-[600] sm:max-w-[280px] sm:text-base md:max-w-[160px] lg:hidden lg:items-center lg:justify-start lg:text-sm xl:text-base">
                {name}
              </p>
              <div className="flex-center gap-[4px] lg:gap-[24px]">
                <p className="block text-center text-xs text-[color:var(--text-color-400)] lg:hidden xl:block xl:text-sm">
                  مبلغ پرداختی:
                </p>
                <div className="flex-center gap-1">
                  <p className="text-brand-primary text-sm font-[600] sm:text-base lg:text-sm xl:text-base">
                    {formatNumber(reserve.final_price)}
                  </p>
                  <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-[14px] lg:flex-row lg:items-center xl:gap-[24px]">
              <div
                className={`rounded-[100px] border-0 text-sm lg:flex lg:h-8 lg:w-[92px] lg:items-center lg:justify-center lg:border xl:h-8 xl:w-[100px] xl:text-base ${reserveStatus[reserve.status].borderColor}`}
              >
                <span
                  className={`text-[10px] sm:text-xs ${reserveStatus[reserve.status].textColor}`}
                >
                  {reserveStatus[reserve.status].name}
                </span>
              </div>
              <Link
                href={`/profile/user/manage_reservation/${reserveType}/${reserve.id}`}
                className="text-brand-primary hover:text-brand-primary/70 hidden items-center justify-end gap-[2px] text-xs transition-all duration-100 sm:justify-center sm:gap-2 lg:flex xl:text-sm"
              >
                مشاهده جزئیات
                <Icon
                  name={ArrowLeftIcon}
                  className="icon-primary h-[16px] w-[16px] sm:h-[20px] sm:w-[20px]"
                />
              </Link>
              <Link
                href={`/profile/user/manage_reservation/${reserveType}/${reserve.id}`}
                className="text-txt-400 flex items-center justify-end gap-[2px] text-xs sm:justify-center sm:gap-2 lg:hidden"
              >
                جزئیات
                <Icon name={ArrowLeftIcon} className="lg:icon-primary h-[16px] w-[16px]" />
              </Link>
            </div>
          </div>
        );
      })}
    </section>
  );
}

export default ManageReservation;
