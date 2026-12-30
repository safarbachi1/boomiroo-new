'use client';

import Icon from '@/components/ui/icon';
import { PlusIcon, ToomanIcon } from '@/icons';
import Link from 'next/link';

function ProfileUserWalletPanel({ wallet_amount, setOpenSidebar }) {
  const formatNumber = num => {
    const value = Number(num);
    return isNaN(value) ? '0' : value.toLocaleString('fa-IR');
  };

  return (
    <div className="mt-[16px] bg-transparent md:mt-0 md:bg-white md:px-6 md:pt-3 md:pb-4">
      <div className="flex-between rounded-[8px] bg-[color:#DFFBFA] p-3">
        <span className="text-xs">کیف پول</span>
        <Link
          href="/profile/user/wallet"
          onClick={() => setOpenSidebar(false)}
          className="border-brand-primary cursor-pointer rounded-sm border-2"
        >
          <Icon name={PlusIcon} className="icon-primary h-[20px] w-[20px]" />
        </Link>
        <div className="flex-center gap-1">
          <p className="text-brand-primary font-[600]">{formatNumber(wallet_amount)}</p>
          <Icon name={ToomanIcon} className="h-[14px] w-[16px]" />
        </div>
      </div>
    </div>
  );
}

export default ProfileUserWalletPanel;
