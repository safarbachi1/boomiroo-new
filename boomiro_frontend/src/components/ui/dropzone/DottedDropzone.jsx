'use client';

import { cn } from '@/lib/utils';
import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import Icon from '../icon';
import { CloseCircleIcon } from '@/icons';
const removeButton = {
  position: 'absolute',
  top: 0,
  right: 0,
  backgroundColor: '#fff',
  border: '1px solid #ccc',
  borderRadius: '0 8px 0 8px',
  padding: '2px 6px',
  cursor: 'pointer',
  fontSize: '14px',
  fontWeight: 'bold',
  zIndex: 1,
};

function DottedDropzone({ className, files, setFiles, index }) {
  const [preview, setPreview] = useState(null);

  const handleFileSelect = (index, file) => {
    setFiles(prev => {
      const updated = [...prev];
      updated[index] = file; // replace or add
      return updated;
    });
  };

  const removeImage = (idx, e) => {
    e.stopPropagation();
    setFiles(prev => {
      const updated = [...prev];
      updated[idx] = undefined; // remove the file at this index
      return updated;
    });
  };

  const MAX_TOTAL_SIZE = 8 * 1024 * 1024; // 8 MB

  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      if (fileRejections.length > 0) {
        fileRejections.forEach(rejection => {
          rejection.errors.forEach(err => {
            if (err.code === 'file-invalid-type') {
              toast.error('فقط فایل‌های PNG و JPEG مجاز هستند.');
            } else if (err.code === 'file-too-large') {
              toast.error('حجم فایل نباید بیشتر از ۲ مگابایت باشد.');
            } else {
              toast.error(err.message || 'خطایی در بارگذاری فایل رخ داد.');
            }
          });
        });
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (!['image/jpeg', 'image/png'].includes(file.type)) {
          toast.error('فقط فایل‌های PNG و JPEG مجاز هستند.');
          return;
        }

        // check total size - ensure files is an array
        const currentFiles = Array.isArray(files) ? files : [];
        const currentTotalSize = currentFiles.reduce((sum, f) => (f ? sum + f.size : sum), 0);
        if (currentTotalSize + file.size > MAX_TOTAL_SIZE) {
          toast.error('مجموع حجم عکس‌ها نباید بیشتر از ۸ مگابایت باشد.');
          return;
        }

        handleFileSelect(index, file); // save by index
      }
    },
    [index, files],
  );

  useEffect(() => {
    // Check if files exists and is an array
    if (!files || !Array.isArray(files)) {
      setPreview(null);
      return;
    }

    const file = files[index];

    if (!file) {
      setPreview(null);
      return;
    }

    // If it's a string (URL) from backend, use it directly
    if (typeof file === 'string') {
      setPreview(file);
      return;
    }

    // Only create object URL if it's actually a File or Blob
    if (file instanceof File || file instanceof Blob) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);

      return () => URL.revokeObjectURL(objectUrl);
    }

    // fallback: null
    setPreview(null);
  }, [files, index]);

  const { getRootProps, getInputProps } = useDropzone({
    accept: { 'image/jpeg': [], 'image/png': [] },
    maxSize: 2 * 1024 * 1024,
    onDrop,
  });

  return (
    <div
      {...getRootProps()}
      className={cn(
        'border-txt-500 flex-center h-[210px] cursor-pointer rounded-[16px] border-2 border-dashed bg-white',
        className,
      )}
    >
      <input type="file" className="hidden h-full w-full" {...getInputProps()} />
      {preview ? (
        <div className="relative h-full w-full rounded-[16px]" onClick={e => e.stopPropagation()}>
          <span style={removeButton} onClick={e => removeImage(index, e)}>
            <Icon name={CloseCircleIcon} className="icon-black" />
          </span>
          <Image
            src={preview ?? ''}
            alt="accepted file preview"
            height={300}
            width={300}
            className="h-full w-full rounded-[16px] object-cover"
          />
        </div>
      ) : (
        <p className="text-[46px] font-[200] text-[#9CA3AF]">+</p>
      )}
    </div>
  );
}

export default DottedDropzone;
