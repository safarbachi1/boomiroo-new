'use server';
import http from '@/app/api/axiosInstance';

export const fetchComments = async (type, id, page) => {
  const endpoint = page ? `?page=${page}` : '';

  try {
    const response = await http({
      url: `/reviews/${type}/${id}${endpoint}`,
      method: 'GET',
    });

    if (response.data) {
      return { commentsRes: response.data };
    }
  } catch (err) {
    console.log('Error fetching Comments :', err);
    const errObj = {
      message: err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در دریافت نظرات',
      status: err?.response?.status,
      data: err?.response?.data
    };
    return { commentsErr: errObj };
  }
};

export const submitComment = async (bodyData, token) => {
  try {
    const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

    const response = await http({
      url: '/reviews',
      method: 'POST',
      data: bodyData,
      headers, // فقط اگر token هست، اضافه میشه
    });

    if (response.data) {
      return { submitRes: response.data };
    }
  } catch (err) {
    console.log('Error submitting comment:', err);
    const errObj = {
      message: err?.response?.data?.message || err?.response?.data?.data?.message || err?.message || 'خطا در ارسال نظر',
      status: err?.response?.status,
      data: err?.response?.data
    };
    return { submitErr: errObj };
  }
};
