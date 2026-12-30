'use client';

import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { cn } from '@/lib/utils';
import { PictureIcon, UserIcon } from '@/icons';
import { UserAvatar } from '../avatar';
import Icon from '../icon';
import toast from 'react-hot-toast';

export default function UserAvatarUploader({ setAvatar, onFileAccepted, className }) {
  const [avatarPreview, setAvatarPreview] = useState(null);

  const onDrop = useCallback(
    acceptedFiles => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setAvatar(file);
        setAvatarPreview(URL.createObjectURL(file));
        onFileAccepted && onFileAccepted(file);
      }
    },
    [onFileAccepted],
  );

  const onDropRejected = useCallback(() => {
    toast.error('فقط فایل‌های تصویری مجاز هستند!');
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    onDropRejected,
    accept: {
      'image/*': [],
    },
    multiple: false,
  });

  return (
    <div className={cn('flex-center flex-col', className)}>
      {/* Avatar */}
      <UserAvatar
        avatar={avatarPreview}
        fallback={
          <div className="flex-center h-full w-full rounded-full !bg-[#DFFBFA]">
            <Icon name={UserIcon} className="icon-login" />
          </div>
        }
      />

      {/* Dropzone */}
      <div {...getRootProps()} className="flex-center mt-[6px] cursor-pointer flex-col lg:mt-[8px]">
        <input {...getInputProps()} />
        <label
          className={cn(
            'flex-center cursor-pointer gap-[4px] text-center text-[12px]',
            isDragActive ? 'text-primary' : 'text-[#000]',
          )}
        >
          <Icon name={PictureIcon} className="location-icon-searchbar" />
          {isDragActive ? 'رها کنید' : 'آپلود تصویر'}
        </label>
      </div>
    </div>
  );
}
