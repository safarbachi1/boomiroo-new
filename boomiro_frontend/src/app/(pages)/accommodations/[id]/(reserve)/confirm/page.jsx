import { getToken, getUser } from '@/lib/server/actions/cookies';
import StatusCard from '@/components/ui/card/StatusCard';
import { PaymentInfoCardAccommodation } from '@/components/ui/card';
import { getAccommodationReservationStatus } from '@/lib/server/actions/reservation';
import { notFound } from 'next/navigation';

async function AccommodationResereveConfirmPage({ params, searchParams }) {
  searchParams = await searchParams;
  params = await params;
  const resCode = searchParams.res_code;
  const cookieUser = await getUser();
  const user = JSON.parse(cookieUser.value);
  const token = await getToken();
  const { statRes, statErr } = await getAccommodationReservationStatus(resCode, token);
  if (statErr) notFound();

  return (
    <>
      <StatusCard
        type="accommodation"
        user={user}
        initialDuration={
          statRes?.status === 'awaiting_host'
            ? statRes?.seconds_left_to_expire_confirm
            : statRes?.status === 'awaiting_payment'
              ? statRes?.seconds_left_to_expire_payment
              : statRes?.status === 'awaiting_installment_approval'
                ? statRes?.seconds_left_to_approval_expire
                : ''
        }
        initialStatus={
          statRes?.status === 'awaiting_installment_approval'
            ? `${statRes?.status}-${statRes?.installment_status}`
            : statRes?.status
        }
        initialLabel={statRes?.status_label}
        trackingCode={statRes?.tracking_code}
        initialDatetime={
          statRes?.status === 'awaiting_host'
            ? statRes?.expire_confirm_date_time_shamsi
            : statRes?.status === 'awaiting_payment'
              ? statRes?.expire_payment_date_time_shamsi
              : ''
        }
      />
      <PaymentInfoCardAccommodation
        payInfo={statRes?.payment_details}
        initialStatus={
          statRes?.status === 'awaiting_installment_approval'
            ? `${statRes?.status}-${statRes?.installment_status}`
            : statRes?.status
        }
        installments={statRes?.installment_details?.installments}
        downPayment={statRes?.installment_details?.down_payment}
        hasInstallmentApproval={statRes?.has_installment_approval}
      />
    </>
  );
}

export default AccommodationResereveConfirmPage;
