'use server';

import http from '@/app/api/axiosInstance';

export const getAllAlerts = async (token, limit, offset, category, is_read) => {
  try {
    const response = await http({
      url: `/alerts${limit ? `?limit=${limit}` : ''}${offset ? `&offset=${offset}` : ''}${category ? `&category=${category}` : ''}${is_read ? `&is_read=${is_read}` : ''}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { getAllAlertsRes: response.data };
  } catch (err) {
    console.log('Error fetching all alerts :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اعلانات',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getAllAlertsErr: errObj };
  }
};

export const getMoreAlerts = async (token, limit, offset, category, is_read) => {
  try {
    const response = await http({
      url: `/alerts/load-more${limit ? `?limit=${limit}` : ''}${offset ? `&offset=${offset}` : ''}${category ? `&category=${category}` : ''}${is_read ? `&is_read=${is_read}` : ''}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { getMoreAlertsRes: response.data };
  } catch (err) {
    console.log('Error fetching more alerts :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اعلانات بیشتر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getMoreAlertsErr: errObj };
  }
};

export const getAlertsByCategory = async (token, category, limit, offset) => {
  try {
    const response = await http({
      url: `/alerts${category ? `?category=${category}` : ''}${limit ? `&limit=${limit}` : ''}${offset ? `&offset=${offset}` : ''}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { getAlertsByCategoryRes: response.data };
  } catch (err) {
    console.log('Error fetching alerts by category :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اعلانات بر اساس دسته',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getAlertsByCategoryErr: errObj };
  }
};

export const getUnreadAlertsCount = async token => {
  try {
    const response = await http({
      url: '/alerts/unread-count',
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { getUnreadAlertsCountRes: response.data };
  } catch (err) {
    console.log('Error fetching unread alerts count :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت تعداد اعلانات خوانده نشده',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getUnreadAlertsCountErr: errObj };
  }
};

export const markAllAlertsAsRead = async token => {
  try {
    const response = await http({
      url: '/alerts/mark-all-as-read',
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { markAllAlertsAsReadRes: response.data };
  } catch (err) {
    console.log('Error marking all alerts as read :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در برچسب کردن همه اعلانات به عنوان خوانده شده',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { markAllAlertsAsReadErr: errObj };
  }
};

export const markAlertAsRead = async (token, alert_id) => {
  try {
    const response = await http({
      url: `/alerts/${alert_id}/mark-as-read`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { markAlertAsReadRes: response.data };
  } catch (err) {
    console.log('Error marking alert as read :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در برچسب کردن اعلان به عنوان خوانده شده',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { markAlertAsReadErr: errObj };
  }
};
