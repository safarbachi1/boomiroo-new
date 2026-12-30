'use client';

import Icon from '@/components/ui/icon';
import { CustomInput } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/shadcn/avatar';
import {
  ArrowLeftIcon,
  DocumentUpload,
  EditIcon,
  EmojiIcon,
  GalleryIcon,
  PaperClipIcon,
  TelegramIcon,
  TrashIcon,
  UserYellowFillIcon,
} from '@/icons';
import { deleteMessage, sendNewMessage } from '@/lib/server/actions/chat';
import { getToken } from '@/lib/server/actions/cookies';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { CustomDialog } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import Cropper from 'react-easy-crop';
import { getCroppedImg } from '../profileUser/ProfileUserAvatar';
import Image from 'next/image';
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from '@/components/ui/shadcn/context-menu';
import EmojiPicker from 'emoji-picker-react';
import { usePublicStore } from '@/app/store/publicStore';

function ProfileConversationChat({ chat, userType }) {
  const userInfo = usePublicStore(state => state.userInfo);
  const router = useRouter();
  const messagesEndRef = useRef(null);

  const [comment, setComment] = useState('');
  const [chatMessages, setChatMessages] = useState(chat?.messages || []);

  const [zoom, setZoom] = useState(1);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);

  const [openDialog, setOpenDialog] = useState(false);
  const [hasImage, setHasImage] = useState(false);
  const [imageSrc, setImageSrc] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const [selectedImage, setSelectedImage] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);

  const handleGoBack = () => {
    router.back();
  };

  const handleSelectImage = e => {
    const file = e.target.files?.[0];
    if (file) {
      const isJpeg = file.type === 'image/jpeg' || /\.jpe?g$/i.test(file.name || '');
      const isPng = file.type === 'image/png' || /\.png$/i.test(file.name || '');
      if (!isJpeg && !isPng) {
        toast.error('فقط فایل‌های PNG و JPEG مجاز هستند.');
        return;
      }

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
      const blob = await getCroppedImg(imageSrc, croppedAreaPixels, 'square');
      const file = new File([blob], 'file.jpg', { type: 'image/jpeg' });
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

  const submitNewMessage = async () => {
    if (!comment.trim() && !selectedImage) return;

    const tempMessage = {
      message: comment,
      user_type: userType,
      preview: previewImage || null,
      created_at: new Date().toISOString(),
      isTemp: true,
    };

    const formData = new FormData();
    formData.append('message', comment);
    if (selectedImage) {
      formData.append('file', selectedImage);
    }
    formData.append('user_type', userType);

    setOpenDialog(false);
    setShowEmojiPicker(false);
    setChatMessages(prev => [...prev, tempMessage]);
    setComment('');
    setSelectedImage('');
    setHasImage(false);
    setPreviewImage(null);

    const token = await getToken();
    const { sendMessageRes, sendMessageErr } = await sendNewMessage(token, chat?.id, formData);

    if (sendMessageRes) {
      setChatMessages(prev =>
        prev.map(message =>
          message.isTemp ? { ...sendMessageRes.data, user_type: userType } : message,
        ),
      );
    } else if (sendMessageErr) {
      toast.error('ارسال پیام با خطا مواجه شد');
    }
  };

  const handleDeleteMessage = async messageId => {
    setChatMessages(prev => prev.filter(item => item.id !== messageId));
    const token = await getToken();
    const { delMessageRes, delMessageErr } = await deleteMessage(token, chat?.id, messageId);
    if (delMessageRes) {
      toast.success('حذف پیام با موفقیت انجام شد');
    } else if (delMessageErr) {
      toast.error('حذف پیام با خطا مواجه شده است');
    }
  };

  const handleEmojiClick = emojiData => {
    setComment(prev => prev + emojiData.emoji);
  };

  const formatTime = dateStr => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    return () => {
      if (previewImage) {
        URL.revokeObjectURL(previewImage);
      }
    };
  }, [previewImage]);

  const canSend = (comment.trim()?.length > 0 && !selectedImage) || Boolean(selectedImage);

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-[20px] border border-slate-200/90 bg-white shadow-[0_10px_30px_-14px_rgba(15,23,42,0.1)]">
      {/* Header */}
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-white px-4 py-3.5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex-shrink-0">
            <Avatar className="flex-center !h-[46px] !w-[46px] border-2 border-teal-100">
              <AvatarImage src={chat?.counterpart?.avatar ?? ''} />
              <AvatarFallback>
                <div className="bg-secondary-tint-200 flex-center h-full w-full rounded-full">
                  <Icon name={UserYellowFillIcon} className="icon-secondary icon-15-24" />
                </div>
              </AvatarFallback>
            </Avatar>
            <span
              className={`absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white ${
                chat?.status === 'closed' ? 'bg-slate-400' : 'bg-emerald-500'
              }`}
            />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-slate-800 sm:text-[15px]">
              {chat?.counterpart?.full_name ?? 'پشتیبانی بومیرو'}
            </p>
            {chat?.topic_fa && (
              <span className="mt-1 inline-flex items-center rounded-full border border-teal-100 bg-teal-50/80 px-2.5 py-0.5 text-[11px] font-medium text-teal-700">
                {chat.topic_fa}
              </span>
            )}
          </div>
        </div>

        <button
          onClick={handleGoBack}
          className="flex-center cursor-pointer gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1.5 text-xs font-medium text-slate-600 transition-all hover:border-teal-200 hover:bg-teal-50 hover:text-teal-700"
        >
          <span>بازگشت</span>
          <Icon name={ArrowLeftIcon} className="icon-primary h-[16px] w-[16px]" />
        </button>
      </div>

      {/* Messages Body */}
      <div
        className={`flex h-[440px] flex-col gap-3.5 overflow-y-auto bg-slate-50/80 px-4 py-5 sm:h-[500px] sm:px-6 ${
          chatMessages?.length ? 'justify-start' : 'items-center justify-center'
        }`}
      >
        {chatMessages?.length ? (
          <>
            {chatMessages.map((message, index) => {
              const isMe = message.user_type === userType;
              return (
                <div
                  key={message?.id ?? index}
                  className={`flex w-full items-end gap-2.5 ${
                    isMe ? 'justify-start' : 'flex-row-reverse justify-end'
                  }`}
                >
                  <Avatar className="flex-center !h-[34px] !w-[34px] flex-shrink-0 border border-slate-200 bg-white">
                    <AvatarImage
                      src={isMe ? userInfo?.avatar_url : chat?.counterpart?.avatar_url}
                    />
                    <AvatarFallback>
                      <div className="bg-secondary-tint-200 flex-center h-full w-full rounded-full">
                        <Icon name={UserYellowFillIcon} className="icon-secondary h-4 w-4" />
                      </div>
                    </AvatarFallback>
                  </Avatar>

                  <ContextMenu>
                    <ContextMenuTrigger className="max-w-[78%] sm:max-w-[68%]">
                      <div
                        className={`overflow-hidden px-3.5 py-2.5 text-[13px] leading-relaxed transition-all ${
                          isMe
                            ? 'rounded-[18px] rounded-br-[4px] bg-gradient-to-br from-teal-600 to-teal-700 text-white shadow-[0_4px_14px_-4px_rgba(13,148,136,0.4)]'
                            : 'rounded-[18px] rounded-bl-[4px] border border-slate-200/80 bg-white text-slate-800 shadow-[0_2px_8px_-2px_rgba(15,23,42,0.05)]'
                        }`}
                      >
                        {message?.file_path || message?.preview ? (
                          <div className="mb-2 overflow-hidden rounded-xl">
                            <Image
                              width={240}
                              height={240}
                              src={message?.file_path ? `${message.file_path}` : message.preview}
                              className="h-auto max-h-[240px] w-full max-w-[240px] object-cover"
                              alt="attachment"
                            />
                          </div>
                        ) : null}

                        {message?.message && (
                          <p className="break-words whitespace-pre-wrap">{message.message}</p>
                        )}

                        {message?.created_at && (
                          <div
                            className={`mt-1.5 flex items-center justify-end text-[10px] ${
                              isMe ? 'text-teal-100' : 'text-slate-400'
                            }`}
                          >
                            {formatTime(message.created_at)}
                          </div>
                        )}
                      </div>
                    </ContextMenuTrigger>

                    {isMe && message?.id && (
                      <ContextMenuContent className="border-error-500 p-0">
                        <ContextMenuItem
                          onClick={() => handleDeleteMessage(message?.id)}
                          className="flex-center hover:!text-error-500 text-error-500 gap-[4px]"
                        >
                          حذف پیام
                          <Icon name={TrashIcon} className="icon-red h-[20px] w-[20px]" />
                        </ContextMenuItem>
                      </ContextMenuContent>
                    )}
                  </ContextMenu>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </>
        ) : (
          <div className="flex flex-col items-center justify-center text-center">
            <div className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <Icon name={TelegramIcon} className="h-7 w-7 opacity-70" />
            </div>
            <p className="text-sm font-medium text-slate-600">هنوز پیامی ثبت نشده است</p>
            <p className="mt-1 text-xs text-slate-400">پیام خود را در کادر پایین بنویسید</p>
          </div>
        )}
      </div>

      {/* Composer Footer */}
      <div className="border-t border-slate-100 bg-white px-3.5 py-3 sm:px-5">
        <div className="flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1.5 transition-all focus-within:border-teal-500 focus-within:bg-white focus-within:ring-2 focus-within:ring-teal-500/15">
          {/* Attachment Dialog */}
          <CustomDialog
            open={openDialog}
            setOpen={setOpenDialog}
            headerIcon={GalleryIcon}
            hasCloseIcon={false}
            dialogClassName="lg:!min-w-[680px]"
            dialogTrigger={
              <button
                type="button"
                className="flex-center h-9 w-9 cursor-pointer rounded-full text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-teal-700"
                title="پیوست تصویر"
              >
                <Icon name={PaperClipIcon} className="h-[20px] w-[20px]" />
              </button>
            }
          >
            <div className="flex-center my-8 w-full flex-col gap-4 sm:px-8">
              <p>فایل مورد نظر خود را انتخاب نمایید</p>
              {!hasImage && imageSrc ? (
                <div className="relative h-[260px] w-full bg-black lg:h-[320px]">
                  <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    aspect={1}
                    showGrid={false}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onCropComplete={onCropComplete}
                  />
                </div>
              ) : selectedImage ? (
                <Image
                  src={previewImage}
                  width={164}
                  height={164}
                  className="border-txt-200 h-[164px] w-[164px] rounded-xl border object-cover"
                  alt="preview"
                />
              ) : (
                <div className="flex-center border-txt-200 h-[164px] w-[164px] rounded-xl border">
                  <Icon name={GalleryIcon} lg />
                </div>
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
                    <span>{hasImage ? 'ویرایش فایل' : 'انتخاب فایل'}</span>
                  </label>
                )}
                <input
                  type="file"
                  id="myFile"
                  className="profile-avatar-uploader"
                  onChange={handleSelectImage}
                />
              </div>
              {selectedImage && (
                <div className="flex w-full items-center gap-[8px]">
                  <CustomInput
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    containerClassName="border hover:shadow-none"
                    inputClassName="!placeholder-txt-200"
                    placeholder={'پیام...'}
                  />
                  <div className="relative">
                    <Icon
                      name={EmojiIcon}
                      onClick={() => setShowEmojiPicker(prev => !prev)}
                      className="h-[24px] w-[24px] cursor-pointer"
                    />
                    {showEmojiPicker && (
                      <div className="absolute bottom-10 !left-0 z-30">
                        <EmojiPicker
                          className="custom-emoji-picker !h-[240px] !w-[280px] sm:!w-[360px]"
                          searchDisabled={true}
                          onEmojiClick={handleEmojiClick}
                          previewConfig={{
                            showPreview: false,
                          }}
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedImage && (
                <Button
                  onClick={submitNewMessage}
                  className={`!h-10 !w-full lg:!h-12 ${
                    imageSrc ? 'cursor-not-allowed opacity-40' : ''
                  }`}
                >
                  ارسال
                </Button>
              )}
            </div>
          </CustomDialog>

          {/* Emoji Picker */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowEmojiPicker(prev => !prev)}
              className="flex-center h-9 w-9 cursor-pointer rounded-full text-slate-500 transition-colors hover:bg-slate-200/70 hover:text-teal-700"
              title="ایموجی"
            >
              <Icon name={EmojiIcon} className="h-[20px] w-[20px]" />
            </button>
            {showEmojiPicker && (
              <div className="absolute right-0 bottom-12 z-30">
                <EmojiPicker
                  className="custom-emoji-picker !h-[260px] !w-[280px] sm:!w-[340px]"
                  searchDisabled={true}
                  onEmojiClick={handleEmojiClick}
                  previewConfig={{
                    showPreview: false,
                  }}
                />
              </div>
            )}
          </div>

          {/* Text Input */}
          <CustomInput
            value={!selectedImage ? comment : ''}
            onKeyDown={e => {
              if (e.code === 'Enter') {
                e.preventDefault();
                submitNewMessage();
              }
            }}
            onChange={e => setComment(e.target.value)}
            containerClassName="border-none !bg-transparent hover:shadow-none flex-1"
            inputClassName="!placeholder-slate-400 !text-sm !bg-transparent"
            placeholder={'پیام خود را بنویسید...'}
          />

          {/* Send Button */}
          <button
            type="button"
            onClick={canSend ? submitNewMessage : undefined}
            disabled={!canSend}
            className={`flex-center h-9 w-9 flex-shrink-0 rounded-full transition-all duration-200 ${
              canSend
                ? 'cursor-pointer bg-gradient-to-br from-teal-600 to-teal-700 shadow-sm hover:scale-105 hover:shadow-md'
                : 'cursor-not-allowed bg-slate-200 opacity-60'
            }`}
            title="ارسال پیام"
          >
            <Icon name={TelegramIcon} className="h-[20px] w-[20px]" />
          </button>
        </div>
      </div>
    </div>
  );
}

export default ProfileConversationChat;
