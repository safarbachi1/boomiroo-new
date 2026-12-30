'use server';

import http from '@/app/api/axiosInstance';

export const getHostAccommodations = async (token, page) => {
  try {
    const response = await http({
      url: `/boombaan/accommodations?page=${page}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { accommRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت اقامتگاه‌های میزبان',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { accommErr: errObj };
  }
};

export const getHostTours = async (token, page) => {
  try {
    const response = await http({
      url: `/tourleader/tours?page=${page}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { toursRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت تورهای مجری',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { toursErr: errObj };
  }
};

export const getHostComments = async (
  token,
  userType,
  allCommentsPage,
  approvedCommentsPage,
  pendingCommentsPage,
) => {
  try {
    const response = await http({
      url: `/reviews/${userType}?page_approved=${approvedCommentsPage}&page_pending=${pendingCommentsPage}&page_all=${allCommentsPage}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { commentRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت نظرات میزبان',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { commentErr: errObj };
  }
};

export const updateUserCommentStatus = async (token, commentId, bodyData, role) => {
  try {
    const response = await http({
      url: `/${role}/reviews/${commentId}/update-status`,
      method: 'POST',
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { updateRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در به‌روزرسانی وضعیت نظر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { updateErr: errObj };
  }
};

export const getHostStats = async (token, role) => {
  try {
    const response = await http({
      url: `/${role}/stats-dashboard`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { statRes: response.data };
    }
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت آمار میزبان',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { statErr: errObj };
  }
};

export const getHostReservations = async (
  token,
  page_all = 1,
  page_pending = 1,
  page_rejected = 1,
  per_page_all = 10,
  per_page_pending = 10,
  per_page_rejected = 10,
  role,
) => {
  try {
    const url = `/${role}/reservations?page_all=${page_all}&page_pending=${page_pending}&page_rejected=${page_rejected}&per_page_all=${per_page_all}&per_page_pending=${per_page_pending}&per_page_rejected=${per_page_rejected}`;
    const response = await http({
      url,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      console.log('✅ API Response Data:', response.data);
      return { reservationsRes: response.data };
    }
  } catch (err) {
    console.log('❌ Error fetching reservations:', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت رزروهای میزبان',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { reservationsErr: errObj };
  }
};

export const approveReservation = async (token, reservationId, role) => {
  try {
    const response = await http({
      url: `/${role}/reservations/${reservationId}/approve`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { approveRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در تایید رزرو',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { approveErr: errObj };
  }
};

export const rejectReservation = async (token, reservationId, reason = '', role) => {
  try {
    const response = await http({
      url: `/${role}/reservations/${reservationId}/reject`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      data: { reason },
    });
    return { rejectRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در رد کردن رزرو',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { rejectErr: errObj };
  }
};

export const cancelReservation = async (token, reservationId, reason = '', role) => {
  try {
    const response = await http({
      url: `/${role}/reservations/${reservationId}/cancel`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      data: { reason },
    });
    return { cancelRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در لغو کردن رزرو',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { cancelErr: errObj };
  }
};

export const getHostFinancialTransactions = async (token, role) => {
  console.log('ROLE :', role);
  try {
    const response = await http({
      url: `/${role}/financial/transactions`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { financRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching financial transactions:', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت تراکنش‌های میزبان',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { financErr: errObj };
  }
};
