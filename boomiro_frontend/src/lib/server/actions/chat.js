'use server';

import http from '@/app/api/axiosInstance';

export const createNewChat = async (token, bodyData) => {
  try {
    const response = await http({
      url: '/chats',
      method: 'POST',
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { createChatRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در ایجاد چت',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { createChatErr: errObj };
  }
};

export const getChats = async token => {
  try {
    const response = await http({
      url: '/chats',
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { getChatRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت چت‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getChatErr: errObj };
  }
};

export const getSingleChat = async (token, id) => {
  try {
    const response = await http({
      url: `/chats/${id}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { getChatRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در دریافت چت‌ها',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { getChatErr: errObj };
  }
};

export const sendNewMessage = async (token, id, bodyData) => {
  try {
    const response = await http({
      url: `/chats/${id}/messages`,
      method: 'POST',
      data: bodyData,
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { sendMessageRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در ارسال پیام',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { sendMessageErr: errObj };
  }
};

export const deleteMessage = async (token, chatId, messageId) => {
  try {
    const response = await http({
      url: `/chats/${chatId}/messages/${messageId}`,
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return { delMessageRes: response.data };
  } catch (err) {
    console.log(err);
    const errObj = {
      message:
        err?.response?.data?.message ||
        err?.response?.data?.data?.message ||
        err?.message ||
        'خطا در حذف پیام',
      status: err?.response?.status,
      data: err?.response?.data,
    };
    return { delMessageErr: errObj };
  }
};
