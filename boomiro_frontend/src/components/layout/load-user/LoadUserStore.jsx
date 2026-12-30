'use client';

import { usePublicStore } from '@/app/store/publicStore';
import { useEffect, useMemo } from 'react';

export default function LoadUserStore({ user, token, activeRole }) {
  const setUserInfo = usePublicStore(state => state.setUserInfo);
  const setAccessToken = usePublicStore(state => state.setAccessToken);
  const setActiveRole = usePublicStore(state => state.setActiveRole);

  const userJSON = useMemo(() => {
    if (!user?.value) return null;
    try {
      return JSON.parse(user.value);
    } catch (err) {
      console.error('Failed to parse user JSON:', err);
      return null;
    }
  }, [user?.value]);

  useEffect(() => {
    if (userJSON) setUserInfo(userJSON);
    if (token) setAccessToken(token);
    // مشابه userInfo، activeRole را از props دریافت و در store ذخیره می‌کنیم
    if (activeRole) setActiveRole(activeRole);
  }, [userJSON, token, activeRole, setUserInfo, setAccessToken, setActiveRole]);

  return null;
}
