// app/layout.jsx
import './globals.css';
import 'leaflet/dist/leaflet.css';
import '@vidstack/react/player/styles/base.css';
import '@vidstack/react/player/styles/plyr/theme.css';

import LoadUserStore from '@/components/layout/load-user';
import {
  getActiveRole,
  getLastVisitedPage,
  getToken,
  getUser,
} from '../lib/server/actions/cookies';
import { Toaster } from 'react-hot-toast';
import { BottomNavigation } from '@/components/ui/navbar';
import { generateHomeMetadata } from '@/lib/seo/metadata';
import {
  generateOrganizationStructuredData,
  generateWebsiteStructuredData,
} from '@/lib/seo/structured-data';
import { RulesSidebar } from '@/components/ui/sidebar';
import AuthDialog from '@/components/layout/auth/AuthDialog';
import Script from 'next/script';
import { ScrollToTopButton } from '@/components/ui/button';

export const metadata = generateHomeMetadata();

export default async function RootLayout({ children }) {
  const lastVisited = await getLastVisitedPage();
  const user = await getUser();
  const token = await getToken();
  const activeRole = await getActiveRole();

  const organizationData = generateOrganizationStructuredData();
  const websiteData = generateWebsiteStructuredData();

  return (
    <html lang="fa-IR" dir="rtl">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="theme-color" content="#1976d2" />
        <link rel="icon" type="image/png" href="/logo2.png" />
        <link rel="apple-touch-icon" href="/logo2.png" />
        <link rel="manifest" href="/manifest.json" />

        {/* Structured Data */}
        <Script
          id="organization-structured-data"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationData),
          }}
        />
        <Script
          id="website-structured-data"
          type="application/ld+json"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(websiteData),
          }}
        />

        {/* Preconnect to external domains */}
        <link rel="preconnect" href="https://panel.boomiro.com" />
        <link rel="dns-prefetch" href="https://panel.boomiro.com" />
        
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/assets/font/woff2/IRANSansWeb(FaNum).woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
      </head>

      <body className="!overflow-x-hidden antialiased">
        <Script
          id="yektanet-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              !function (t, e, n) {
                t.yektanetAnalyticsObject = n, t[n] = t[n] || function () {
                  t[n].q.push(arguments)
                }, t[n].q = t[n].q || [];
                var a = new Date, r = a.getFullYear().toString() + "0" + a.getMonth() + "0" + a.getDate() + "0" + a.getHours(),
                    c = e.getElementsByTagName("script")[0], s = e.createElement("script");
                s.id = "ua-script-LgUH55ku"; s.dataset.analyticsobject = n;
                s.async = 1; s.type = "text/javascript";
                s.src = "https://cdn.yektanet.com/rg_woebegone/scripts_v3/LgUH55ku/rg.complete.js?v=" + r, c.parentNode.insertBefore(s, c)
              }(window, document, "yektanet");
            `,
          }}
        />
        <LoadUserStore user={user} token={token} activeRole={activeRole} />
        {children}
        <BottomNavigation />
        <ScrollToTopButton />
        <RulesSidebar />
        <AuthDialog />
        <Toaster position="bottom-left" />

        {/* MuChat Chatbox */}
        <Script
          id="muchat-agent"
          type="module"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              import Chatbox from 'https://cdn.mu.chat/embeds/dist/chatbox/index.js?v=2';
              const widget = await Chatbox.initBubble({
                agentId: 'cmhvwks3m0333y9unx27989x1',
              });
            `,
          }}
        />
      </body>
    </html>
  );
}
