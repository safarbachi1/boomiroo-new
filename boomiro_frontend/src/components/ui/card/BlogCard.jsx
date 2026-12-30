'use client';

import Image from 'next/image';
import Icon from '../icon';
import { LikedFillIcon, LikeIcon } from '@/icons';
import { useState } from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';

import { cn } from '@/lib/utils';
import { UserAvatar } from '../avatar';
import Link from 'next/link';

function BlogCard({ className, title, description, image, avatar, to, user, alt }) {
  const [isLiked, setIsLiked] = useState(false);

  return (
    <div
      className={cn(
        'relative flex h-[295px] w-[242px] cursor-pointer flex-col items-center rounded-[16px] select-none lg:h-[320px] lg:w-[293px]',
        className,
      )}
    >
      <button
        className="flex-center bg-primary-tint-50 absolute top-3 right-3 h-[24px] w-[24px] cursor-pointer rounded-full p-[4px] opacity-[0.8]"
        onClick={() => setIsLiked(prevState => !prevState)}
      >
        <Icon name={isLiked ? LikedFillIcon : LikeIcon} />
      </button>
      <div className="flex-center h-full w-full">
        <Image
          src={
            image?.startsWith('http')
              ? image
              : image
                ? `https://panel.boomiro.com/storage/${image}`
                : '/assets/img/sample/sample-news.png'
          }
          alt={alt ?? title}
          sizes="100%"
          fill
          className="inset-0 z-1 h-full w-full rounded-[16px] object-cover"
        />
      </div>
      <div className="z-2 mt-[-47%] flex w-full flex-col items-center justify-start gap-[7px] rounded-[16px] bg-white px-[10px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.16)] lg:h-[145px]">
        <h2 className="text-txt-900 text-one-line mt-[16px] w-full overflow-hidden text-right text-[14px] text-nowrap overflow-ellipsis lg:text-[16px] lg:font-[600]">
          {title}
        </h2>
        <p className="text-txt-500 line-clamp-2 w-full text-right text-[12px] font-[400] lg:text-[14px]">
          {description}
        </p>
        <div className="mt-[13px] mb-[5px] grid w-full grid-cols-2 items-end self-center">
          <div className="flex h-full w-full items-end justify-center">
            <div className="flex w-full items-end justify-start gap-[4px]">
              <UserAvatar
                fallback={
                  <Image
                    src={'/assets/img/avatar-default.png'}
                    width={26}
                    height={26}
                    className="h-full w-full object-cover"
                    alt="avatar"
                  />
                }
                avatar={avatar}
                className="flex-center !h-[26px] !w-[26px] lg:!h-[26px] lg:!w-[26px]"
              />

              <p className="text-txt-900 truncate text-center text-[12px]">{user}</p>
            </div>
          </div>
          <Link href={to ?? ''} className="flex-end">
            <button className="flex-center text-brand-secondary cursor-pointer bg-white text-center text-[12px]">
              ادامه مطلب
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default BlogCard;
