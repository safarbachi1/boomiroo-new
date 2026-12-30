'use client';

import React, { useState } from 'react';
import Icon from '@/components/ui/icon';
import { NotificationIcon, CheckIcon } from '@/icons';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/shadcn/dropdown-menu';
import { SpinLoading } from '@/components/ui/loading';
import { getMoreAlerts, markAlertAsRead, markAllAlertsAsRead } from '@/lib/server/actions/alerts';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';

function ProfileHostNotifications({ initialNotifications, initialUnreadNotificationsCount }) {
  const [readFilter, setReadFilter] = useState('all'); // 'all', 'read', 'unread'
  const [isMarkingAll, setIsMarkingAll] = useState(false);
  const [markingAlert, setMarkingAlert] = useState(null);
  const [notifications, setNotifications] = useState(initialNotifications?.alerts || []);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(
    initialUnreadNotificationsCount?.data?.count || 0,
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [pagination, setPagination] = useState(initialNotifications?.pagination || null);

  // فیلتر کردن اعلانات بر اساس وضعیت خوانده شدن
  const filteredNotifications =
    notifications?.filter(notification => {
      const readMatch =
        readFilter === 'all' ||
        (readFilter === 'read' && notification?.is_read) ||
        (readFilter === 'unread' && !notification?.is_read);

      return readMatch;
    }) || [];

  // تعریف دسته‌بندی اعلانات برای رنگ‌بندی
  const notificationCategories = {
    red: {
      categories: ['reservation_status', 'tour_status', 'payment_status'],
      title: 'رزرو، تور و پرداخت',
      color: 'bg-red-500',
    },
    blue: {
      categories: ['conversation_response', 'system_announcement'],
      title: 'گفتگو و سیستم',
      color: 'bg-blue-500',
    },
    yellow: {
      categories: ['accommodation_progress'],
      title: 'پیشرفت اقامتگاه',
      color: 'bg-yellow-500',
    },
    green: {
      categories: ['accommodation_approval'],
      title: 'تایید اقامتگاه',
      color: 'bg-green-500',
    },
  };

  const handleMarkAllAsRead = async () => {
    setIsMarkingAll(true);
    const token = await getToken();
    const { markAllAlertsAsReadRes, markAllAlertsAsReadErr } = await markAllAlertsAsRead(token);
    if (markAllAlertsAsReadRes) {
      setNotifications(
        prevNotifications =>
          prevNotifications?.map(notification => ({ ...notification, is_read: true })) || [],
      );
      setUnreadNotificationsCount(0);
      setIsMarkingAll(false);
    } else if (markAllAlertsAsReadErr) {
      console.log('Error marking all alerts as read :', markAllAlertsAsReadErr);
      setIsMarkingAll(false);
    }
  };

  const handleMarkAsRead = async alertId => {
    setMarkingAlert(alertId);
    const token = await getToken();
    const { markAlertAsReadRes, markAlertAsReadErr } = await markAlertAsRead(token, alertId);
    if (markAlertAsReadRes) {
      setNotifications(
        prevNotifications =>
          prevNotifications?.map(notification =>
            notification.id === alertId ? { ...notification, is_read: true } : notification,
          ) || [],
      );
      setUnreadNotificationsCount(prevCount => Math.max(0, prevCount - 1));
      setMarkingAlert(null);
    } else if (markAlertAsReadErr) {
      console.log('Error marking alert as read :', markAlertAsReadErr);
      setMarkingAlert(null);
    }
  };

  // توابع کمکی
  const getCategoryColor = category => {
    if (!category) return 'bg-gray-400';
    for (const [groupKey, groupData] of Object.entries(notificationCategories)) {
      if (groupData?.categories?.includes(category)) {
        return groupData?.color || 'bg-gray-400';
      }
    }
    return 'bg-gray-400';
  };

  const getCategoryName = category => {
    if (!category) return 'عمومی';
    const categoryNames = {
      reservation_status: 'وضعیت رزرو',
      conversation_response: 'پاسخ گفتگو',
      accommodation_progress: 'پیشرفت ثبت اقامتگاه',
      accommodation_approval: 'تایید/رد اقامتگاه',
      tour_status: 'وضعیت تور',
      payment_status: 'وضعیت پرداخت',
      system_announcement: 'اعلان سیستم',
    };
    return categoryNames?.[category] || 'عمومی';
  };

  const getTimeAgo = dateString => {
    if (!dateString) return 'نامشخص';
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffInMinutes = Math.floor((now - date) / (1000 * 60));

      if (diffInMinutes < 1) return 'همین الان';
      if (diffInMinutes < 60) return `${diffInMinutes} دقیقه پیش`;

      const diffInHours = Math.floor(diffInMinutes / 60);
      if (diffInHours < 24) return `${diffInHours} ساعت پیش`;

      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays} روز پیش`;
    } catch (error) {
      console.error('Error parsing date:', error);
      return 'نامشخص';
    }
  };

  const handleLoadMoreNotifications = async () => {
    if (!pagination?.has_more || isLoadingMore) return;

    setIsLoadingMore(true);
    const token = await getToken();
    const { getMoreAlertsRes, getMoreAlertsErr } = await getMoreAlerts(
      token,
      pagination.limit,
      pagination.next_offset,
      null, // category - we'll add this later if needed
      readFilter === 'all' ? null : readFilter === 'read' ? true : false, // is_read filter
    );

    if (getMoreAlertsRes) {
      const newAlerts = getMoreAlertsRes.alerts || getMoreAlertsRes.data?.alerts || [];
      const newPagination = getMoreAlertsRes.pagination || getMoreAlertsRes.data?.pagination;

      setNotifications(prevNotifications => [...prevNotifications, ...newAlerts]);
      setPagination(newPagination);
    } else if (getMoreAlertsErr) {
      toast.error('خطا در دریافت اعلانات بیشتر');
      console.log('Error loading more notifications :', getMoreAlertsErr);
    }

    setIsLoadingMore(false);
  };

  return (
    <DropdownMenu>
      {/* Single Responsive Trigger */}
      <DropdownMenuTrigger asChild>
        <div className="relative flex h-10 w-10 items-center justify-center rounded-full border border-gray-200 bg-white shadow-md transition-all duration-200 hover:shadow-lg lg:flex lg:h-[66px] lg:w-[66px] lg:cursor-pointer lg:rounded-[55px] lg:border-0 lg:p-[12px] lg:shadow-[0_4px_6px_0_rgba(0,0,0,0.02)] lg:hover:shadow-[0_4px_6px_0_rgba(0,0,0,0.05)]">
          <Icon name={NotificationIcon} className="icon-txt-900 bell-shake icon-20" />
          {unreadNotificationsCount > 0 && (
            <div className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 lg:-top-1 lg:-left-1">
              <span className="text-xs font-bold text-white">{unreadNotificationsCount}</span>
            </div>
          )}
        </div>
      </DropdownMenuTrigger>

      {/* Single Dropdown Content */}
      <DropdownMenuContent
        align="start"
        className="lg:align-start w-80 overflow-hidden rounded-2xl border-0 p-0 shadow-lg"
        sideOffset={8}
      >
        <div className="bg-white">
          <div className="border-b border-gray-100 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="text-xs text-gray-500">{unreadNotificationsCount} خوانده نشده</div>
              <h3 className="text-lg font-semibold text-gray-900">اعلان‌ها</h3>
            </div>

            {/* Read Filter Buttons - Only show if there are notifications */}
            {(notifications?.length || 0) > 0 && (
              <div className="mb-3 flex items-center gap-2">
                <span className="text-xs text-gray-500">فیلتر:</span>
                <div className="flex gap-1">
                  <button
                    onClick={() => setReadFilter('all')}
                    className={`rounded px-2 py-1 text-xs transition-colors ${
                      readFilter === 'all'
                        ? 'bg-brand-primary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    همه
                  </button>
                  <button
                    onClick={() => setReadFilter('unread')}
                    className={`rounded px-2 py-1 text-xs transition-colors ${
                      readFilter === 'unread'
                        ? 'bg-brand-primary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    خوانده نشده
                  </button>
                  <button
                    onClick={() => setReadFilter('read')}
                    className={`rounded px-2 py-1 text-xs transition-colors ${
                      readFilter === 'read'
                        ? 'bg-brand-primary text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    خوانده شده
                  </button>
                </div>
              </div>
            )}

            {/* Mark All as Read Button - Only show if there are notifications */}
            {(notifications?.length || 0) > 0 && (
              <div className="flex justify-end">
                <button
                  onClick={handleMarkAllAsRead}
                  disabled={isMarkingAll || unreadNotificationsCount === 0}
                  className={`rounded px-2 py-1 text-xs transition-colors ${
                    isMarkingAll || unreadNotificationsCount === 0
                      ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                      : 'bg-brand-primary hover:bg-brand-primary/90 text-white'
                  }`}
                  title="علامت‌گذاری همه به عنوان خوانده شده"
                >
                  {isMarkingAll ? (
                    <div className="flex items-center gap-1">
                      <SpinLoading className="!h-3 !w-3 border-2 border-white" />
                      <span>...</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-1">
                      <Icon name={CheckIcon} className="icon-white h-[20px] w-[20px]" />
                      <span>همه خوانده شدند</span>
                    </div>
                  )}
                </button>
              </div>
            )}
          </div>
          <div className="max-h-96 overflow-y-auto">
            {(filteredNotifications?.length || 0) > 0 ? (
              filteredNotifications?.map(notification => (
                <DropdownMenuItem
                  key={notification?.id}
                  className="cursor-pointer p-0 focus:bg-gray-50"
                >
                  <div
                    className={`w-full border-b border-gray-50 p-4 last:border-b-0 ${!notification?.is_read ? 'bg-blue-50/20' : ''}`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`mt-2 h-2 w-2 flex-shrink-0 rounded-full ${getCategoryColor(notification?.category)}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center justify-between">
                          <h4 className="flex items-center gap-2 text-sm font-medium text-gray-900">
                            {notification?.title || 'بدون عنوان'}
                          </h4>
                          <span className="text-xs whitespace-nowrap text-gray-400">
                            {getTimeAgo(notification?.created_at)}
                          </span>
                        </div>
                        <p className="mb-2 text-sm text-gray-600">
                          {notification?.message || 'بدون پیام'}
                        </p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-400">
                              {getCategoryName(notification?.category)}
                            </span>
                            {notification?.type && (
                              <span
                                className={`rounded px-1.5 py-0.5 text-xs font-medium ${
                                  notification.type === 'success'
                                    ? 'bg-green-100 text-green-700'
                                    : notification.type === 'warning'
                                      ? 'bg-yellow-100 text-yellow-700'
                                      : notification.type === 'error'
                                        ? 'bg-red-100 text-red-700'
                                        : 'bg-gray-100 text-gray-700'
                                }`}
                              >
                                {notification.type === 'success'
                                  ? 'موفق'
                                  : notification.type === 'warning'
                                    ? 'هشدار'
                                    : notification.type === 'error'
                                      ? 'خطا'
                                      : notification.type}
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            {notification?.alertable_type && (
                              <button className="text-xs font-medium text-blue-600 hover:text-blue-700">
                                مشاهده
                              </button>
                            )}
                            {!notification?.is_read && (
                              <button
                                onClick={e => {
                                  e.stopPropagation();
                                  handleMarkAsRead(notification?.id);
                                }}
                                disabled={markingAlert === notification?.id}
                                className={`rounded px-2 py-1 text-xs transition-colors ${
                                  markingAlert === notification?.id
                                    ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                                    : 'bg-brand-primary hover:bg-brand-primary/90 text-white'
                                }`}
                                title="علامت‌گذاری به عنوان خوانده شده"
                              >
                                {markingAlert === notification?.id ? (
                                  <SpinLoading className="!h-3 !w-3 border-2 border-gray-400" />
                                ) : (
                                  'خوانده شد'
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </DropdownMenuItem>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center p-8 text-center">
                <div className="mb-2 text-gray-400">
                  <Icon name={NotificationIcon} className="icon-32" />
                </div>
                <p className="text-sm text-gray-500">هیچ اعلانی وجود ندارد</p>
              </div>
            )}

            {/* Load More Button */}
            {pagination?.has_more && filteredNotifications.length > 0 && (
              <div className="border-t border-gray-100 p-4">
                <button
                  onClick={handleLoadMoreNotifications}
                  disabled={isLoadingMore}
                  className={`w-full rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                    isLoadingMore
                      ? 'cursor-not-allowed bg-gray-100 text-gray-400'
                      : 'bg-brand-primary hover:bg-brand-primary/90 text-white'
                  }`}
                >
                  {isLoadingMore ? (
                    <div className="flex items-center justify-center gap-2">
                      <SpinLoading className="!h-4 !w-4 border-2 border-gray-400" />
                      <span>در حال بارگذاری...</span>
                    </div>
                  ) : (
                    'مشاهده بیشتر'
                  )}
                </button>
              </div>
            )}
          </div>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ProfileHostNotifications;
