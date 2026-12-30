'use client';

import Icon from '@/components/ui/icon';
import { EditIcon, SwitchIcon } from '@/icons';
import Image from 'next/image';
import Link from 'next/link';
import ProfileUserAvatar from './ProfileUserAvatar';
import SidebarTabs from './SidebarTabs';
import { ProfileAccountActions, ProfileUserWalletPanel } from '.';
import { usePublicStore } from '@/app/store/publicStore';

function ProfileUserDashboard({ wallet_amount, tabs, setOpenSidebar }) {
  const userInfo = usePublicStore(state => state.userInfo);

  return (
    <div className="w-full md:sticky md:top-0">
      <div className="overflow-hidden rounded-[12px] pb-[8px] md:pb-0">
        {/* Texture and Avatar */}
        <div className="overflow-hidden rounded-[12px] border border-[#D3DBE0] bg-white shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)] md:rounded-none md:border-0 md:shadow-none">
          <div className="relative h-[80px]">
            {/* Edit Icon */}
            <Link
              href="/profile/user"
              className="bg-secondary-tint-100 absolute top-[18px] left-[14px] z-10 hidden h-9 w-10 cursor-pointer items-center justify-center rounded-[32px] transition-all duration-100 hover:scale-105 md:flex"
            >
              <Icon name={EditIcon} className="h-[18px] w-[18px]" sm />
            </Link>
            <Image
              src={'/assets/img/texture/profile-texture.jpeg'}
              fill
              className="object-cover"
              alt="profile-texture"
            />
            <div className="absolute top-[20px] w-full md:top-[37px]">
              <ProfileUserAvatar user={userInfo} />
            </div>
          </div>
          {/* Information */}
          <div className="flex flex-row items-center justify-between gap-3 px-[24px] pt-7 pb-4 md:flex-col md:px-[6px]">
            <p className="font-[600]">{userInfo?.full_name}</p>
            <p className="text-txt-400">{userInfo?.mobile}</p>
          </div>
        </div>
        <span className="bg-back-50 hidden h-1.5 w-full rounded-[12px] md:block"></span>
        {/* Wallet */}
        <ProfileUserWalletPanel wallet_amount={wallet_amount} setOpenSidebar={setOpenSidebar} />
        <span className="hidden h-1.5 w-full rounded-[12px] bg-[color:#EDF0F2] md:block"></span>
        {/* Tabs */}
        <SidebarTabs tabs={tabs} setOpenSidebar={setOpenSidebar} />
        <span className="block h-[1px] w-full bg-[#D3DBE0] md:h-[6px] md:rounded-[12px]"></span>
        {/* Actions */}
        <ProfileAccountActions userInfo={userInfo} />
        {/* Responsive panel switch button */}
        {userInfo?.type === 0 ? null : (
          <Link
            href="/profile/host"
            className="group bg-secondary-tint-200 text-error-500 mt-[16px] flex h-[43px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] shadow-[0_2px_0_0_var(--color-secondary-tint-400)] md:hidden"
          >
            <Icon
              name={SwitchIcon}
              className="icon-red h-5 w-5 transition-all duration-100 group-hover:scale-110"
            />
            سوئیچ به حساب میزبان
          </Link>
        )}
      </div>
    </div>
  );
}

export default ProfileUserDashboard;
