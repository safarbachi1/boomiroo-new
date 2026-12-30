'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Home, Search, MapPin, Phone, ArrowRight, RefreshCw, Building2 } from 'lucide-react';

export default function NotFound() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Animation effect for the 404 number
  useEffect(() => {
    const numbers = document.querySelectorAll('.animate-number');
    numbers.forEach((num, index) => {
      setTimeout(() => {
        num.classList.add('animate-bounce');
      }, index * 200);
    });
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsLoading(true);
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleGoBack = () => {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push('/');
    }
  };

  const quickLinks = [
    { href: '/tours', label: 'تورها', icon: Building2 },
    { href: '/accommodations', label: 'اقامتگاه‌ها', icon: MapPin },
    { href: '/contact_us', label: 'تماس با ما', icon: Phone },
  ];

  return (
    <div
      className="mt-[24px] flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-white to-green-50 p-4"
      dir="rtl"
    >
      <div className="mx-auto max-w-4xl text-center">
        {/* 404 Number Animation */}
        <div className="mb-8">
          <div className="mb-6 flex items-center justify-center gap-4">
            <span className="animate-number text-8xl font-bold text-blue-600 opacity-20 md:text-9xl">
              4
            </span>
            <div className="relative">
              <span className="animate-number text-8xl font-bold text-green-600 opacity-20 md:text-9xl">
                0
              </span>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="flex h-16 w-16 animate-pulse items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-green-500 md:h-20 md:w-20">
                  <MapPin className="h-8 w-8 text-white md:h-10 md:w-10" />
                </div>
              </div>
            </div>
            <span className="animate-number text-8xl font-bold text-blue-600 opacity-20 md:text-9xl">
              4
            </span>
          </div>
        </div>

        {/* Main Content */}
        <div className="mb-8 rounded-3xl bg-white p-8 shadow-2xl md:p-12">
          <h1 className="mb-4 text-3xl font-bold text-gray-800 md:text-4xl">
            صفحه مورد نظر یافت نشد!
          </h1>

          <p className="mb-8 text-lg leading-relaxed text-gray-600">
            متأسفانه صفحه‌ای که به دنبال آن هستید وجود ندارد یا ممکن است منتقل شده باشد.
            <br />
            اما نگران نباشید! می‌توانید از طریق گزینه‌های زیر به مقصد خود برسید.
          </p>

          {/* Quick Links */}
          <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {quickLinks.map((link, index) => {
              const IconComponent = link.icon;
              return (
                <Link
                  key={index}
                  href={link.href}
                  className="group flex items-center justify-center gap-3 rounded-xl border-2 border-gray-200 p-4 transition-all duration-300 hover:border-blue-500 hover:bg-blue-50"
                  prefetch
                >
                  <IconComponent className="h-6 w-6 text-blue-600 transition-transform group-hover:scale-110" />
                  <span className="font-medium text-gray-700 group-hover:text-blue-700">
                    {link.label}
                  </span>
                </Link>
              );
            })}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col justify-center gap-4 sm:flex-row">
            <button
              onClick={handleGoBack}
              className="flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-6 py-3 font-medium text-gray-700 transition-colors hover:bg-gray-200"
            >
              <ArrowRight className="h-5 w-5" />
              بازگشت به صفحه قبل
            </button>

            <Link
              href="/"
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-green-600 px-6 py-3 font-medium text-white transition-all duration-300 hover:from-blue-700 hover:to-green-700"
            >
              <Home className="h-5 w-5" />
              صفحه اصلی بومیرو
            </Link>
          </div>
        </div>

        {/* Brand Message */}
        <div className="text-center">
          <p className="mb-2 text-gray-600">بومیرو، مرجع اقامتگاه‌ها و رویدادهای روستایی</p>
          <p className="text-sm text-gray-500">برای کمک بیشتر با پشتیبانی ما تماس بگیرید</p>
        </div>

        {/* Decorative Elements */}
        <div className="fixed top-10 left-10 h-20 w-20 animate-pulse rounded-full bg-blue-200 opacity-20"></div>
        <div className="fixed right-10 bottom-10 h-16 w-16 animate-pulse rounded-full bg-green-200 opacity-20 delay-1000"></div>
        <div className="fixed top-1/2 left-5 h-12 w-12 animate-pulse rounded-full bg-yellow-200 opacity-20 delay-500"></div>
      </div>
    </div>
  );
}
