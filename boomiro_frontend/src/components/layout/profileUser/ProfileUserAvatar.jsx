'use client';

import { CustomDialog } from '@/components/ui/dialog';
import Icon from '@/components/ui/icon';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';
import { DocumentUpload, EditIcon, UserIconV2 } from '@/icons';
import Image from 'next/image';

import { Button } from '@/components/ui/button';
import { useEffect, useState } from 'react';
import { SpinLoading } from '@/components/ui/loading';
import { updateUserProfile } from '@/lib/server/actions/profile';
import { getToken, SaveTokenUser } from '@/lib/server/actions/cookies';
import toast from 'react-hot-toast';
import Cropper from 'react-easy-crop';

// Helper function to crop image
export function getCroppedImg(imageSrc, pixelCrop, shape) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');

  const image = new window.Image();
  image.src = imageSrc;

  return new Promise((resolve, reject) => {
    image.onload = () => {
      canvas.width = pixelCrop.width;
      canvas.height = pixelCrop.height;

      if (shape === 'circle') {
        // دایره
        const radius = Math.min(pixelCrop.width, pixelCrop.height) / 2;
        ctx.beginPath();
        ctx.arc(pixelCrop.width / 2, pixelCrop.height / 2, radius, 0, 2 * Math.PI);
        ctx.closePath();
        ctx.clip();
      }

      ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        pixelCrop.width,
        pixelCrop.height,
      );

      canvas.toBlob(blob => {
        if (!blob) return reject('تصویر تولید نشد');
        resolve(blob); // خروجی blob
      }, 'image/jpeg');
    };

    image.onerror = reject;
  });
}

function ProfileUserAvatar({ user }) {
  // States to crop image
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [previewImage, setPreviewImage] = useState(user?.avatar_url);
  const [selectedImage, setSelectedImage] = useState(null);

  const handleSelectImage = e => {
    const file = e.target.files?.[0];
    if (file) {
      setHasImage(false);
      setSelectedImage(null);
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onloadend = () => {
        setImageSrc(reader.result);
      };
    }
  };

  const onCropComplete = (_, croppedPixels) => {
    setCroppedAreaPixels(croppedPixels);
  };

  const showCroppedImage = async () => {
    if (!imageSrc || !croppedAreaPixels) return null;

    try {
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels, 'circle');
      const file = new File([blob], 'avatar.jpg', { type: 'image/jpeg' });
      const preview = URL.createObjectURL(file);

      setPreviewImage(preview);
      setImageSrc(null);
      return file;
    } catch {
      toast.error('مشکلی در برش تصویر به‌وجود آمد');
      return null;
    }
  };

  const handleConfirmCroppedImage = async () => {
    const file = await showCroppedImage();

    if (file) {
      setSelectedImage(file);
      setHasImage(true);
    }
    setHasImage(true);
    setZoom(1);
  };

  const handleCancelCrop = () => {
    setImageSrc('');
    setZoom(1);
  };

  const handleSaveNewImage = async () => {
    if (!selectedImage) {
      toast.error('ابتدا عکس مورد نظر را بارگذاری نمایید');
      return;
    }

    const formData = new FormData();

    // Required fields + avatar
    formData.append('full_name', user.full_name);
    formData.append('gender', user.gender);
    formData.append('mobile', user.mobile);
    formData.append('avatar', selectedImage);

    const token = await getToken();
    setIsSaving(true);
    const { updateRes, updateErr } = await updateUserProfile(token, formData);
    if (updateRes) {
      setIsSaving(false);
      setIsSaved(true);
      setOpenDialog(false);
      SaveTokenUser(token, JSON.stringify(updateRes.user));
      toast.success('عکس پروفایل با موفقیت بروزرسانی شد');
    } else {
      setIsSaving(false);
      setOpenDialog(false);
      toast.error(updateErr.message);
    }
  };

  // Clean temporary memory
  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  return (
    <div className="flex-center mr-[16px] h-[80px] w-[80px] rounded-full border-2 border-white md:mx-auto md:h-[60px] md:w-[60px]">
      <CustomDialog
        open={openDialog}
        setOpen={setOpenDialog}
        headerIcon={UserIconV2}
        hasCloseIcon={false}
        dialogClassName="lg:!min-w-[680px]"
        dialogTrigger={
          <Avatar
            onClick={() => setOpenDialog(true)}
            className="flex-center !h-[78px] !w-[78px] cursor-pointer md:!h-[56px] md:!w-[56px]"
          >
            <AvatarImage src={isSaved ? previewImage : user?.avatar_url} />
            <AvatarFallback>
              <Image
                src={"/assets/img/avatar-default.png"}
                width={80}
                height={80}
                className="h-full w-full object-cover"
                alt="avatar"
              />
            </AvatarFallback>
          </Avatar>
        }
      >
        <div className="flex-center my-8 w-full flex-col gap-4 sm:px-8">
          <p>عکس واضحی از چهره خود بارگذاری کنید</p>
          {!hasImage && imageSrc ? (
            <div className="relative h-[260px] w-full bg-black lg:h-[320px]">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
          ) : (
            <Image
              src={previewImage || "/assets/img/avatar-default.png"}
              width={80}
              height={80}
              className="h-[120px] w-[120px] rounded-full border-2 border-black object-cover"
              alt="avatar"
            />
          )}
          <div>
            {!hasImage && imageSrc ? (
              <div className="flex-center gap-2 md:gap-4">
                <Button variant="outlined" className="!h-9 !px-4" onClick={handleCancelCrop}>
                  انصراف
                </Button>
                <Button className="!h-9 !px-4" onClick={handleConfirmCroppedImage}>
                  تایید
                </Button>
              </div>
            ) : (
              <label
                htmlFor="myFile"
                className="bg-brand-secondary flex-center h-8 cursor-pointer gap-2 rounded-full px-8 text-sm text-white transition-all hover:opacity-90 sm:h-10 sm:text-base"
              >
                <Icon name={hasImage ? EditIcon : DocumentUpload} className="icon-white" sm />
                <span>{hasImage ? 'ویرایش عکس' : 'بارگذاری عکس'}</span>
              </label>
            )}
            <input
              type="file"
              id="myFile"
              className="profile-avatar-uploader"
              onChange={handleSelectImage}
            />
          </div>
          <Button
            className={`mt-6 !h-9 !w-full ${imageSrc ? 'cursor-not-allowed opacity-40' : ''}`}
            onClick={handleSaveNewImage}
          >
            {!isSaving ? (
              'ذخیره'
            ) : (
              <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
            )}
          </Button>
        </div>
      </CustomDialog>
    </div>
  );
}

export default ProfileUserAvatar;
