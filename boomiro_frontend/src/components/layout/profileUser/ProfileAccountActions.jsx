'use client';

import Icon from '@/components/ui/icon';
import Link from 'next/link';
import { LogoutIcon, SwitchIcon, UserIconV2 } from '@/icons';
import { DeleteTokenUserCookie } from '@/lib/server/actions/cookies';
import { CustomDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { SpinLoading } from '@/components/ui/loading';

function ProfileAccountActions({ userInfo }) {
  const [open, setOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await DeleteTokenUserCookie();
    } catch (err) {
      console.log(err);
      toast.error('مشکلی در خروج از حساب پیش آمده');
    } finally {
      setIsLoggingOut(false);
      window.location.href = '/';
    }
  };

  return (
    <div className="flex flex-col gap-4 rounded-b-[12px] border border-[#D3DBE0] bg-white px-[34px] py-4 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)] md:rounded-none md:border-0 md:px-4 md:pb-6 md:shadow-none">
      {userInfo?.type === 0 ? null : (
        <Link
          href="/profile/host"
          className="group bg-secondary-tint-200 text-error-500 hidden h-[43px] w-full cursor-pointer items-center justify-center gap-2 rounded-[12px] shadow-[0_2px_0_0_var(--color-secondary-tint-400)] md:flex"
        >
          <Icon
            name={SwitchIcon}
            className="icon-red h-5 w-5 transition-all duration-100 group-hover:scale-110"
          />
          سوئیچ به حساب میزبان
        </Link>
      )}
      <CustomDialog
        open={open}
        setOpen={setOpen}
        headerIcon={UserIconV2}
        hasCloseIcon={false}
        dialogClassName="lg:!min-w-[680px] !px-4"
        dialogTrigger={
          <button className="group text-error-500 md:bg-error-100 flex h-[43px] w-full cursor-pointer items-center justify-start gap-2 rounded-[12px] md:justify-center md:shadow-[0_2px_0_0_var(--error-color-200)]">
            <Icon
              name={LogoutIcon}
              className="h-5 w-5 transition-all duration-100 group-hover:scale-110"
            />
            خروج از حساب کاربری
          </button>
        }
      >
        <div className="flex-center my-4 flex-col gap-4 sm:my-6 sm:gap-6">
          <p className="text-sm font-[600] sm:text-base">آیا برای خروج از حساب خود مطمئن هستید؟</p>
          <div className="flex-center gap-1 sm:gap-4">
            <Button
              variant="outlined"
              className="border-error-500 text-error-500 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
              onClick={() => setOpen(false)}
            >
              انصراف
            </Button>
            <Button
              className="bg-error-500 hover:bg-error-400 !h-9 !w-[120px] sm:!h-12 sm:!w-[139px]"
              onClick={handleLogout}
            >
              {!isLoggingOut ? (
                'خروج'
              ) : (
                <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
              )}
            </Button>
          </div>
        </div>
      </CustomDialog>
    </div>
  );
}

export default ProfileAccountActions;
