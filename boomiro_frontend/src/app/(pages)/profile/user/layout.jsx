import {
  CardIconV2,
  CommentsIconV2,
  LikeIcon,
  MessagesIcon,
  ReceiptIcon,
  ReservationIcon,
  UserIconV2,
  WalletIconV2,
} from '@/icons';

import { getToken, getUser } from '@/lib/server/actions/cookies';
import { redirect } from 'next/navigation';
import http from '@/app/api/axiosInstance';
import Navbar from '@/components/ui/navbar';
import { ProfileUserDashboard } from '@/components/layout/profileUser';
import { CustomBreadcrumb } from '@/components/ui/breadcrumb';

const metadata = {};

const tabs = [
  {
    name: 'حساب کاربری',
    icon: UserIconV2,
    link: '/profile/user',
  },
  {
    name: 'مدیریت رزروها',
    icon: ReservationIcon,
    link: '/profile/user/manage_reservation',
  },
  {
    name: 'تراکنش ها',
    icon: CardIconV2,
    link: '/profile/user/transactions',
  },
  {
    name: 'اقساط',
    icon: ReceiptIcon,
    link: '/profile/user/installments',
  },
  {
    name: 'علاقه مندی ها',
    icon: LikeIcon,
    link: '/profile/user/favorites',
  },
  {
    name: 'کیف پول',
    icon: WalletIconV2,
    link: '/profile/user/wallet',
  },
  {
    name: 'نظرات',
    icon: CommentsIconV2,
    link: '/profile/user/comments',
  },
  {
    name: 'گفتگوهای من',
    icon: MessagesIcon,
    link: '/profile/user/chats',
  },
];

export default async function profileLayout({ children }) {
  const cookieUser = await getUser();

  if (!cookieUser || !cookieUser.value) {
    redirect('/');
  }

  // Get user info
  const userInfo = JSON.parse(cookieUser.value);

  // Get wallet amount
  let wallet_amount = 0; // Default to 0

  const token = await getToken();
  try {
    const response = await http({
      url: '/passenger/wallet',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    wallet_amount = response.data.wallet_amount || 0;
  } catch (err) {
    console.log(err);
    wallet_amount = 0; // Ensure it's 0 on error
  }

  return (
    <>
      <Navbar profileWalletAmount={wallet_amount} profileTabs={tabs} isInUserProfile={true} />
      <div className="home-texture md:overflow-hidden md:pb-[64px]">
        <div className="mx-auto mt-[24px] flex h-screen w-[90%] max-w-[1600px] md:mb-[64px]">
          {/* User Panel */}
          <div className="hidden md:block md:w-[40%] md:pl-2 lg:w-[30%] xl:w-[21%]">
            <ProfileUserDashboard wallet_amount={wallet_amount} tabs={tabs} />
          </div>
          {/* Profile Sections */}
          <div className="scrollbar-hide mb-[30px] h-full w-full pb-6 md:w-[60%] md:overflow-y-scroll lg:w-[70%] lg:pr-2 xl:w-[79%]">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
