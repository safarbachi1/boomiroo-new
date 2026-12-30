import { Container } from '@/components/layout/container';
import Footer from '@/components/layout/footer';
import { ReserveActions } from '@/components/ui/actions';
import { CircleCountdown } from '@/components/ui/countdown';
import { ReservationHero } from '@/components/ui/hero';
import Icon from '@/components/ui/icon';
import Navbar from '@/components/ui/navbar';
import { Input } from '@/components/ui/shadcn/input';
import { Label } from '@/components/ui/shadcn/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/shadcn/radio-group';
import { CardIcon, CardIconV2, CardIconV3 } from '@/icons';
import http from '@/app/api/axiosInstance';
import { getToken, getUser } from '@/lib/server/actions/cookies';
import StatusCard from '@/components/ui/card/StatusCard';
import { PaymentInfoCardTour } from '@/components/ui/card';
import { getTourReservationStatus } from '@/lib/server/actions/reservation';
import { notFound } from 'next/navigation';

async function ToursReserveConfirmPage({ params, searchParams }) {
  searchParams = await searchParams;
  const resCode = searchParams.res_code;
  const cookieUser = await getUser();
  const user = JSON.parse(cookieUser.value);
  const token = await getToken();
  // const { statRes, statErr } = await getTourReservationStatus(resCode, token);
  let statRes = [];
  let statErr = [];
  try {
    const response = await http({
      url: `/Tour/reservation-status/${resCode}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    if (response.data) {
      // return { statRes: response.data };
      statRes = response.data;
    }
  } catch (err) {
    console.log('Error fetching status :', err);
    // return { statErr: err };
    statErr = err;
  }
  console.log('statRes :', statRes);

  // if (statErr) notFound();
  return (
    <>
      <StatusCard
        type="tour"
        user={user}
        // initialTotalTime={
        //   statRes?.status === 'awaiting_host'
        //     ? statRes?.seconds_left_to_expire_confirm
        //     : statRes?.status === 'awaiting_payment'
        //       ? statRes?.seconds_left_to_expire_payment
        //       : statRes?.status === 'awaiting_installment_approval'
        //         ? statRes?.seconds_left_to_approval_expire
        //         : ''
        // }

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
      <PaymentInfoCardTour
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

export default ToursReserveConfirmPage;
