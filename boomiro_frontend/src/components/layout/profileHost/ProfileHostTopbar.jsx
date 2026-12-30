'use client';

import React from 'react';
import Icon from '@/components/ui/icon';
import { CalendarIcon, ToomanIcon, ArrowDownIcon, BuildingIcon, PeopleIcon } from '@/icons';
import moment from 'jalali-moment';
import ProfileHostNotifications from './ProfileHostNotifications';
import ProfileHostUserDropdown from './ProfileHostUserDropdown';
import { RoleSwitcher } from '@/components/ui/switcher';
import { usePublicStore } from '@/app/store/publicStore';

function ProfileHostTopbar({ user, notifications, unreadNotificationsCount }) {
  // همیشه hook ها را فراخوانی می‌کنیم
  const storeActiveRole = usePublicStore(state => state.activeRole);
  const setCurrentRole = usePublicStore(state => state.setActiveRole);

  // تعیین نقش بر اساس نوع کاربر
  const getUserRole = () => {
    if (user?.type === 1) return 'boombaan';
    if (user?.type === 2) return 'tourleader';
    return 'boombaan'; // default for type 3 or others
  };

  // بررسی اینکه آیا کاربر می‌تواند نقش را تغییر دهد
  const canSwitchRole = user?.type === 3;

  // تعیین نقش نهایی
  const currentRole = canSwitchRole ? storeActiveRole : getUserRole();

  // تعریف نقش‌های کاربری
  const roles = {
    boomban: {
      id: 'boomban',
      name: 'بومبان',
      description: 'میزبان اقامتگاه',
      color: 'text-brand-primary',
    },
    tourleader: {
      id: 'tourleader',
      name: 'تورلیدر',
      description: 'راهنمای تور',
      color: 'text-green-600',
    },
  };

  // تعریف آمار داشبورد
  const dashboardStats =
    currentRole === 'tourleader'
      ? [
          {
            key: 'activeTours',
            value: user?.tour_leader_stats?.active_tours_count || 0,
            label: 'تور فعال',
            color: 'text-brand-primary',
          },
          {
            key: 'todayReservations',
            value: user?.tour_leader_stats?.today_reservations_count || 0,
            label: 'رزرو امروز',
            color: 'text-brand-primary',
          },
          {
            key: 'availableIncome',
            value: Number(user?.tour_leader_stats?.available_income || 0).toLocaleString('fa-IR'),
            label: 'درآمد قابل برداشت',
            color: 'text-brand-primary',
            hasIcon: true,
          },
          {
            key: 'blockedIncome',
            value: Number(user?.tour_leader_stats?.blocked_income || 0).toLocaleString('fa-IR'),
            label: 'درآمد بلوک شده',
            color: 'text-orange-500',
            hoverColor: 'group-hover:text-orange-600',
            hasIcon: true,
          },
          {
            key: 'totalEarnedIncome',
            value: Number(user?.tour_leader_stats?.total_earned_income || 0).toLocaleString(
              'fa-IR',
            ),
            label: 'کل درآمد کسب شده',
            color: 'text-green-600',
            hoverColor: 'group-hover:text-green-700',
            hasIcon: true,
          },
        ]
      : [
          {
            key: 'activeAccommodations',
            value: user?.boombaan_stats?.active_accommodations_count || 0,
            label: 'اقامتگاه فعال',
            color: 'text-brand-primary',
          },
          {
            key: 'todayReservations',
            value: user?.boombaan_stats?.today_reservations_count || 0,
            label: 'رزرو امروز',
            color: 'text-brand-primary',
          },
          {
            key: 'availableIncome',
            value: Number(user?.boombaan_stats?.available_income || 0).toLocaleString('fa-IR'),
            label: 'درآمد قابل برداشت',
            color: 'text-brand-primary',
            hasIcon: true,
          },
          {
            key: 'blockedIncome',
            value: Number(user?.boombaan_stats?.blocked_income || 0).toLocaleString('fa-IR'),
            label: 'درآمد بلوک شده',
            color: 'text-orange-500',
            hoverColor: 'group-hover:text-orange-600',
            hasIcon: true,
          },
          {
            key: 'totalEarnedIncome',
            value: Number(user?.boombaan_stats?.total_earned_income || 0).toLocaleString('fa-IR'),
            label: 'کل درآمد کسب شده',
            color: 'text-green-600',
            hoverColor: 'group-hover:text-green-700',
            hasIcon: true,
          },
        ];

  return (
    <>
      {/* Mobile Layout */}
      <section className="flex flex-col gap-4 p-4 lg:hidden">
        {/* User Profile & Role Switcher - Mobile */}
        <div className="flex items-center justify-between gap-3">
          {/* Role Display - Icon & Text */}
          <div className="flex flex-1 items-center gap-3">
            <div
              className={`flex-center h-12 w-12 rounded-full ${currentRole === 'boomban' ? 'bg-brand-primary/10' : 'bg-green-100'}`}
            >
              <Icon
                name={currentRole === 'boomban' ? BuildingIcon : PeopleIcon}
                className={`icon-24 icon-txt-500`}
              />
            </div>
            <div className="flex flex-1 flex-col items-start">
              <span className={`text-base font-semibold ${roles[currentRole]?.color}`}>
                {roles[currentRole]?.name}
              </span>
              <span className="text-txt-500 text-sm">{roles[currentRole]?.description}</span>
            </div>
          </div>

          {/* Role Switcher Button - Only show if user can switch roles */}
          {canSwitchRole && (
            <RoleSwitcher align="end" currentRole={currentRole}>
              <button className="flex-center h-10 w-10 rounded-full border border-gray-200 bg-white shadow-md transition-all duration-200 hover:shadow-lg">
                <Icon
                  name={ArrowDownIcon}
                  className="icon-txt-500 icon-16 transition-transform duration-200"
                />
              </button>
            </RoleSwitcher>
          )}

          {/* Notifications Button */}
          <ProfileHostNotifications
            initialNotifications={notifications}
            initialUnreadNotificationsCount={unreadNotificationsCount}
          />
        </div>

        {/* Stats Grid - Mobile - Flat & Minimal Design */}
        <div className="space-y-2">
          {/* First Row - 2 Stats */}
          <div className="grid grid-cols-2 gap-2">
            {dashboardStats.slice(0, 2).map(stat => (
              <div
                key={stat.key}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-2.5"
              >
                <div className="flex flex-col">
                  <p className={`${stat.color} text-sm leading-tight font-bold`}>{stat.value}</p>
                  <p className="text-txt-500 mt-0.5 text-xs leading-tight font-medium">
                    {stat.label}
                  </p>
                </div>
                {stat.hasIcon && <Icon name={ToomanIcon} className="icon-16 text-txt-400" />}
              </div>
            ))}
          </div>

          {/* Second Row - 2 Stats */}
          <div className="grid grid-cols-2 gap-2">
            {dashboardStats.slice(2, 4).map(stat => (
              <div
                key={stat.key}
                className="flex items-center justify-between rounded-lg border border-gray-200 bg-gray-50 p-2.5"
              >
                <div className="flex flex-col">
                  <p className={`${stat.color} text-sm leading-tight font-bold`}>{stat.value}</p>
                  <p className="text-txt-500 mt-0.5 text-xs leading-tight font-medium">
                    {stat.label}
                  </p>
                </div>
                {stat.hasIcon && <Icon name={ToomanIcon} className="icon-16 text-txt-400" />}
              </div>
            ))}
          </div>

          {/* Total Earned Income - Compact Design */}
          <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-2.5">
            <div className="flex flex-col">
              <p className="text-sm leading-tight font-bold text-green-600">
                {Number(user?.boombaan_stats?.total_earned_income || 0).toLocaleString('fa-IR')}
              </p>
              <p className="text-txt-500 mt-0.5 text-xs leading-tight font-medium">
                کل درآمد کسب شده
              </p>
            </div>
            <Icon name={ToomanIcon} className="icon-16 text-green-500" />
          </div>
        </div>
      </section>

      {/* Desktop Layout */}
      <section className="hidden items-center justify-center gap-[22px] lg:flex">
        <div className="flex-between border-input h-[66px] w-[60%] rounded-xl border bg-gradient-to-r from-white to-gray-50 p-[12px_22px] transition-all duration-300 hover:from-gray-50 hover:to-white xl:w-[65%]">
          <div className="flex-center gap-3 xl:gap-4">
            {dashboardStats.map((stat, index) => (
              <React.Fragment key={stat.key}>
                <div className="group text-center">
                  <p
                    className={`${stat.color} ${stat.hoverColor || 'group-hover:text-brand-600'} text-lg font-bold transition-colors duration-200`}
                  >
                    {stat.value}
                  </p>
                  {stat.hasIcon ? (
                    <div className="flex-center gap-[5px]">
                      <p className="text-txt-500 text-xs font-medium">{stat.label}</p>
                      <div className="text-txt-500 flex-center gap-[2px] text-[12px]">
                        (<Icon name={ToomanIcon} className="icon-20" />)
                      </div>
                    </div>
                  ) : (
                    <p className="text-txt-500 text-xs font-medium">{stat.label}</p>
                  )}
                </div>
                {index < dashboardStats.length - 1 && (
                  <div className="h-8 w-px bg-gradient-to-b from-transparent via-gray-300 to-transparent"></div>
                )}
              </React.Fragment>
            ))}
          </div>
          <div className="flex-center bg-brand-primary/10 border-input gap-[8px] rounded-lg border px-3 py-2">
            <Icon name={CalendarIcon} className="icon-txt-500 icon-24" />
            <div className="flex flex-col items-center">
              <p className="text-brand-primary text-lg leading-none font-bold">
                {moment().locale('fa').format('jDD')}
              </p>
              <p className="text-brand-primary/70 text-xs leading-none font-medium">
                {moment().locale('fa').format('jMMMM')}
              </p>
            </div>
          </div>
        </div>
        <ProfileHostNotifications
          initialNotifications={notifications}
          initialUnreadNotificationsCount={unreadNotificationsCount}
        />

        <ProfileHostUserDropdown user={user} />
      </section>
    </>
  );
}

export default ProfileHostTopbar;
