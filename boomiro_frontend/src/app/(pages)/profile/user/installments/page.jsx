import { ProfileUserInstallments } from '@/components/layout/profileUser';
import { getToken } from '@/lib/server/actions/cookies';
import { getUserInstallments } from '@/lib/server/actions/profile';
import http from '@/app/api/axiosInstance';

async function ProfileUserInstallmentsPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;

  let installments = {};
  let walletAmount = 0;

  const token = await getToken();

  if (!page && !activeTab) {
    const { installmentsRes, installmentsErr } = await getUserInstallments(
      token,
      1,
      1,
      1,
      10, // Per page all
      10, // Per page paid
      10,
    );
    if (installmentsRes) {
      installments = installmentsRes;
    } else if (installmentsErr) {
      console.log('Error Fetch User Installments: ', installmentsErr);
    }
  }

  // Get wallet amount
  try {
    const response = await http({
      url: '/passenger/wallet',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    walletAmount = response.data.wallet_amount || 0;
  } catch (err) {
    console.log(err);
    walletAmount = 0;
  }

  return <ProfileUserInstallments initialInstallments={installments} walletAmount={walletAmount} />;
}

export default ProfileUserInstallmentsPage;
