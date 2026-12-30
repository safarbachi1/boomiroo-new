'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { usePublicStore } from '@/app/store/publicStore';
import { ShieldIcon } from '@/icons';
import { CustomDialog } from '../dialog';
import { LoginForms } from '.';

function Auth({ showTrigger = true }) {
  const showLogin = usePublicStore(state => state.showLogin);
  const setShowLogin = usePublicStore(state => state.setShowLogin);
  const userInfo = usePublicStore(state => state.userInfo);
  const token = usePublicStore(state => state.accessToken);

  const pathname = usePathname();
  const isHome = pathname === '/';

  if (token && userInfo && showTrigger) {
    return null;
  }

  return (
    <CustomDialog
      open={showLogin}
      setOpen={setShowLogin}
      dialogTrigger={
        showTrigger ? (
          <button
            className={`${isHome ? 'bg-gradient-primary' : 'bg-brand-primary'} flex-center !h-[48px] w-auto cursor-pointer rounded-[8px] p-[4px_16px]`}
          >
            <p className="text-[16px] text-white"> ورود/ثبت نام</p>
          </button>
        ) : null
      }
      headerIcon={ShieldIcon}
      className="flex-center mt-[15px] !max-h-[90%] w-[75%] max-w-[650px] min-w-[75%] flex-col rounded-[32px] py-[10px] sm:w-[50%] sm:min-w-[50%] lg:min-w-[650px]"
    >
      <LoginForms />
    </CustomDialog>
  );
  // return (
  //   <CustomDialog
  //     open={showLogin}
  //     setOpen={setShowLogin}
  //     headerIcon={<Icon name={ShieldIcon} className="icon-login" />}
  //     dialogTrigger={
  //       <div className="flex-center w-full flex-col">
  //         <button
  //           className="flex-center masked-icon h-[35px] w-[40px] self-end"
  //           onClick={() => setShowLogin(false)}
  //         >
  //           <Icon name={CloseCircleIcon} />
  //         </button>
  //         <Button
  //           onClick={() => setShowLogin(true)}
  //           variant="contained"
  //           color="primary"
  //           className={`${
  //             isHome ? "bg-gradient-primary" : ""
  //           } !h-[32px] w-[70px] text-[12px] md:!w-[86px] md:text-[14px] lg:!h-[48px] lg:!w-[162px] lg:text-[18px]`}
  //         >
  //           ورود/ثبت نام
  //         </Button>
  //       </div>
  //     }
  //   >
  //     <LoginForms />
  //   </CustomDialog>
  // );
}

export default Auth;
