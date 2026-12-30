'use client';

import Image from 'next/image';
import { UserAvatar } from '../avatar';
import { Switch } from '../shadcn/switch';

import Icon from '../icon';
import {
  HeartAddIcon,
  LocationIcon,
  PeopleIcon,
  StarIcon,
  ToomanIcon,
  InformationGreenIcon,
  TrashIcon,
} from '@/icons';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useState } from 'react';
import { accommodationToggleActive, accommodationDelete } from '@/lib/server/actions/accommodations';
import { getToken } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '../shadcn/dialog';

function AccommodationHostCard({ accommodation, onToggleActive, onDelete }) {
  const router = useRouter();
  
  // Determine initial active state based on status_step
  const getInitialActiveState = () => {
    if (accommodation?.is_active !== undefined) {
      return accommodation.is_active;
    }
    
    const statusStep = accommodation?.status_step;
    
    // Only published accommodations can be active by default
    if (statusStep === 'published') {
      return true;
    }
    
    // All other statuses (rejected, draft, pending_approval) are inactive
    return false;
  };
  
  const [isActive, setIsActive] = useState(getInitialActiveState());
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const handleToggleActive = async checked => {
    // Check accommodation status_step conditions
    const statusStep = accommodation?.status_step;
    
    // Rejected accommodations cannot be set to active
    if (statusStep === 'rejected' && checked) {
      toast.error('اقامتگاه رد شده نمی‌تواند فعال شود');
      return;
    }
    
    // Draft accommodations cannot be set to active
    if (statusStep === 'draft' && checked) {
      toast.error('اقامتگاه پیش‌نویس نمی‌تواند فعال شود');
      return;
    }
    
    // Pending approval accommodations cannot be set to active
    if (statusStep === 'pending_approval' && checked) {
      toast.error('اقامتگاه در انتظار تایید نمی‌تواند فعال شود');
      return;
    }
    
    // Only published accommodations can be toggled
    if (statusStep !== 'published' && checked) {
      toast.error('فقط اقامتگاه‌های منتشر شده قابل فعال‌سازی هستند');
      return;
    }
    
    // Optimistically update UI
    setIsActive(checked);

    if (onToggleActive) {
      const token = await getToken();
      const result = await accommodationToggleActive(accommodation.id, token);

      // Handle the response
      if (result?.toggleRes) {
        const { success, data } = result.toggleRes;
        
        if (success && data) {
          // Update state based on backend response
          setIsActive(data.status === 'active');
        }
      } else if (result?.toggleErr) {
        // Revert on error
        setIsActive(!checked);
      }
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    const token = await getToken();
    
    const { accomDelRes, accomDelErr } = await accommodationDelete(accommodation.id, token);
    
    if (accomDelRes) {
      toast.success('اقامتگاه با موفقیت حذف شد');
      setShowDeleteDialog(false);
      // Call parent callback to refresh the list
      if (onDelete) {
        onDelete(accommodation.id);
      }
      // Optionally refresh the page
      router.refresh();
    } else if (accomDelErr) {
      toast.error(accomDelErr);
    }
    
    setIsDeleting(false);
  };

  // Determine if delete button should be shown
  const showDeleteButton = accommodation?.status_step !== 'published';

  return (
    <div className="bg-back-50 flex h-[447px] w-full flex-col items-center justify-start gap-[8px] overflow-hidden rounded-[16px] p-[12px] shadow-[0_4px_24px_-4px_rgba(0,0,0,0.16)]">
      {/* --------------------------------------------------------------------------------------------------------------------- */}
      {/* ACCOM CARD IMAGE  */}
      <div className="relative h-[181px] w-full rounded-[16px]">
        <Image
          fill
          sizes="100%"
          alt={accommodation?.name}
          src={accommodation?.main_image || '/assets/img/sample/sample-accommodations.png'}
          className="h-full w-full rounded-[16px] object-cover"
        />
        {/* INSTANT BOOKING TAG */}
        {!accommodation?.requires_approval ? (
          <div className="absolute right-2 bottom-2 z-1 flex w-[100px] flex-col items-start justify-end gap-[12px] py-[5px]">
            <div className="flex-center bg-success-100 w-[100px] gap-[4px] rounded-full px-[8px] py-[4px]">
              <Icon name={InformationGreenIcon} />
              <p className="text-success-500 text-right text-[14px]">رزرو فوری</p>
            </div>
          </div>
        ) : null}
        {accommodation?.status_step ? (
          <div className="absolute top-0 left-2 z-1 flex w-auto flex-col items-start justify-end gap-[12px] py-[5px]">
            <div
              className={`flex-center ${accommodation?.status_step === 'rejected' ? 'bg-error-500' : accommodation?.status_step === 'published' ? 'bg-success-500' : accommodation?.status_step === 'draft' ? 'bg-warning-500' : accommodation?.status_step === 'pending_approval' ? 'bg-warning-500' : ''} w-auto gap-[4px] rounded-[8px] px-[8px] py-[4px]`}
            >
              {/* <Icon name={InformationGreenIcon} /> */}
              <p className="text-right text-[10px] text-nowrap text-white">
                {accommodation?.status_step_fa}
              </p>
            </div>
          </div>
        ) : null}
        
        {/* DELETE BUTTON - Only for non-published accommodations */}
        {showDeleteButton && (
          <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
            <DialogTrigger asChild>
              <button 
                className="bg-error-500/10 hover:bg-error-500/20 absolute top-2 right-2 z-10 flex h-[32px] w-[32px] items-center justify-center rounded-full transition-colors"
                disabled={isDeleting}
              >
                <Icon name={TrashIcon} className="icon-error-500 h-[18px] w-[18px]" />
              </button>
            </DialogTrigger>
            <DialogContent className="max-w-[400px] rounded-[16px]">
              <DialogHeader>
                <DialogTitle className="text-right text-[18px] font-[600]">
                  حذف اقامتگاه
                </DialogTitle>
                <DialogDescription className="text-txt-500 text-right text-[14px]">
                  آیا از حذف &quot;{accommodation?.name}&quot; اطمینان دارید؟ این عملیات قابل بازگشت نیست.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter className="flex flex-row gap-[8px]">
                <button
                  onClick={() => setShowDeleteDialog(false)}
                  disabled={isDeleting}
                  className="hover:bg-back-100 flex-center h-[48px] w-full rounded-[8px] border border-[#E0E6F2] text-[14px] transition-colors"
                >
                  انصراف
                </button>
                <button
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="bg-error-500 hover:bg-error-600 flex-center h-[48px] w-full rounded-[8px] text-[14px] text-white transition-colors disabled:opacity-50"
                >
                  {isDeleting ? 'در حال حذف...' : 'حذف'}
                </button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        )}
      </div>
      {/* --------------------------------------------------------------------------------------------------------------------- */}
      {/* ACCOM CARD CONTENT */}
      <div className="flex-center w-full flex-col gap-[15px]">
        {/* TITLE AND RATE  */}
        <div className="flex-between w-full">
          <h2 className="text-txt-900 text-right text-[16px] font-[600]">{accommodation?.name}</h2>
          <div className="flex-start gap-[4px]">
            <Icon name={StarIcon} className="icon-16" />
            <p className="text-txt-500 text-right text-[12px]">
              امتیاز {Number(accommodation?.rate)}
            </p>
          </div>
        </div>
        {/* ACTIVE STATUS TOGGLE */}
        <div className="flex-between w-full">
          <div className="flex-start gap-[8px]">
            <Switch
              checked={isActive}
              onCheckedChange={handleToggleActive}
              disabled={accommodation?.status_step !== 'published'}
              aria-label="Toggle accommodation active status"
            />
            <p className="text-txt-500 text-right text-[14px]">{isActive ? 'فعال' : 'غیرفعال'}</p>
          </div>
        </div>
        {/* --------------------------------------------------------------------------------------------------------------------- */}
        {/* DETAILS  */}
        <div className="flex-center w-full flex-col gap-[16px]">
          {/* AVATAR AND AVERAGE RATING  */}
          <div className="flex-between w-full">
            <div className="flex items-center justify-center gap-[4px]">
              <div className="flex h-[24px] w-[24px] items-end justify-center rounded-full">
                <UserAvatar
                  fallback={
                    <Image
                      src={'/assets/img/avatar-default.png'}
                      width={24}
                      height={24}
                      className="relative h-full w-full object-cover"
                      alt="avatar"
                    />
                  }
                  avatar={accommodation?.boombaan?.avatar}
                  className="flex-center !h-[24px] !w-[24px] lg:!h-[24px] lg:!w-[24px]"
                />
              </div>
              <p className="text-txt-500 text-right text-[14px] font-[600]">
                {accommodation?.boombaan?.full_name}
              </p>
            </div>
            <div className="flex-start gap-[4px]">
              <Icon name={HeartAddIcon} className="icon-16" />
              <p className="text-txt-500 text-right text-[12px]">
                {accommodation?.average_rating_text}
              </p>
            </div>
          </div>
          {/* MORE DETAILS  */}
          <div className="flex-center w-full flex-col gap-[12px]">
            {/* LOCATION  */}
            <div className="flex-start w-full">
              <div className="flex-start gap-[4px]">
                <Icon name={LocationIcon} className="icon-16 icon-secondary" />
                <p className="text-txt-500 text-right text-[14px]">{accommodation?.address}</p>
              </div>
            </div>
            {/* INCOME  */}
            <div className="flex-between w-full">
              <div className="flex-start gap-[4px]">
                <Icon name={PeopleIcon} className="icon-16 icon-secondary" />
                <p className="text-txt-500 text-right text-[14px]">درآمد کسب شده:</p>
              </div>
              <div className="flex-center gap-[2px] bg-[#DFFBFA] p-[5px]">
                <p className="text-txt-500 text-center text-[14px] font-[600]">
                  {Number(accommodation?.price).toLocaleString('fa-IR')}
                </p>
                <Icon name={ToomanIcon} className="icon-16 icon-txt-500" />
              </div>
            </div>

            {/* TOTAL GUESTS  */}
            <div className="flex-between w-full">
              <div className="flex-start gap-[4px]">
                <Icon name={PeopleIcon} className="icon-16 icon-secondary" />
                <p className="text-txt-500 text-right text-[14px]">مجموع مهمانان:</p>
              </div>
              <p className="text-txt-500 text-left text-[14px] font-[600]">
                {accommodation?.standard_capacity} نفر
              </p>
            </div>
          </div>
          {/* --------------------------------------------------------------------------------------------------------------------- */}

          {/* ACTIONS  */}
          <div className="grid w-full grid-cols-2 gap-[8px]">
            <Link href={`/accommodations/add/${accommodation?.id}`} prefetch>
              <button className="flex-center border-brand-primary h-[40px] w-full cursor-pointer rounded-[8px] border bg-white p-[4px_16px] transition-all duration-100 hover:bg-white/40 hover:shadow-lg">
                <p className="text-brand-primary text-center text-[14px] font-[600]">ویرایش</p>
              </button>
            </Link>
            <Link href={`/accommodations/${accommodation?.id}`} prefetch>
              <button className="flex-center bg-brand-primary cusror-pointer h-[40px] w-full cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:bg-[var(--color-brand-primary)]/98 hover:shadow-lg">
                <p
                  className="text-center text-[14px] font-[600] text-white"
                  onClick={() => router.push(`/accommodations/${accommodation?.id}`)}
                >
                  مشاهده اقامتگاه
                </p>
              </button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AccommodationHostCard;
