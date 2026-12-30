'use client';

import { usePathname, useRouter } from 'next/navigation';
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '../shadcn/sheet';
import Icon from '../icon';
import {
  ArrowLeftIcon,
  ProfileIcon,
  ThreeLines,
  BuildingIcon,
  CommentsIconV2,
  HomeDottedIcon,
  HomeOneIcon,
  HomeThreeIcon,
  HomeTwoIcon,
  LikeIcon,
  LocationFrameIcon,
  MessagesIcon,
  PeopleIcon,
  PhoneIcon,
  PlusIcon,
  ReservationIcon,
  StatsIcon,
  UserWithHome,
  WalletIcon,
  WalletIconV2,
  QuestionMessageIcon,
  InfoCircleIcon,
  LogoutIcon,
  UserIconV2,
} from '@/icons';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { ProfileUserDashboard } from '@/components/layout/profileUser';
import { UserAvatar } from '../avatar';
import Image from 'next/image';
import { usePublicStore } from '@/app/store/publicStore';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Button } from '../button';
import { SpinLoading } from '../loading';
import { CustomDialog } from '../dialog';
import { DeleteTokenUserCookie, getToken } from '@/lib/server/actions/cookies';
import { getLastReservedData } from '@/lib/server/actions/accommodations';
import { getUserProfile } from '@/lib/server/actions/profile';

function MainSidebar({
  setOpen,
  open,
  profileUserInfo,
  profileWalletAmount,
  profileTabs,
  isInUserProfile,
}) {
  const [lastVisited, setLastVisited] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [addAccomLoading, setAddAccomLoading] = useState(false);
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const pathname = usePathname();
  const router = useRouter();
  const userInfo = usePublicStore(state => state.userInfo);
  const accessToken = usePublicStore(state => state.accessToken);
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');
  const isHome = pathname === '/';

  useEffect(() => {
    const cookieString = document.cookie;
    const match = cookieString.match(/(?:^|;\s*)lastVisited=([^;]*)/);
    const encoded = match?.[1];
    const decoded = encoded ? decodeURIComponent(encoded) : '';
    setLastVisited(decoded);
  }, []);

  // Helper function to check if route requires authentication
  const requiresAuth = href => {
    const authRoutes = [
      '/profile/user/wallet',
      '/profile/user/manage_reservation',
      '/profile/user/favorites',
      '/profile/user/comments',
      '/profile/host/stats',
      '/profile/user/chats',
      '/accommodations/add',
    ];
    return authRoutes.includes(href);
  };

  // Helper function to handle route navigation
  const handleRouteClick = (href, e) => {
    if (requiresAuth(href) && (!accessToken || !userInfo)) {
      e.preventDefault();
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
      setOpen(false);
      setShowLogin(true);
      return false;
    }

    // Special handling for accommodation add route
    if (href === '/accommodations/add') {
      e.preventDefault();
      handleNavigateToCreateAccommodation();
      return false;
    }

    setOpen(false);
    return true;
  };

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await DeleteTokenUserCookie();
    } catch (err) {
      console.log(err);
      toast.error('مشکلی در خروج از حساب پیش آمده');
    } finally {
      setIsLoggingOut(false);
      window.location.href = '/';
    }
  };

  const handleNavigateToCreateAccommodation = async () => {
    setAddAccomLoading(true);
    try {
      const token = await getToken();
      if (!token) {
        router.push('/');
        return;
      }

      const { getRes, getErr } = await getUserProfile(token);
      if (getRes) {
        if (getRes.user?.address && getRes.user?.national_code && getRes.user?.education_id) {
          const { lastRes, lastErr } = await getLastReservedData(token);
          if (lastRes) {
            router.push(`/accommodations/add/${lastRes?.data?.id}`);
          } else if (lastErr) {
            toast.error(
              typeof lastErr.message === 'string'
                ? lastErr.message
                : JSON.stringify(lastErr.message),
            );
          }
        } else {
          toast.error('ابتدا پروفایل کاربری خود را تکمیل کنید');
          router.push('/profile/user');
        }
      } else if (getErr) {
        toast.error(
          typeof getErr.message === 'string' ? getErr.message : JSON.stringify(getErr.message),
        );
        router.push('/');
      }
    } catch (error) {
      console.error('Error navigating to create accommodation:', error);
      toast.error('مشکلی در بارگذاری صفحه پیش آمده. لطفا دوباره امتحان کنید.');
    } finally {
      setAddAccomLoading(false);
    }
  };

  // SIDEBAR ROUTES
  const sidebarRoutes = [
    {
      title: 'صفحه اصلی',
      href: '/',
      icon: HomeThreeIcon,
      active: pathname === '/',
    },
    {
      title: 'کیف پول',
      href: '/profile/user/wallet',
      icon: WalletIconV2,
      active: pathname === '/profile/user/wallet',
      requiresAuth: true,
    },
    {
      title: 'مدیریت رزرو ها',
      href: '/profile/user/manage_reservation',
      icon: ReservationIcon,
      active: pathname === '/profile/user/manage_reservation',
      requiresAuth: true,
    },
    {
      title: 'بومبان شو',
      href: '/host',
      icon: UserWithHome,
      active: pathname === '/host',
    },
    {
      title: 'علاقه مندی ها',
      href: '/profile/user/favorites',
      icon: LikeIcon,
      active: pathname === '/profile/user/favorites',
      requiresAuth: true,
    },
    {
      title: 'نظرات',
      href: '/profile/user/comments',
      icon: CommentsIconV2,
      active: pathname === '/profile/user/comments',
      requiresAuth: true,
    },
    {
      title: 'بومیگرام',
      href: '/boomigram',
      icon: LocationFrameIcon,
      active: pathname === '/boomigram',
    },
    {
      title: 'اقامتگاه ها ',
      href: '/accommodations',
      icon: BuildingIcon,
      active: pathname === '/accommodations',
    },
    {
      title: 'تور ها',
      href: '/tours',
      icon: PeopleIcon,
      active: pathname === '/tours',
    },
    {
      title: 'آمارها',
      href: '/profile/host/stats',
      icon: StatsIcon,
      active: pathname === '/profile/host/stats',
      requiresAuth: true,
    },
    {
      title: 'گفتگوهای من',
      href: '/profile/user/chats',
      icon: MessagesIcon,
      active: pathname === '/profile/user/chats',
      requiresAuth: true,
    },
    {
      title: 'درباره ما',
      href: '/about_us',
      icon: InfoCircleIcon,
      active: pathname === '/about_us',
    },
    {
      title: 'تماس با ما',
      href: '/contact_us',
      icon: PhoneIcon,
      active: pathname === '/contact_us',
    },
    {
      title: 'سوالات متداول',
      href: '/faq',
      icon: QuestionMessageIcon,
      active: pathname === '/faq',
    },
    {
      title: 'ثبت اقامتگاه',
      href: '/accommodations/add',
      icon: PlusIcon,
      active: pathname === '/accommodations/add',
      requiresAuth: true,
    },
  ];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger onClick={() => setOpen(true)} className="cursor-pointer">
        <li
          className={`${
            isHome ? 'bg-gradient-primary' : 'bg-brand-primary'
          } p-[6px 9px] flex-center h-[48px] w-[61px] gap-[4px] rounded-[8px] text-white lg:w-[74px]`}
        >
          <div className="flex-center">
            <Icon name={ThreeLines} className="icon-24" />
            <Icon name={ProfileIcon} className="icon-24" />
          </div>
        </li>
      </SheetTrigger>
      <SheetContent
        closeButtonClassName="hidden md:block"
        side="right"
        className={
          !isLargeScreen && isInUserProfile
            ? 'home-texture w-full overflow-x-hidden overflow-y-auto rounded-none p-[16px] sm:p-[16px_24px]'
            : 'scrollbar-hide overflow-x-hidden overflow-y-auto rounded-l-[32px]'
        }
      >
        {!isLargeScreen && isInUserProfile ? (
          <>
            <SheetClose className="flex-center absolute top-[24px] left-[32px] z-10 gap-[8px] rounded-[12px] bg-white p-[8px_12px]">
              بازگشت
              <Icon name={ArrowLeftIcon} className="h-[16px] w-[16px]" />
            </SheetClose>
            <ProfileUserDashboard
              userInfo={profileUserInfo}
              wallet_amount={profileWalletAmount}
              tabs={profileTabs}
              setOpenSidebar={setOpen}
            />
          </>
        ) : (
          <SheetHeader>
            <SheetTitle>
              <div className="flex-start border-b-input w-full gap-[10px] border-b border-dashed pb-[10px]">
                <UserAvatar
                  className="!h-[60px] !w-[60px] md:!h-[80px] md:!w-[80px]"
                  avatar={userInfo?.avatar_url}
                  fallback={
                    <Image
                      src={'/assets/img/avatar-default.png'}
                      width={80}
                      height={80}
                      className="h-full w-full object-cover"
                      alt="avatar"
                    />
                  }
                />

                {accessToken && userInfo ? (
                  <div className="flex flex-col items-start justify-start gap-[5px]">
                    <h2 className="text-txt-900 text-center text-[16px]">{userInfo?.full_name}</h2>
                    <Link href={lastVisited ? `/profile/${lastVisited}` : '/profile/user'} prefetch>
                      <button className="bg-secondary-tint-100 flex-center text-secondary-shade-950 border-secondary-shade-950 w-auto cursor-pointer rounded-[32px] border p-[5px] px-[10px] text-center text-[12px] font-[700]">
                        ویرایش حساب کاربری
                      </button>
                    </Link>
                  </div>
                ) : (
                  <button
                    className="bg-secondary-tint-100 flex-center text-secondary-shade-950 border-secondary-shade-950 w-[90px] cursor-pointer rounded-[32px] border p-[5px] px-[10px] text-center text-[12px] font-[700]"
                    onClick={() => {
                      setOpen(false);
                      setShowLogin(true);
                    }}
                  >
                    ورود / ثبت نام
                  </button>
                )}
              </div>
            </SheetTitle>
            <SheetDescription className="scrollbar-hide h-full w-full overflow-x-hidden overflow-y-auto">
              <div className="flex w-full flex-col items-start justify-start">
                {sidebarRoutes.map((item, index) => {
                  const isAccommodationAdd = item.href === '/accommodations/add';
                  const isLoading = isAccommodationAdd && addAccomLoading;

                  return (
                    <Link
                      prefetch
                      key={index}
                      href={item.href}
                      onClick={e => handleRouteClick(item.href, e)}
                      className={`flex-center w-full ${item.active ? 'bg-[rgb(245,245,245)]' : ''} !rounded-[0px_32px_32px_0px] px-[10px] ${isLoading ? 'cursor-not-allowed opacity-50' : ''}`}
                    >
                      <div className={`flex-start h-[40px] w-full gap-[5px]`}>
                        {isLoading ? (
                          <div className="h-6 w-6 animate-spin rounded-full border-2 border-gray-300 border-t-gray-600"></div>
                        ) : (
                          <Icon
                            name={item.icon}
                            className={`${item.active ? 'icon-txt-900' : 'icon-txt-500'} icon-24`}
                            sm
                          />
                        )}
                        <p
                          className={`${item.active ? 'text-txt-900' : 'text-txt-500'} text-[14px] font-[500]`}
                        >
                          {item.title}
                        </p>
                      </div>
                    </Link>
                  );
                })}
                <div className="flex-center w-full px-[24px] pb-[10px]">
                  {accessToken && userInfo && (
                    <div className="flex-center w-full">
                      <CustomDialog
                        open={openDialog}
                        setOpen={setOpenDialog}
                        headerIcon={UserIconV2}
                        hasCloseIcon={false}
                        dialogClassName="lg:!min-w-[680px] !px-4"
                        dialogTrigger={
                          <button className="group text-error-500 md:bg-error-100 flex h-[43px] w-full cursor-pointer items-center justify-start gap-2 rounded-[12px] md:justify-center md:shadow-[0_2px_0_0_var(--error-color-200)]">
                            <Icon
                              name={LogoutIcon}
                              className="h-5 w-5 transition-all duration-100 group-hover:scale-110"
                            />
                            خروج از حساب کاربری
                          </button>
                        }
                      >
                        <div className="flex-center my-4 flex-col gap-4 sm:my-6 sm:gap-6">
                          <p className="text-sm font-[600] sm:text-base">
                            آیا برای خروج از حساب خود مطمئن هستید؟
                          </p>
                          <div className="flex-center gap-1 sm:gap-4">
                            <Button
                              variant="outlined"
                              className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                              onClick={() => setOpen(false)}
                            >
                              انصراف
                            </Button>
                            <Button
                              className="bg-error-500 hover:bg-error-400 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
                              onClick={handleLogout}
                            >
                              {!isLoggingOut ? (
                                'خروج'
                              ) : (
                                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                              )}
                            </Button>
                          </div>
                        </div>
                      </CustomDialog>
                    </div>
                  )}
                </div>
              </div>
            </SheetDescription>
          </SheetHeader>
        )}
      </SheetContent>
    </Sheet>
  );
}

export default MainSidebar;
