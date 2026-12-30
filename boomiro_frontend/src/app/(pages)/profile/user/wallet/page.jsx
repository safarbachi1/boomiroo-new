import { getToken } from '@/lib/server/actions/cookies';
import http from '@/app/api/axiosInstance';
import { ProfileWallet } from '@/components/layout/profileUser';

async function ProfileWalletPage() {
  let walletAmount = 0; // Default to 0
  const token = await getToken();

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
    walletAmount = 0; // Ensure it's 0 on error
  }

  return <ProfileWallet walletAmount={walletAmount} />;
}

export default ProfileWalletPage;
