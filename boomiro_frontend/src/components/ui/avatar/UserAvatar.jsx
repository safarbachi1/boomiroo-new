'use client';

import { cn } from '@/lib/utils';
import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';

function UserAvatar({ avatar, fallback, className }) {
  return (
    <Avatar
      className={cn(
        'flex-center mt-[4px] h-[50px] w-[50px] lg:mt-[11px] lg:h-[80px] lg:w-[80px]',
        className,
      )}
    >
      <AvatarImage src={avatar} />
      <AvatarFallback>{fallback}</AvatarFallback>
    </Avatar>
  );
}

export default UserAvatar;
