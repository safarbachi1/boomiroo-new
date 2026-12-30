'use client';

import { getActiveRole, getToken } from '@/lib/server/actions/cookies';
import { getUserComments } from '@/lib/server/actions/profile';
import { SectionBox } from '@/components/ui/box';
import { Button } from '@/components/ui/button';
import { CustomDialog } from '@/components/ui/dialog';
import Icon from '@/components/ui/icon';
import { SpinLoading } from '@/components/ui/loading';
import {
  ProfileHostCommentsSkeleton,
  ProfileUserCommentsSkeleton,
} from '@/components/ui/loading/skeleton';
import { CustomPagination } from '@/components/ui/pagination';
import { CustomSelect } from '@/components/ui/select';
import { Dialog } from '@/components/ui/shadcn/dialog';
import { Popover } from '@/components/ui/shadcn/popover';
import { SelectItem } from '@/components/ui/shadcn/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/shadcn/tabs';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import {
  CheckIconV2,
  CloseIcon,
  CommentsIconV2,
  ElementBlocks,
  ReplyIcon,
  WaitIcon,
} from '@/icons';
import moment from 'jalali-moment';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { updateUserCommentStatus } from '@/lib/server/actions/profileHost';
import { usePublicStore } from '@/app/store/publicStore';
import Image from 'next/image';

const tabs = [
  {
    name: 'همه نظرات',
    icon: '',
    value: 'all',
  },
  {
    name: 'نظرات تایید شده',
    icon: CheckIconV2,
    value: 'approved',
  },
  {
    name: 'در انتظار تایید',
    icon: WaitIcon,
    value: 'pending',
  },
];

function ProfileComments({ initialComments, isInHostProfile }) {
  console.log('initialComments :', initialComments);

  const activeRole = usePublicStore(state => state.activeRole);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();
  const initialTab = searchParams.get('tab') || 'all';
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');

  const [activeTab, setActiveTab] = useState(initialTab);
  const [isLoading, setIsLoading] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [openConfirm, setOpenConfirm] = useState(false);
  const [openIngnore, setOpenIgnore] = useState(false);
  const [answerDialogOpen, setAnswerDialogOpen] = useState(false);
  const [reply, setReply] = useState('');

  const allCommentsPage = activeTab === 'all' ? searchParams.get('page') || 1 : 1;
  const approvedCommentsPage = activeTab === 'approved' ? searchParams.get('page') || 1 : 1;
  const pendingCommentsPage = activeTab === 'pending' ? searchParams.get('page') || 1 : 1;

  // Make initial states
  const buildInitialState = (tabValue, page, initialData) => {
    return {
      [1]: initialTab === tabValue && page !== 1 ? initialData : undefined,
      [page]: initialData,
    };
  };

  // Data and page states
  const [allComments, setAllComments] = useState(
    buildInitialState('all', allCommentsPage, initialComments?.all_reviews?.data),
  );
  const [approvedComments, setApprovedComments] = useState(
    buildInitialState('approved', approvedCommentsPage, initialComments?.approved_reviews?.data),
  );
  const [pendingComments, setPendingComments] = useState(
    buildInitialState('pending', pendingCommentsPage, initialComments?.pending_reviews?.data),
  );
  const [allCommentsMeta, setAllCommentsMeta] = useState(
    buildInitialState('all', allCommentsPage, initialComments?.all_reviews?.meta),
  );
  const [approvedCommentsMeta, setApprovedCommentsMeta] = useState(
    buildInitialState('approved', approvedCommentsPage, initialComments?.approved_reviews?.meta),
  );
  const [pendingCommentsMeta, setPendingCommentsMeta] = useState(
    buildInitialState('pending', pendingCommentsPage, initialComments?.pending_reviews?.meta),
  );

  // Refs
  const isTabChanged = useRef(false);
  const visitedAllCommentsPages = useRef(new Set(initialTab === 'all' ? [allCommentsPage] : []));
  const visitedApprovedCommentsPages = useRef(
    new Set(initialTab === 'approved' ? [approvedCommentsPage] : []),
  );
  const visitedPendingCommentsPages = useRef(
    new Set(initialTab === 'pending' ? [pendingCommentsPage] : []),
  );

  const changeTab = tabValue => {
    setActiveTab(tabValue);
    isTabChanged.current = true;

    const params = new URLSearchParams(searchParams.toString());
    params.delete('page');
    router.replace(`${pathname}?tab=${tabValue}`);
  };

  const fetchComments = async (allPage, approvedPage, pendingPage) => {
    // Avoid re-fetch if exists
    if (
      allComments[allCommentsPage] &&
      approvedComments[approvedCommentsPage] &&
      pendingComments[pendingCommentsPage]
    ) {
      if (!allCommentsPage || visitedAllCommentsPages.current.has(allCommentsPage)) return;
      if (!approvedCommentsPage || visitedApprovedCommentsPages.current.has(approvedCommentsPage))
        return;
      if (!pendingCommentsPage || visitedPendingCommentsPages.current.has(pendingCommentsPage))
        return;
    }

    const token = await getToken();
    setIsLoading(true);
    const { commentRes, commentErr } = await getUserComments(
      token,
      isInHostProfile ? 'boombaan' : 'passenger',
      allPage,
      approvedPage,
      pendingPage,
    );
    if (commentRes) {
      if (activeTab === 'all' && Number(allPage) <= commentRes?.all_reviews?.meta.total) {
        visitedAllCommentsPages.current.add(allPage);
      } else if (
        activeTab === 'approved' &&
        Number(approvedPage) <= commentRes?.approved_reviews?.meta.total
      ) {
        visitedApprovedCommentsPages.current.add(approvedPage);
      } else if (
        activeTab === 'pending' &&
        Number(pendingPage) <= commentRes?.pending_reviews?.meta.total
      ) {
        visitedPendingCommentsPages.current.add(pendingPage);
      }
      setAllComments(prev => ({
        ...prev,
        [allCommentsPage]: commentRes?.all_reviews?.data,
      }));
      setAllCommentsMeta(prev => ({
        ...prev,
        [allCommentsPage]: commentRes?.all_reviews?.meta,
      }));
      setApprovedComments(prev => ({
        ...prev,
        [approvedCommentsPage]: commentRes?.approved_reviews?.data,
      }));
      setApprovedCommentsMeta(prev => ({
        ...prev,
        [approvedCommentsPage]: commentRes?.approved_reviews?.meta,
      }));
      setPendingComments(prev => ({
        ...prev,
        [pendingCommentsPage]: commentRes?.pending_reviews?.data,
      }));
      setPendingCommentsMeta(prev => ({
        ...prev,
        [pendingCommentsPage]: commentRes?.pending_reviews?.meta,
      }));
    } else if (commentErr) {
      toast.error('خطا در نمایش نظرات!');
    }
    setIsLoading(false);
  };

  // Approve comment
  const handleUpdateCommentStatus = async (id, bodyData) => {
    const token = await getToken();
    setIsUpdating(true);
    const { updateRes, updateErr } = await updateUserCommentStatus(token, id, bodyData, activeRole);
    if (updateRes) {
      toast.success('بروزرسانی نظر با موفقیت انجام شد');
      // Reload the page to show updated status
      setTimeout(() => {
        window.location.reload();
      }, 800);
    } else if (updateErr) {
      console.log('updateErr :', updateErr);
      toast.error('مشکلی در بروزرسانی وضعیت نظر پیش آمده');
    }
    setIsUpdating(false);
    setOpenConfirm(false);
    setOpenIgnore(false);
    setAnswerDialogOpen(false);
    setReply('');
  };

  // To fetch first pages when reload on (pages > 1)
  useEffect(() => {
    const fetchData = async () => {
      // Avoid fetch when tab changes
      if (isTabChanged.current) {
        isTabChanged.current = false;
        return;
      }

      // All comments
      if (
        activeTab === 'all' &&
        (!allComments[allCommentsPage] || !visitedAllCommentsPages.current.has(allCommentsPage))
      ) {
        await fetchComments(allCommentsPage, 1, 1);
        return;
      }

      // Approved comments
      if (
        activeTab === 'approved' &&
        (!approvedComments[approvedCommentsPage] ||
          !visitedApprovedCommentsPages.current.has(approvedCommentsPage))
      ) {
        await fetchComments(1, approvedCommentsPage, 1);
        return;
      }

      // Accommodations
      if (
        activeTab === 'pending' &&
        (!pendingComments[pendingCommentsPage] ||
          !visitedPendingCommentsPages.current.has(pendingCommentsPage))
      ) {
        await fetchComments(1, 1, pendingCommentsPage);
        return;
      }
    };

    fetchData();
  }, [activeTab, allCommentsPage, approvedCommentsPage, pendingCommentsPage]);

  if (isLoading) {
    return isInHostProfile ? <ProfileHostCommentsSkeleton /> : <ProfileUserCommentsSkeleton />;
  }

  return (
    <SectionBox
      title="نظرات"
      titleIcon={CommentsIconV2}
      variant="profile"
      isInHostProfile={isInHostProfile}
    >
      <div className="mt-4 px-1 lg:px-[20px]">
        <Tabs
          dir="rtl"
          value={activeTab}
          onValueChange={changeTab}
          className={`rounded-[12px] border border-[#D3DBE0] p-[16px] md:border-none md:p-0 ${!isInHostProfile ? 'bg-white' : ''}`}
        >
          {isLargeScreen ? (
            <TabsList className="hidden w-full !items-center !justify-start gap-1 rounded-[12px] bg-transparent md:!flex lg:gap-4">
              {tabs.map((tab, index) => (
                <TabsTrigger
                  key={index}
                  value={tab.value}
                  className={`flex-center h-9 !flex-initial cursor-pointer gap-1 rounded-[8px] border px-1 text-xs md:gap-2 md:text-sm lg:px-4 lg:text-base ${activeTab === tab.value ? (isInHostProfile ? 'border-brand-primary text-brand-primary !bg-transparent' : 'border-[#194BF0] bg-red-500 text-[#194BF0]') : 'border-[#C2C2C2] text-[#9A9A9A]'}`}
                >
                  {tab.icon ? (
                    <Icon
                      name={tab.icon}
                      className={`${activeTab === tab.value ? (isInHostProfile ? 'icon-primary' : 'icon-blue') : ''}`}
                      sm
                    />
                  ) : null}
                  <span>{tab.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>
          ) : (
            <CustomSelect
              selectClassName="flex md:!hidden !w-[50%] !h-[36px] !text-[14px] data-[placeholder]:!text-[14px]"
              variant="base"
              triggerIcon={<Icon name={ElementBlocks} className="h-[24px] w-[24px]" />}
              value={activeTab || 'all'}
              onValueChange={setActiveTab}
              items={tabs.map(tab => (
                <SelectItem key={tab?.value} value={tab?.value}>
                  {tab.name}
                </SelectItem>
              ))}
            />
          )}

          <TabsContent value="all" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            {allComments[allCommentsPage]?.length ? (
              allComments[allCommentsPage]?.map(comment => (
                <div
                  key={comment?.id}
                  className="bg-back-50 md:!border-b-back-200 flex flex-col rounded-[8px] border border-[#E0E6F2] px-[16px] py-[16px] md:rounded-none md:border-t-0 md:border-r-0 md:border-l-0 md:bg-transparent md:px-[4px] md:py-6 md:last:border-b-0"
                >
                  <p className="font-[600]">{comment?.reviewable?.title ?? 'عنوان نامشخص'}</p>
                  {Array.isArray(comment?.images) && comment.images.length > 0 ? (
                    <div className="mt-[12px] w-full">
                      <div className="grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:grid-cols-4">
                        {comment.images.map((image, index) => (
                          <div
                            key={index}
                            className="group relative aspect-square overflow-hidden rounded-[8px] border border-[#E0E6F2] bg-gray-100 transition-colors duration-200 hover:border-[#C1C9D6]"
                          >
                            <Image
                              src={image?.url || image}
                              alt={image?.alt || `تصویر ${index + 1}`}
                              fill
                              className="object-cover transition-transform duration-200 group-hover:scale-105"
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            />
                            <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/10" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="mt-[8px] flex flex-col-reverse md:mt-[16px] md:flex-col">
                    <div className="flex flex-col gap-[16px] md:justify-between md:gap-0">
                      <div className="mt-[16px] flex flex-col gap-[16px] rounded-[8px] bg-white p-[8px] md:mt-0 md:justify-between md:rounded-none md:bg-transparent md:p-0">
                        <p className="text-sm text-[#5E5E5E]">{comment?.message}</p>
                        {comment?.admin_reply &&
                        comment?.admin_reply.trim() !== '' &&
                        comment?.is_approved ? (
                          <div className="flex-start gap-[4px]">
                            <Icon name={ReplyIcon} className="icon-black h-[16px] w-[16px]" />
                            <p className="text-xs text-[#5E5E5E]">پاسخ: {comment?.admin_reply}</p>
                          </div>
                        ) : null}
                      </div>
                      {/* Comment actions */}
                      {isInHostProfile && comment?.is_pending ? (
                        <div className="flex-end gap-3">
                          <>
                            <CustomDialog
                              open={openConfirm}
                              setOpen={setOpenConfirm}
                              headerIcon={CheckIconV2}
                              hasCloseIcon={false}
                              dialogClassName="lg:!min-w-[680px] !px-4"
                              dialogTrigger={
                                <button className="text-success-500 hover:text-success-400 cursor-pointer text-xs font-[500] transition-all duration-100">
                                  تایید نظر
                                </button>
                              }
                            >
                              <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
                                <p className="text-sm font-[600] md:text-base">
                                  آیا از تایید نظر مطمئن هستید؟
                                </p>
                                <Textarea
                                  value={reply}
                                  onChange={e => setReply(e.target.value)}
                                  placeholder="پاسخ شما... (اختیاری)"
                                  className="bg-back-100 min-h-[220px] rounded-[8px] !border-none !outline-none"
                                />
                                <div className="flex-center gap-1 md:gap-4">
                                  <Button
                                    variant="outlined"
                                    onClick={() => setOpenConfirm(false)}
                                    className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                  >
                                    انصراف
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      handleUpdateCommentStatus(comment.id, {
                                        status: 'approved',
                                        admin_reply: reply,
                                      })
                                    }
                                    className="bg-brand-primary !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                  >
                                    {!isUpdating ? (
                                      'تایید نظر'
                                    ) : (
                                      <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </CustomDialog>
                            <CustomDialog
                              open={openIngnore}
                              setOpen={setOpenIgnore}
                              headerIcon={CloseIcon}
                              hasCloseIcon={false}
                              dialogClassName="lg:!min-w-[680px] !px-4"
                              dialogTrigger={
                                <button className="text-error-500 hover:text-error-400 cursor-pointer text-xs font-[500] transition-all duration-100">
                                  رد نظر
                                </button>
                              }
                            >
                              <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
                                <p className="text-sm font-[600] md:text-base">
                                  آیا از رد نظر مطمئن هستید؟
                                </p>
                                <div className="flex-center gap-1 md:gap-4">
                                  <Button
                                    variant="outlined"
                                    className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                    onClick={() => setOpenIgnore(false)}
                                  >
                                    انصراف
                                  </Button>
                                  <Button
                                    onClick={() =>
                                      handleUpdateCommentStatus(comment.id, {
                                        status: 'rejected',
                                        admin_reply: '',
                                      })
                                    }
                                    className="bg-error-500 hover:bg-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                  >
                                    {!isUpdating ? (
                                      'رد نظر'
                                    ) : (
                                      <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                                    )}
                                  </Button>
                                </div>
                              </div>
                            </CustomDialog>
                          </>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex-between md:mt-[6px]">
                      <div className="flex-start gap-[4px] md:gap-[8px]">
                        <Icon
                          name={comment?.is_approved ? CheckIconV2 : WaitIcon}
                          className={`h-[16px] w-[16px] md:h-[24px] md:w-[24px] ${comment?.is_approved ? 'icon-success' : comment.is_rejected ? 'icon-red' : 'icon-secondary'}`}
                        />
                        <span
                          className={`text-xs md:text-sm ${comment?.is_approved ? 'text-success-500' : comment.is_rejected ? 'text-error-500' : 'text-brand-secondary'}`}
                        >
                          {comment?.is_approved && 'تایید شده'}
                          {comment?.is_rejected && 'رد شده'}
                          {comment?.is_pending && 'در انتظار تایید'}
                        </span>
                      </div>
                      <span className="text-xs text-[#5E5E5E]">
                        {moment(comment?.created_at, 'YYYY-MM-DD')
                          .locale('fa')
                          .format('jD jMMMM jYYYY')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                هیچ نظری یافت نشد!
              </p>
            )}
            {!isLoading ? <CustomPagination pages={allCommentsMeta[allCommentsPage]} /> : null}
          </TabsContent>

          <TabsContent value="approved" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            {approvedComments[approvedCommentsPage]?.length ? (
              approvedComments[approvedCommentsPage]?.map(comment => (
                <div
                  key={comment?.id}
                  className="bg-back-50 md:!border-b-back-200 flex flex-col rounded-[8px] border border-[#E0E6F2] px-[16px] py-[16px] md:rounded-none md:border-t-0 md:border-r-0 md:border-l-0 md:bg-transparent md:px-[4px] md:py-6 md:last:border-b-0"
                >
                  <p className="font-[600]">{comment?.reviewable?.title ?? 'عنوان نامشخص'}</p>
                  {Array.isArray(comment?.images) && comment.images.length > 0 ? (
                    <div className="mt-[12px] w-full">
                      <div className="grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:grid-cols-4">
                        {comment.images.map((image, index) => (
                          <div
                            key={index}
                            className="group relative aspect-square overflow-hidden rounded-[8px] border border-[#E0E6F2] bg-gray-100 transition-colors duration-200 hover:border-[#C1C9D6]"
                          >
                            <Image
                              src={image?.url || image}
                              alt={image?.alt || `تصویر ${index + 1}`}
                              fill
                              className="object-cover transition-transform duration-200 group-hover:scale-105"
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            />
                            <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/10" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="mt-[8px] flex flex-col-reverse md:mt-[16px] md:flex-col">
                    <div className="mt-[16px] flex flex-col gap-[16px] rounded-[8px] bg-white p-[8px] md:mt-0 md:justify-between md:rounded-none md:bg-transparent md:p-0">
                      <p className="text-sm text-[#5E5E5E]">{comment?.message}</p>
                      {comment?.admin_reply && comment?.admin_reply.trim() !== '' ? (
                        <div className="flex-start gap-[4px]">
                          <Icon name={ReplyIcon} className="icon-black h-[16px] w-[16px]" />
                          <p className="text-xs text-[#5E5E5E]">پاسخ: {comment?.admin_reply}</p>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex-between md:mt-[6px]">
                      <div className="flex-start gap-[4px] md:gap-[8px]">
                        <Icon
                          name={comment?.is_approved ? CheckIconV2 : WaitIcon}
                          className={`h-[16px] w-[16px] md:h-[24px] md:w-[24px] ${comment?.is_approved ? 'icon-success' : comment.is_rejected ? 'icon-red' : 'icon-secondary'}`}
                        />
                        <span
                          className={`text-xs md:text-sm ${comment?.is_approved ? 'text-success-500' : 'text-brand-secondary'}`}
                        >
                          {comment?.is_approved ? 'تایید شده' : 'در انتظار تایید'}
                        </span>
                      </div>
                      <span className="text-xs text-[#5E5E5E]">
                        {moment(comment?.created_at, 'YYYY-MM-DD')
                          .locale('fa')
                          .format('jD jMMMM jYYYY')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                هیچ نظری یافت نشد!
              </p>
            )}
            {!isLoading ? (
              <CustomPagination pages={approvedCommentsMeta[approvedCommentsPage]} />
            ) : null}
          </TabsContent>

          <TabsContent value="pending" className="mt-2 flex flex-col gap-[16px] md:mt-0 md:gap-0">
            {pendingComments[pendingCommentsPage]?.length ? (
              pendingComments[pendingCommentsPage]?.map(comment => (
                <div
                  key={comment?.id}
                  className="bg-back-50 md:!border-b-back-200 flex flex-col rounded-[8px] border border-[#E0E6F2] px-[16px] py-[16px] md:rounded-none md:border-t-0 md:border-r-0 md:border-l-0 md:bg-transparent md:px-[4px] md:py-6 md:last:border-b-0"
                >
                  <p className="font-[600]">{comment?.reviewable?.title ?? 'عنوان نامشخص'}</p>
                  {Array.isArray(comment?.images) && comment.images.length > 0 ? (
                    <div className="mt-[12px] w-full">
                      <div className="grid grid-cols-2 gap-[8px] sm:grid-cols-3 lg:grid-cols-4">
                        {comment.images.map((image, index) => (
                          <div
                            key={index}
                            className="group relative aspect-square overflow-hidden rounded-[8px] border border-[#E0E6F2] bg-gray-100 transition-colors duration-200 hover:border-[#C1C9D6]"
                          >
                            <Image
                              src={image?.url || image}
                              alt={image?.alt || `تصویر ${index + 1}`}
                              fill
                              className="object-cover transition-transform duration-200 group-hover:scale-105"
                              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            />
                            <div className="absolute inset-0 bg-black/0 transition-colors duration-200 group-hover:bg-black/10" />
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : null}
                  <div className="mt-[8px] flex flex-col-reverse md:mt-[16px] md:flex-col">
                    <div className="flex flex-col gap-[16px] md:justify-between md:gap-0">
                      <p className="mt-[16px] rounded-[8px] bg-white p-[8px] text-sm text-[#5E5E5E] md:mt-0 md:rounded-none md:bg-transparent md:p-0">
                        {comment?.message}
                      </p>
                      {/* Comment actions */}
                      {isInHostProfile && comment?.is_pending ? (
                        <div className="flex-end gap-3">
                          <CustomDialog
                            open={openConfirm}
                            setOpen={setOpenConfirm}
                            headerIcon={CheckIconV2}
                            hasCloseIcon={false}
                            dialogClassName="lg:!min-w-[680px] !px-4"
                            dialogTrigger={
                              <button className="text-success-500 hover:text-success-400 cursor-pointer text-xs font-[500] transition-all duration-100">
                                تایید نظر
                              </button>
                            }
                          >
                            <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
                              <p className="text-sm font-[600] md:text-base">
                                آیا از تایید نظر مطمئن هستید؟
                              </p>
                              <div className="flex-center gap-1 md:gap-4">
                                <Button
                                  variant="outlined"
                                  className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                  onClick={() => setOpenConfirm(false)}
                                >
                                  انصراف
                                </Button>
                                <Button
                                  onClick={() =>
                                    handleUpdateCommentStatus(comment.id, {
                                      status: 'approved',
                                      admin_reply: reply,
                                    })
                                  }
                                  className="bg-brand-primary !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                >
                                  {!isUpdating ? (
                                    'تایید نظر'
                                  ) : (
                                    <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </CustomDialog>
                          <CustomDialog
                            open={openIngnore}
                            setOpen={setOpenIgnore}
                            headerIcon={CloseIcon}
                            hasCloseIcon={false}
                            dialogClassName="lg:!min-w-[680px] !px-4"
                            dialogTrigger={
                              <button className="text-error-500 hover:text-error-400 cursor-pointer text-xs font-[500] transition-all duration-100">
                                رد نظر
                              </button>
                            }
                          >
                            <div className="flex-center my-4 flex-col gap-4 md:my-6 md:gap-6">
                              <p className="text-sm font-[600] md:text-base">
                                آیا از رد نظر مطمئن هستید؟
                              </p>
                              <div className="flex-center gap-1 md:gap-4">
                                <Button
                                  variant="outlined"
                                  className="border-error-500 text-error-500 hover:text-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                  onClick={() => setOpenIgnore(false)}
                                >
                                  انصراف
                                </Button>
                                <Button
                                  onClick={() =>
                                    handleUpdateCommentStatus(comment.id, {
                                      status: 'rejected',
                                      admin_reply: '',
                                    })
                                  }
                                  className="bg-error-500 hover:bg-error-400 !h-9 !w-[120px] md:!h-12 md:!w-[139px]"
                                >
                                  {!isUpdating ? (
                                    'رد نظر'
                                  ) : (
                                    <SpinLoading className="!h-[20px] !w-[20px] border-3 border-white md:!h-[28px] md:w-[28px] lg:!h-[32px] lg:!w-[32px]" />
                                  )}
                                </Button>
                              </div>
                            </div>
                          </CustomDialog>
                        </div>
                      ) : null}
                    </div>
                    <div className="flex-between md:mt-[6px]">
                      <div className="flex-start gap-[4px] md:gap-[8px]">
                        <Icon
                          name={comment?.is_approved ? CheckIconV2 : WaitIcon}
                          className={`h-[16px] w-[16px] md:h-[24px] md:w-[24px] ${comment?.is_approved ? 'icon-success' : comment.is_rejected ? 'icon-red' : 'icon-secondary'}`}
                        />
                        <span
                          className={`text-xs md:text-sm ${comment?.is_approved ? 'text-success-500' : comment.is_rejected ? 'text-error-500' : 'text-brand-secondary'}`}
                        >
                          {comment?.is_approved && 'تایید شده'}
                          {comment?.is_rejected && 'رد شده'}
                          {comment?.is_pending && 'در انتظار تایید'}
                        </span>
                      </div>
                      <span className="text-xs text-[#5E5E5E]">
                        {moment(comment?.created_at, 'YYYY-MM-DD')
                          .locale('fa')
                          .format('jD jMMMM jYYYY')}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <p className="my-10 w-full text-center text-sm md:my-6 md:text-base">
                هیچ نظری یافت نشد!
              </p>
            )}
            {!isLoading ? (
              <CustomPagination pages={pendingCommentsMeta[pendingCommentsPage]} />
            ) : null}
          </TabsContent>
        </Tabs>
      </div>
    </SectionBox>
  );
}

export default ProfileComments;
