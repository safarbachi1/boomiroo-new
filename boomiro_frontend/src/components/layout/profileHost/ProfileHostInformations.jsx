'use client';

import Icon from '@/components/ui/icon';
import { LocationYellowIconV2 } from '@/icons';
import Image from 'next/image';
import { UserAvatar } from '@/components/ui/avatar';
import { usePublicStore } from '@/app/store/publicStore';

function ProfileHostInformations() {
  const userInfo = usePublicStore(state => state.userInfo);

  console.log('USER INFO :', userInfo);

  return (
    <section className="relative flex w-full flex-col items-center justify-start whitespace-normal lg:items-start lg:whitespace-nowrap">
      <div className="h-[243px] w-full rounded-b-[16px] lg:rounded-[16px]">
        <Image
          src={'/assets/img/background/bg-profile-host.png'}
          alt="host profile background"
          height={243}
          width={801}
          className="h-full w-full rounded-b-[16px] object-cover lg:rounded-[16px]"
        />
      </div>
      <div className="-mt-[64px] flex w-[90%] flex-col items-start justify-start gap-[8px] lg:-mt-10 lg:w-full">
        <div className="flex-start w-[85%] rounded-full">
          <UserAvatar
            avatar={userInfo?.avatar || ''}
            fallback={
              <Image
                src={'/assets/img/avatar-default.png'}
                width={80}
                height={80}
                className="h-full w-full rounded-[8px] object-cover"
                alt="avatar"
              />
            }
            className="flex-center !h-[92px] !w-[92px] rounded-full lg:!h-[86px] lg:!w-[92px]"
          />
        </div>
        <div className="flex-center gap-[8px]">
          <p className="text-txt-900 text-center text-[16px] font-[600]">{userInfo?.full_name}</p>
          {/* <p className="text-txt-900 text-center text-[16px] font-[600]">اقامتگاه قصر آبی</p> */}
        </div>
        <div className="flex-start gap-[4px]">
          <Icon name={LocationYellowIconV2} className="icon-16-24" />
          <p className="text-txt-500 text-right text-[12px]">{userInfo?.address}</p>
        </div>
      </div>
    </section>
  );
}

export default ProfileHostInformations;
