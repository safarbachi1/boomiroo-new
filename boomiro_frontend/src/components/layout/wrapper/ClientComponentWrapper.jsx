'use client';
import { useEffect, useState } from 'react';

export default function ClientComponentWrapper({ children }) {
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true); // این کد فقط در مرورگر اجرا میشه
  }, []);

  if (!isClient) return null;

  return <>{children}</>;
}
