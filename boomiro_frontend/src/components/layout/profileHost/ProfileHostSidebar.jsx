import Link from 'next/link';
import ProfileHostLastReservesPanel from './ProfileHostLastReservesPanel';
import ProfileHostSupport from './ProfileHostSupport';
import ProfileHostWalletPanel from './ProfileHostWalletPanel';
import Icon from '@/components/ui/icon';
import { SwitchIcon } from '@/icons';
import { getToken } from '@/lib/server/actions/cookies';
import http from '@/app/api/axiosInstance';

async function ProfileHostSidebar({ walletAmount, lastReservations, activeRole }) {
  return (
    <section className="hidden w-[40%] flex-col items-start justify-start gap-[17px] lg:flex lg:w-[35%]">
      <ProfileHostWalletPanel walletAmount={walletAmount} />
      <ProfileHostLastReservesPanel lastReservations={lastReservations} activeRole={activeRole} />
      <ProfileHostSupport />
      <div className="bg-back-100 flex w-full flex-col gap-[16px] self-stretch rounded-[16px] p-[20px_17px]">
        <Link
          href="/profile/user"
          className="group bg-secondary-tint-200 flex-center text-error-500 h-[43px] w-full cursor-pointer gap-2 rounded-[12px] shadow-[0_2px_0_0_var(--color-secondary-tint-400)]"
        >
          <Icon
            name={SwitchIcon}
            className="icon-red h-5 w-5 transition-all duration-100 group-hover:scale-110"
          />
          سوئیچ به حساب کاربری
        </Link>
      </div>
    </section>
  );
}

export default ProfileHostSidebar;
