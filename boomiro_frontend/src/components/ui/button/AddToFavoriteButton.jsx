'use client';

import { useEffect, useState } from 'react';

const { LargeLikeIcon, LargeLikedFillIcon, CircleCheckIcon } = require('@/icons');
const { default: Icon } = require('../icon');
import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { usePublicStore } from '@/app/store/publicStore';
import { toggleFavorites } from '@/lib/server/actions/general';

function AddToFavoriteButton({ type, id, isFavorited, isGallery }) {
  const [isLiked, setIsLiked] = useState(isFavorited);
  const [isLoading, setIsLoading] = useState(false);
  const setShowLogin = usePublicStore(state => state.setShowLogin);

  const handleLikeClick = async () => {
    if (isLoading) return;

    setIsLoading(true);
    const token = await getToken();
    if (!token) {
      toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
      setShowLogin(true);
      return;
    }

    const endpoint = isLiked ? 'remove' : 'add';
    const { submitRes, submitErr } = await toggleFavorites(endpoint, token, {
      type,
      id,
    });

    if (submitRes.ok) {
      setIsLiked(prevState => !prevState);
      setIsLoading(false);
    } else if (submitErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
    }

    setTimeout(() => {}, 2000);
  };

  useEffect(() => {
    setIsLiked(isFavorited);
  }, [isFavorited]);

  return (
    <button
      onClick={handleLikeClick}
      disabled={isLoading}
      className={`text-brand-primary md:border-brand-primary flex-center md:hover:bg-brand-primary/2 relative size-10 cursor-pointer gap-[6px] rounded-[8px] bg-white p-[20px] text-nowrap md:h-[44px] md:w-[66px] md:border lg:h-[48px] ${isGallery ? 'bg-white/60 backdrop-blur' : ''}`}
    >
      <div
        className={`flex-center absolute inset-0 w-full gap-[6px] transition-all duration-300 ease-in-out ${isLoading ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'}`}
      >
        {isLiked ? (
          <p className="text-brand-primary hidden">حذف از علاقه مندی ها</p>
        ) : (
          <p className="text-brand-primary hidden">افزودن به علاقه مندی ها</p>
        )}
        <Icon
          name={isLiked ? LargeLikedFillIcon : LargeLikeIcon}
          className="icon-primary !h-6 !w-6"
        />
      </div>

      <div
        className={`flex-center absolute inset-0 hidden gap-[6px] transition-all duration-100 ease-in-out ${isLoading ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0'}`}
      >
        {isLiked ? (
          <p className="text-brand-primary hidden">از علاقه مندی ها حذف شد</p>
        ) : (
          <p className="text-brand-primary hidden">به علاقه مندی ها اضافه شد</p>
        )}
        <Icon name={CircleCheckIcon} className="icon-primary !h-6 !w-6" />
      </div>
    </button>
  );
}
export default AddToFavoriteButton;
