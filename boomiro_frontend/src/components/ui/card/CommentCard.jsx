'use client';

import { Avatar, AvatarFallback, AvatarImage } from '../shadcn/avatar';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { Rating } from '../rating';
import { cn } from '@/lib/utils';
import Icon from '../icon';
import { ReplyIcon } from '@/icons';
import { UserAvatar } from '../avatar';
import moment from 'jalali-moment';

function CommentCard({
  className,
  username,
  reply,
  comment,
  avatar,
  rating,
  date,
  lineClampClassName,
  images = [],
}) {
  const [productRating, setProductRating] = useState(3);
  const [serviceRating, setServiceRating] = useState(rating);

  useEffect(() => {
    setServiceRating(rating);
  }, [rating]);

  return (
    <div
      className={cn(
        'flex h-full w-full cursor-pointer flex-col items-center justify-start gap-[16px] rounded-[12px] border-[1px] border-[#E0E6F2] bg-white p-[20px]',
        className,
      )}
    >
      <div className={`w-full ${reply && 'border-back-500 border-b pb-[10px]'} `}>
        <div className="flex-between w-full">
          <div className="flex-center gap-[8px]">
            {/* AVATAR  */}
            <UserAvatar
              fallback={
                <Image
                  src={'/assets/img/avatar-default.png'}
                  width={35}
                  height={35}
                  className="h-full w-full object-cover"
                  alt="avatar"
                />
              }
              avatar={avatar}
              className="h-[56px] w-[56px] shrink-0 lg:h-[56px] lg:w-[56px]"
            />

            <p className="text-txt-900 text-right text-[16px]">{username}</p>
          </div>
          <div className="mb-[10px] flex flex-col items-end justify-center gap-[8px]">
            <Rating value={serviceRating} readOnly size="md" />
            <p className="text-txt-500 text-center text-[12px] !font-[400] lg:text-[16px]">
              تاریخ نظر:{' '}
              {date
                ? moment(date, 'YYYY-MM-DD').locale('fa').format('jYYYY/jMM/jDD')
                : moment().locale('fa').format('jYYYY/jMM/jDD')}
            </p>
          </div>
        </div>
        <p
          className={`text-txt-900 mt-[15px] w-[99%] self-stretch text-right text-[12px] lg:text-[14px] ${lineClampClassName}`}
        >
          {comment}
        </p>

        {/* Image Gallery Section */}
        {images && images.length > 0 && (
          <div className="mt-[12px] w-full">
            <div className="grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:grid-cols-4">
              {images.map((image, index) => (
                <div
                  key={index}
                  className="group relative aspect-square overflow-hidden rounded-[8px] border border-[#E0E6F2] bg-gray-100 transition-colors duration-200 hover:border-[#C1C9D6]"
                >
                  <Image
                    src={image.url || image}
                    alt={image.alt || `تصویر ${index + 1}`}
                    fill
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  />
                  {/* Optional overlay for better UX */}
                  <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/10" />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      {reply && (
        <div className="flex-start w-full gap-[6px] self-stretch text-right">
          <Icon name={ReplyIcon} />
          <p className="text-txt-900 text-right text-[14px]">{reply}</p>
        </div>
      )}
    </div>
  );
}

export default CommentCard;
