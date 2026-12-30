'use client';

import React from 'react';
import Icon from '@/components/ui/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';
import { ArrowDownIcon } from '@/icons';
import Image from 'next/image';
import { usePublicStore } from '@/app/store/publicStore';
import { RoleSwitcher } from '@/components/ui/switcher';
import { roles } from '@/components/ui/switcher/RoleSwitcher';

function ProfileHostUserDropdown({ user }) {
  // همیشه hook را فراخوانی می‌کنیم
  const storeActiveRole = usePublicStore(state => state.activeRole);

  // تعیین نقش بر اساس نوع کاربر
  const getUserRole = () => {
    if (user?.type === 1) return 'boombaan';
    if (user?.type === 2) return 'tourleader';
    return 'boombaan'; // default for type 3 or others
  };

  // بررسی اینکه آیا کاربر می‌تواند نقش را تغییر دهد
  const canSwitchRole = user?.type === 3;

  // تعیین نقش نهایی
  const activeRole = canSwitchRole ? storeActiveRole : getUserRole();

  const userDropdownContent = (
    <div className="flex-start h-[66px] w-[35%] rounded-[55px] bg-white p-[8px_17px] shadow-[0_4px_6px_0_rgba(0,0,0,0.02)] transition-all duration-200 hover:shadow-[0_4px_6px_0_rgba(0,0,0,0.05)] xl:w-[30%]">
      <div className="flex-center w-full gap-[5px]">
        <Avatar className="flex-center !h-[56px] !w-[56px]">
          <AvatarImage src={user?.avatar} />
          <AvatarFallback>
            <Image
              src={'/assets/img/avatar-default.png'}
              width={80}
              height={80}
              className="h-full w-full object-cover"
              alt="avatar"
            />
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-1 flex-col items-start">
          <p className="text-txt-900 text-[16px] font-medium">{user?.full_name}</p>
          <div className="flex items-center gap-1">
            <span className={`text-sm font-medium ${roles[activeRole]?.color}`}>
              {roles[activeRole]?.name}
            </span>
            <span className="text-txt-400 hidden text-xs xl:inline">
              ({roles[activeRole]?.description})
            </span>
          </div>
        </div>
        {canSwitchRole && (
          <Icon
            name={ArrowDownIcon}
            className="icon-txt-500 icon-16 transition-transform duration-200"
          />
        )}
      </div>
    </div>
  );

  return canSwitchRole ? (
    <RoleSwitcher align="start">
      <div className="cursor-pointer">
        {userDropdownContent}
      </div>
    </RoleSwitcher>
  ) : (
    userDropdownContent
  );
}

export default ProfileHostUserDropdown;
