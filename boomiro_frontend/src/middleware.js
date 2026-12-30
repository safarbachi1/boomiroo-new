import { NextResponse } from 'next/server';

export async function middleware(request) {
  const url = new URL(request.url);
  const pathname = url.pathname;

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);

  const response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });

  // بلاگ هنوز وصل نشده و نباید عمومی باشد.
  // فقط وقتی NEXT_PUBLIC_ENABLE_BLOG=true باشد سرو می‌شود؛ در غیر این صورت 404.
  if (pathname === '/blog' || pathname.startsWith('/blog/')) {
    if (process.env.NEXT_PUBLIC_ENABLE_BLOG !== 'true') {
      return NextResponse.rewrite(new URL('/_not-found', request.url), { status: 404 });
    }
  }

  // مسیرهایی که نیاز به لاگین دارن
  const protectedRoutes = ['/profile', '/accommodations/add'];

  // اگه مسیر فعلی یکی از protected ها باشه
  if (protectedRoutes.some(route => pathname.startsWith(route))) {
    const accessToken = request.cookies.get('accessToken')?.value;
    const user = request.cookies.get('user')?.value;

    // اگه کوکی‌ها نبودن → بفرستش صفحه اصلی
    if (!accessToken || !user) {
      return NextResponse.redirect(new URL('/', request.url));
    }

    // چک کردن دسترسی به profile/host برای یوزر تایپ 1
    if (pathname.startsWith('/profile/host')) {
      try {
        const userData = JSON.parse(user);
        // اگر یوزر تایپ 1 داشت (مسافر) نباید به profile/host دسترسی داشته باشه
        if (userData.type === 0) {
          return NextResponse.redirect(new URL('/profile/user', request.url));
        }

        // کنترل دسترسی بر اساس activeRole
        const activeRole = request.cookies.get('activeRole')?.value || 'boombaan';

        // تعیین نقش بر اساس نوع کاربر
        let userRole = 'boombaan'; // default
        if (userData.type === 1) userRole = 'boombaan';
        else if (userData.type === 2) userRole = 'tourleader';
        else if (userData.type === 3) userRole = activeRole; // می‌تواند تغییر کند

        // کنترل دسترسی به مسیرهای خاص
        if (pathname.includes('/profile/host/tours') && userRole !== 'tourleader') {
          return NextResponse.redirect(new URL('/profile/host', request.url));
        }

        if (pathname.includes('/profile/host/accommodations') && userRole !== 'boombaan') {
          return NextResponse.redirect(new URL('/profile/host', request.url));
        }

        if (pathname.includes('/profile/host/account') && userRole !== 'boombaan') {
          return NextResponse.redirect(new URL('/profile/host', request.url));
        }

        // اطمینان از اینکه activeRole cookie درست ست شده
        if (userData.type !== 3) {
          // برای کاربران تایپ 1 و 2، نقش ثابت است
          response.cookies.set('activeRole', userRole, {
            path: '/',
            httpOnly: false,
            maxAge: 60 * 60 * 24 * 30, // 30 days
          });
        } else if (!request.cookies.get('activeRole')) {
          // برای کاربران تایپ 3، اگر کوکی نداشتند، default را ست کن
          response.cookies.set('activeRole', 'boombaan', {
            path: '/',
            httpOnly: false,
            maxAge: 60 * 60 * 24 * 30, // 30 days
          });
        }
      } catch {
        // اگر پارس کردن user data مشکل داشت، بفرستش صفحه اصلی
        return NextResponse.redirect(new URL('/', request.url));
      }
    }
  }

  // ست کردن lastVisited فقط برای profile ها
  if (pathname.startsWith('/profile/user')) {
    response.cookies.set('lastVisited', 'user', {
      path: '/',
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });
  } else if (pathname.startsWith('/profile/host')) {
    response.cookies.set('lastVisited', 'host', {
      path: '/',
      httpOnly: false,
      maxAge: 60 * 60 * 24 * 7,
    });
  }

  return response;
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)'],
};
