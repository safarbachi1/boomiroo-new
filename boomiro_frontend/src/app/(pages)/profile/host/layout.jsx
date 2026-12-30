import { getActiveRole, getToken, getUser } from '@/lib/server/actions/cookies';
import {
  ProfileHostInformations,
  ProfileHostLastReservationsMobile,
  ProfileHostLastReservesPanel,
  ProfileHostSidebar,
  ProfileHostTopbar,
  ProfileHostWalletPanelSidebar,
} from '@/components/layout/profileHost';
import { SectionButtons } from '@/components/ui/box';
import Navbar from '@/components/ui/navbar';
import http from '@/app/api/axiosInstance';
import { getUserProfile } from '@/lib/server/actions/profile';
import { getAllAlerts, getUnreadAlertsCount } from '@/lib/server/actions/alerts';

export async function generateMetadata() {
  const activeRole = await getActiveRole();

  return {
    title: activeRole === 'tourleader' ? 'پروفایل تورلیدر' : 'پروفایل بومبان',
    description:
      activeRole === 'tourleader'
        ? 'پنل مدیریت تورها و رزروها برای تورلیدر'
        : 'پنل مدیریت اقامتگاه‌ها و رزروها برای میزبان',
    icons: {
      icon: '/logo2.png',
    },
  };
}

async function HostProfileLayout({ children }) {
  const activeRole = await getActiveRole();
  const baseRoutes = [
    {
      title: 'مدیریت مالی',
      href: '/profile/host/financial_management',
    },
    {
      title: 'گفتگوها',
      href: '/profile/host/conversations',
    },
    {
      title: 'نظرات',
      href: '/profile/host/comments',
    },
    {
      title: 'آمارها',
      href: '/profile/host/stats',
    },
    {
      title: 'رزرو ها',
      href: '/profile/host',
      value: 10,
    },
  ];

  // Create routes based on active role
  const routes =
    activeRole === 'tourleader'
      ? [
          {
            title: 'تورها',
            href: '/profile/host/tours',
          },
          ...baseRoutes,
        ]
      : [
          {
            title: 'اقامتگاه',
            href: '/profile/host/accommodations',
          },
          ...baseRoutes,
          {
            title: 'حساب کاربری',
            href: '/profile/host/account',
          },
        ];

  // Get wallet amount
  let wallet_amount = 0; // Default to 0
  let recents = [];

  // Notifications
  let notifications = [];
  let unreadNotificationsCount = 0;

  const token = await getToken();

  // Get user profile
  const { getRes, getErr } = await getUserProfile(token);
  if (getErr) {
    console.log('Error fetching user :', getErr);
  }

  // Get user notifications
  const { getAllAlertsRes, getAllAlertsErr } = await getAllAlerts(token);
  if (getAllAlertsRes) {
    notifications = getAllAlertsRes.data;
  } else if (getAllAlertsErr) {
    console.log('Error fetching notifications :', getAllAlertsErr);
  }

  // Get unread notifications count
  const { getUnreadAlertsCountRes, getUnreadAlertsCountErr } = await getUnreadAlertsCount(token);
  if (getUnreadAlertsCountRes) {
    unreadNotificationsCount = getUnreadAlertsCountRes;
  } else if (getUnreadAlertsCountErr) {
    console.log('Error fetching unread notifications count :', getUnreadAlertsCountErr);
    unreadNotificationsCount = 0;
  }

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

  try {
    const response = await http({
      url: `/${activeRole}/reservations/recent`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      recents = response.data;
    }
  } catch (err) {
    console.log('Error fetching details :', err);
  }

  return (
    <>
      <Navbar />
      <div className="py-0 lg:py-4">
        <div className="mx-auto flex h-screen max-w-[1600px] flex-col gap-[40px] lg:w-[90%] lg:px-[10px]">
          {/* Desktop: Topbar first */}
          <div className="hidden lg:block">
            <ProfileHostTopbar
              user={getRes?.user}
              notifications={notifications}
              unreadNotificationsCount={unreadNotificationsCount}
            />
          </div>
          <section className="flex w-full items-start justify-between gap-[15px] pb-[20px]">
            <section className="flex w-full flex-col items-center justify-start gap-[17px] lg:w-[65%] lg:items-start">
              <ProfileHostInformations user={getRes?.user} />
              {/* Mobile: Topbar after ProfileHostInformations */}
              <div className="w-full lg:hidden">
                <ProfileHostTopbar
                  user={getRes?.user}
                  notifications={notifications}
                  unreadNotificationsCount={unreadNotificationsCount}
                />
              </div>
              <div className="w-[90%] lg:hidden">
                <ProfileHostWalletPanelSidebar walletAmount={wallet_amount} />
              </div>
              <SectionButtons variant="profile.host" buttons={routes} />
              <div className="w-[90%] md:w-full">{children}</div>
              <ProfileHostLastReservationsMobile
                lastReservations={recents}
                activeRole={activeRole}
              />
            </section>
            <ProfileHostSidebar
              lastReservations={recents}
              walletAmount={wallet_amount}
              activeRole={activeRole}
            />
          </section>
        </div>
      </div>
    </>
  );
}

export default HostProfileLayout;
