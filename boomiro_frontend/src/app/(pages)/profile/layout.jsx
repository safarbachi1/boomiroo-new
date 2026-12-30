import { CustomBreadcrumb } from '@/components/ui/breadcrumb';

export const metadata = {
  title: 'پروفایل کاربر',
  description: `...`,
  icons: {
    icon: '/logo2.png',
  },
};

async function ProfileRootLayout({ children }) {
  return children;
}

export default ProfileRootLayout;
