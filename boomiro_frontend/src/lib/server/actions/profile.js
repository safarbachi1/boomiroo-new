'use server';

import http from '@/app/api/axiosInstance';

export const getUserProfile = async token => {
  try {
    const response = await http({
      url: '/auth/get-me',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { getRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت پروفایل کاربر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getErr: errObj };
  }
};

export const updateUserProfile = async (token, bodyData) => {
  try {
    const response = await http({
      url: '/passenger/change_profile',
      method: 'POST',
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
        // ...(bodyData instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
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
        'خطا در به‌روزرسانی پروفایل',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { updateErr: errObj };
  }
};

export const getUserReservations = async (token, tour_page, accommodation_page) => {
  try {
    const response = await http({
      url: `/passenger/reservations?page_tour=${tour_page}&page_accommodation=${accommodation_page}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { reservationRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت رزروهای کاربر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { reservationErr: errObj };
  }
};

export const getTransactions = async (token, bodyData) => {
  try {
    const response = await http({
      url: `/passenger/transactions`,
      method: 'POST',
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { transactionRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت تراکنش‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { transactionErr: errObj };
  }
};

export const getUserFavorites = async (token, accommPage, domesticPage, internationalPage) => {
  try {
    const response = await http({
      url: `/passenger/favorites?page_accommodation=${accommPage}&page_domestic=${domesticPage}&page_international=${internationalPage}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { favoriteRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت علاقه‌مندی‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { favoriteErr: errObj };
  }
};

export const getUserComments = async (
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
        'خطا در دریافت نظرات کاربر',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { commentErr: errObj };
  }
};

export const getUserInstallments = async (
  token,
  allInstallmentsPage,
  paidInstallmentsPage,
  unpaidInstallmentsPage,
  perPageAll,
  perPagePaid,
  perPageUnpaid,
) => {
  try {
    const response = await http({
      url: `/passenger/installments?page_all=${allInstallmentsPage}&page_paid=${paidInstallmentsPage}&page_unpaid=${unpaidInstallmentsPage}&per_page_all=${perPageAll}&per_page_paid=${perPagePaid}&per_page_unpaid=${perPageUnpaid}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { installmentsRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت قسط‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { installmentsErr: errObj };
  }
};

export const increaseWalletAmount = async (token, amount, gateway) => {
  // mellat sadad sep
  console.log('Gateway :', gateway);

  try {
    const response = await http({
      url: `/payment/wallet-charge/${amount}0/${gateway}`,
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (response.data) {
      return { success: true, walletPayRes: response.data };
    }
  } catch (err) {
    console.log('Error increasing wallet amount :', err);
    return {
      success: false,
      walletPayErr:
        err.response.data ||
        err.response.data.message ||
        err ||
        'مشکلی در افزایش موجودی کیف پول پیش آمده است.',
    };
  }
};

export const payInstallmentByWallet = async (token, installmentId) => {
  try {
    const response = await http({
      url: `/passenger/installments/${installmentId}/wallet`,
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
    return { payInstallmentByWalletRes: response.data };
  } catch (err) {
    console.log('Error paying installment by wallet :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در پرداخت قسط با کیف پول',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { payInstallmentByWalletErr: errObj };
  }
};

export const payInstallmentByOnline = async (token, installmentId, bodyData) => {
  try {
    const response = await http({
      url: `/passenger/installments/${installmentId}/pay`,
      method: 'POST',
      data: bodyData,
      headers: { Authorization: `Bearer ${token}` },
    });
    return { payInstallmentOnlineRes: response.data };
  } catch (err) {
    console.log('Error paying installment online :', err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در پرداخت قسط با آنلاین',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { payInstallmentOnlineErr: errObj };
  }
};
