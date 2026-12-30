'use client';

import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { Sheet, SheetClose, SheetContent, SheetTrigger } from '@/components/ui/shadcn/sheet';
import { ArrowLeftIcon, DollarIcon, PlusIcon } from '@/icons';
import { useState } from 'react';
import ProfileHostWalletPanel from './ProfileHostWalletPanel';
import ProfileHostSupport from './ProfileHostSupport';

function ProfileHostWalletPanelResponsive({ walletAmount }) {
  const [openPanel, setOpenPanel] = useState(false);

  return (
    <div className="wallet-texture flex-between w-full rounded-[8px] p-[10px_12px]">
      <p className="text-xs text-white">موجودی کیف پول</p>
      <div className="flex-center gap-[8px]">
        <p className="text-sm font-[600] text-white">
          {isNaN(Number(walletAmount)) ? '0' : Number(walletAmount).toLocaleString('fa-IR')} تومان
        </p>
        <Sheet open={openPanel} onOpenChange={setOpenPanel}>
          <SheetTrigger onClick={() => setOpenPanel(true)} className="cursor-pointer">
            <div className="flex-center h-[24px] w-[24px] rounded-[8px] bg-white">
              <Icon name={PlusIcon} className="h-[16px] w-[16px]" />
            </div>
          </SheetTrigger>
          <SheetContent
            closeButtonClassName="hidden"
            side="right"
            className="bg-back-100 w-full overflow-y-auto"
          >
            <SheetClose className="absolute top-[24px] left-[24px] md:top-[38px] md:left-[36px]">
              <div className="flex-center">
                بازگشت
                <Icon name={ArrowLeftIcon} className="h-[16px] w-[16px]" />
              </div>
            </SheetClose>
            <SectionBox variant="profile" title="شارژ کیف پول" titleIcon={DollarIcon}>
              <div className="pt-[24px]">
                <ProfileHostWalletPanel walletAmount={walletAmount} />
              </div>
              <div className="p-[24px]">
                <ProfileHostSupport />
              </div>
            </SectionBox>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}

export default ProfileHostWalletPanelResponsive;
