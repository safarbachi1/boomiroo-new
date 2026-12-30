'use client';

import { CloseCircleIcon, DocumentUpload } from '@/icons';
import React, { useEffect, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import Icon from '../icon';
import toast from 'react-hot-toast';

const thumbsContainer = {
  display: 'flex',
  flexDirection: 'row',
  flexWrap: 'wrap',
  padding: '10px',
  gap: '10px',
};

const thumb = {
  position: 'relative',
  display: 'inline-flex',
  borderRadius: 8,
  border: '1px solid #eaeaea',
  width: 100,
  height: 100,
  padding: 4,
  boxSizing: 'border-box',
  overflow: 'hidden',
};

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

const thumbInner = {
  display: 'flex',
  minWidth: 0,
  overflow: 'hidden',
  width: '100%',
  height: '100%',
};

const img = {
  display: 'block',
  width: 'auto',
  height: '100%',
};

const Dropzone = props => {
  const [files, setFiles] = useState([]);

  const { getRootProps, getInputProps, fileRejections } = useDropzone({
    accept: { 'image/*': [] },
    onDrop: acceptedFiles => {
      const maxFiles = 4;
      const maxFileSize = 2 * 1024 * 1024; // 2MB
      const maxTotalSize = 8 * 1024 * 1024; // 8MB

      const remainingSlots = maxFiles - files.length;

      const validFiles = acceptedFiles.filter(file => {
        if (file.size > maxFileSize) {
          toast.error(`فایل "${file.name}" بزرگتر از ۲ مگابایت است.`);
          return false;
        }
        return true;
      });

      const limitedFiles = validFiles.slice(0, remainingSlots);

      const mappedFiles = limitedFiles.map(file =>
        Object.assign(file, {
          preview: URL.createObjectURL(file),
        }),
      );

      const combinedFiles = [...files, ...mappedFiles];
      const totalSize = combinedFiles.reduce((sum, file) => sum + file.size, 0);

      if (combinedFiles.length > maxFiles) {
        toast.error(`حداکثر ${maxFiles} عکس قابل انتخاب است.`);
        return;
      }

      if (totalSize > maxTotalSize) {
        toast.error('مجموع حجم عکس‌ها نباید بیشتر از ۸ مگابایت باشد.');
        return;
      }

      setFiles(combinedFiles);

      if (combinedFiles.length > 0 && props?.setCommentFiles) {
        props.setCommentFiles(prev => ({
          ...prev,
          images: combinedFiles,
        }));
      }
    },
  });

  const removeImage = (name, e) => {
    e.stopPropagation();
    const updatedFiles = files.filter(file => file.name !== name);
    setFiles(updatedFiles);

    if (props?.setCommentFiles) {
      props.setCommentFiles(prev => ({
        ...prev,
        images: updatedFiles || '',
      }));
    }
  };
  useEffect(() => {
    if (fileRejections.length) {
      toast.error('فرمت فایل مورد نظر قابل انتخاب نیست.');
    }
  }, [fileRejections]);

  const thumbs = files.map(file => (
    <div style={thumb} key={file.name}>
      <span style={removeButton} onClick={e => removeImage(file.name, e)}>
        <Icon name={CloseCircleIcon} className="icon-black" />
      </span>
      <div style={thumbInner}>
        <img
          alt="preview"
          src={file.preview}
          style={img}
          onLoad={() => {
            URL.revokeObjectURL(file.preview);
          }}
        />
      </div>
    </div>
  ));

  useEffect(() => {
    return () => files.forEach(file => URL.revokeObjectURL(file.preview));
  }, []);

  useEffect(() => {
    setFiles([]);
    props.setCommentFiles(prev => ({ ...prev, image: '' }));
  }, [props.reset]);

  return (
    <section className="dropzone-container container">
      <div {...getRootProps({ className: 'dropzone' })}>
        <input {...getInputProps()} />
        {!files.length ? (
          <div className="flex-center h-[112px] w-full flex-col gap-[5px] text-[#757575]">
            <Icon name={DocumentUpload} />
            <p className="text-txt-900 text-center text-[14px]">
              بکشید و رها کنید یا از <span className="text-brand-primary">رایانه</span> خود انتخاب
              کنید
            </p>
            <p className="text-txt-500 text-center text-[12px]">
              حداکثر ۴ عکس | حجم فایل حداکثر 2 مگابایت
            </p>
          </div>
        ) : (
          <aside style={thumbsContainer}>{thumbs}</aside>
        )}
      </div>
    </section>
  );
};
export default Dropzone;
