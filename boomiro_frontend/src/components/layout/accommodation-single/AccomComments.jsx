'use client';

import { SectionBox } from '@/components/ui/box';
import CommentCard from '@/components/ui/card/CommentCard';
import { Dropzone } from '@/components/ui/dropzone';
import Icon from '@/components/ui/icon';
import { CustomPagination } from '@/components/ui/pagination';
import { Rating } from '@/components/ui/rating';
import { Checkbox } from '@/components/ui/shadcn/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/shadcn/dialog';
import { Slider } from '@/components/ui/shadcn/slider';
import { Textarea } from '@/components/ui/shadcn/textarea';
import { ArrowLeftIcon, CloseCircleIcon, CommentsIcon, GalleryIcon } from '@/icons';
import { useEffect, useState, useTransition } from 'react';
import toast from 'react-hot-toast';
import http from '@/app/api/axiosInstance';
import { getToken } from '@/lib/server/actions/cookies';
import { usePublicStore } from '@/app/store/publicStore';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { DotsLoading, SpinLoading } from '@/components/ui/loading';
import { fetchComments, submitComment } from '@/lib/server/actions/comments';

function AccomComments({ initialComments }) {
  console.log('intial Comments :', initialComments);

  const params = useParams();
  const searchParams = useSearchParams();
  const page = searchParams.get('page');
  const { id } = params;
  const [isPending, startTransition] = useTransition();
  const [openDialog, setOpenDialog] = useState(false);
  const [resetDropzone, setResetDropzone] = useState(false);
  const [files, setFiles] = useState({});
  const [rating, setRating] = useState(3);
  const [communicationRange, setCommunicationRange] = useState([1]);
  const [accuracyRange, setAccuracyRange] = useState([1]);
  const [cleanlinessRange, setCleanlinesRange] = useState([1]);
  const [valueRange, setValueRange] = useState([1]);
  const [comments, setComments] = useState(initialComments);
  const [comment, setComment] = useState('');
  const [pagination, setPagination] = useState([]);
  const [unknownCommenter, setUnknownCommenter] = useState(false);
  const [loading, setLoading] = useState(false);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const setShowLogin = usePublicStore(state => state.setShowLogin);

  const fields = [
    {
      title: 'صحت مطالب',
      description: 'میزان درستی مطالب درج شده در مشخصات اقامتگاه',
      state: accuracyRange,
      setState: setAccuracyRange,
    },
    {
      title: 'شیوه برخورد میزبان',
      description: 'میهمان نوازی و نوع برخورد میزبان با میهمان',
      state: communicationRange,
      setState: setCommunicationRange,
    },
    {
      title: 'پاکیزگی اقامتگاه',
      description: 'میزان پاکیزگی و نظافت اقامتگاه',
      state: cleanlinessRange,
      setState: setCleanlinesRange,
    },
    {
      title: 'مکان اقامتگاه',
      description: 'موقعیت مکانی اقامتگاه از نظر دسترس پذیر بودن و غیره',
      state: valueRange,
      setState: setValueRange,
    },
  ];

  const handleSendComment = async () => {
    if (comment.trim() === '') {
      toast.error('لطفا متن نظر خود را وارد کنید!');
      return;
    }
    if (!valueRange[0] || !cleanlinessRange[0] || !accuracyRange[0] || !communicationRange[0]) {
      toast.error('برای ثبت نظر، لطفاً به همه بخش‌ها امتیاز بدهید.');
      return;
    }

    const token = await getToken();
    if (!unknownCommenter) {
      if (!token) {
        toast.error('لطفا ابتدا وارد حساب کاربری خود شوید!');
        setShowLogin(true);
        return;
      }
    }

    setLoading(true);
    const formData = new FormData();
    formData.append('type', 'accommodations');
    formData.append('id', params.id);
    formData.append('message', comment);
    formData.append('accuracy', accuracyRange[0]);
    formData.append('cleanliness', cleanlinessRange[0]);
    formData.append('communication', communicationRange[0]);
    formData.append('value', valueRange[0]);
    formData.append('overall_rating', rating);
    formData.append('is_anonymous', unknownCommenter);
    files?.images?.forEach?.(file => {
      formData.append('images[]', file);
    });

    console.log('is anonymous: ', unknownCommenter);

    const { submitRes, submitErr } = await submitComment(formData, unknownCommenter ? '' : token);

    if (submitRes.ok) {
      toast.success('نظر شما با موفقیت ثبت شد. نظر شما در انتظار تایید مدیر سایت میباشد.');
      setComment('');
      setCommunicationRange([1]);
      setAccuracyRange([1]);
      setValueRange([1]);
      setCleanlinesRange([1]);
      setFiles({});
      setRating(3);

      setOpenDialog(false);
    } else if (submitErr) {
      toast.error('در برقراری ارتباط با سرور با مشکل مواجه شدیم!');
    }
    setLoading(false);
  };

  useEffect(() => {
    setComments(initialComments?.data);
    setPagination(initialComments?.meta);
    setIsInitialLoad(false); // بارگذاری اولیه تمام شد
  }, [initialComments]);

  useEffect(() => {
    // فقط اگر بارگذاری اولیه تمام شده باشد، دیتا را fetch کن
    if (!isInitialLoad) {
      setPaginationLoading(true);
      startTransition(async () => {
        const currentPage = page || '1'; // اگر page null باشد، از صفحه 1 استفاده کن
        const { commentsRes } = await fetchComments('accommodations', id, currentPage);
        setComments(commentsRes.data);
        setPagination(commentsRes.meta);
        setPaginationLoading(false);
      });
    }
  }, [page, id, isInitialLoad]);

  return (
    <SectionBox
      id="accom-comments"
      title="نظرات"
      className="mt-[24px]"
      contentClassName="flex-center flex-col gap-[10px] p-[20px]"
    >
      <div className="flex-center w-full flex-col gap-[10px]" id="accommodations-comments">
        {isPending || paginationLoading ? (
          <DotsLoading />
        ) : comments?.length ? (
          comments?.map((comment, index) => {
            console.log('Comments :', comment);

            return (
              <CommentCard
                reply={comment?.admin_reply}
                comment={comment?.message}
                username={comment?.passenger?.full_name}
                rating={comment?.overall_rating}
                images={comment?.images}
                avatar={comment?.passenger?.avatar}
                key={index}
              />
            );
          })
        ) : (
          <p className="text-txt-500 flex-center text-center text-[14px]">
            نظری برای این اقامتگاه ثبت نشده است!
          </p>
        )}
      </div>
      <div
        className={`${comments?.length ? 'flex-center self-center' : 'flex-start self-start'} w-full`}
      >
        <div className={`${comments?.length ? 'flex-center' : 'flex-start'} relative w-full`}>
          <Dialog open={openDialog} onOpenChange={setOpenDialog}>
            <DialogTrigger asChild>
              <button className="flex-center bg-brand-primary mt-[10px] h-[32px] w-full max-w-[120px] cursor-pointer rounded-[8px] text-center text-[12px] text-nowrap text-white">
                ثبت نظر
              </button>
            </DialogTrigger>
            <DialogContent className="mt-[10px] flex h-[80%] max-h-[1030px] w-[80%] max-w-[887px] min-w-[80%] flex-col items-center justify-start rounded-[16px] py-[10px] md:w-[50%] md:min-w-[50%]">
              <DialogHeader className="flex-center">
                <DialogTitle className="hidden"></DialogTitle>
                <div className="masked-icon absolute top-[-30px] h-[70px] w-[70px]">
                  <Icon name={CommentsIcon} className="icon-login icon-white" />
                </div>
              </DialogHeader>
              <div className="flex-between mt-[0] w-[90%] border-b border-b-[#D9D9D9] pb-[20px]">
                <h2 className="w-full pb-[10px] text-right text-[20px] font-[600] text-[#353535]">
                  ثبت نظر
                </h2>
                <button
                  className="flex-center masked-icon h-[35px] w-[40px] cursor-pointer"
                  onClick={() => setOpenDialog(false)}
                >
                  <Icon name={CloseCircleIcon} />
                </button>
              </div>
              <div className="scrollbar-hide w-full overflow-scroll">
                <div className="flex-center w-full flex-col rounded-[12px]">
                  <Textarea
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    placeholder="متن پیام"
                    className="bg-back-100 placeholder:text-txt-400 text-txt-900 h-[160px] rounded-[12px] text-[14px]"
                  />
                  <div className="mt-[20px] flex w-full flex-col flex-wrap items-center justify-center gap-[15px] lg:mt-[10px] lg:w-[80%] lg:flex-row lg:justify-between">
                    {fields.map((field, index) => (
                      <div className="flex-center w-full flex-col gap-[8px] lg:w-1/3" key={index}>
                        <h3 className="text-txt-900 text-right text-[16px] font-[600] text-nowrap">
                          {field.title}
                        </h3>
                        <p className="text-txt-900 text-right text-[12px]">{field.description}</p>
                        <div className="flex-start w-full gap-[6px] whitespace-nowrap">
                          <Slider
                            value={field.state}
                            defaultValue={field.state}
                            min={0}
                            max={5}
                            onValueChange={val => field.setState(val)}
                            className="w-full"
                            trackClassName="data-[slot=slider-track]:h-[10px]"
                            thumbClassName="data-[slot=slider-thumb]:bg-brand-primary"
                          />
                          <p className="text-txt-900 text-right text-[12px]">
                            {' '}
                            {`${field.state} از 5`}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-[10px] flex w-full flex-col gap-[12px]">
                  <h2 className="text-txt-900 self-stretch text-right text-[18px] font-[600]">
                    اضافه کردن عکس
                  </h2>
                  <div className="flex-center h-[150px] cursor-pointer flex-col self-stretch rounded-[8px] border border-dashed border-[#98A2B3] bg-white">
                    <Dropzone setCommentFiles={setFiles} reset={resetDropzone} />
                  </div>
                  <div className="mt-[20px] flex w-full flex-col gap-[8px]">
                    <p className="text-txt-900 flex-start gap-[5px] self-stretch text-right text-[16px] font-[600]">
                      امتیاز شما <span className="text-error-500 text-[18px] font-[400]">*</span>
                    </p>
                    <p className="text-txt-900 self-stretch text-right text-[14px]">
                      به میزان رضایت خود از عملکرد اقامتگاه مدنظر امتیاز دهید.
                    </p>
                  </div>
                  <div className="flex-center w-full">
                    <Rating
                      withLabel
                      value={rating}
                      onChange={setRating}
                      size="lg"
                      className="flex-center w-full gap-[15px]"
                    />
                  </div>
                  <div className="flex w-full flex-col gap-[6px]">
                    <div className="flex-start gap-[5px]">
                      <Checkbox checked={unknownCommenter} onCheckedChange={setUnknownCommenter} />
                      <p className="text-txt-900 self-stretch text-right text-[16px]">
                        ثبت نظر بصورت ناشناس
                      </p>
                    </div>
                    <div className="flex w-full flex-col items-start justify-start gap-[10px] text-nowrap lg:flex-row lg:items-center lg:justify-between">
                      <p className="text-txt-500 flex items-center justify-start self-stretch text-right text-[10px] sm:text-[12px] lg:text-[16px]">
                        ثبت نظر به منزله موافقت با
                        <span className="text-brand-primary">شرایط</span> و
                        <span className="text-brand-primary">قوانین حریم خصوصی</span> بومیرو است.
                      </p>
                      <button
                        className="flex-center bg-brand-primary h-[40px] cursor-pointer rounded-[8px] p-[4px_16px] text-center text-[16px] text-white"
                        type="button"
                        onClick={handleSendComment}
                      >
                        {loading ? (
                          <SpinLoading className="!h-[20px] !w-[20px] border-4 border-white md:!h-[30px] md:w-[30px] lg:!h-[36px] lg:!w-[36px]" />
                        ) : (
                          'ارسال پیام'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          {comments?.length ? <CustomPagination pages={pagination} /> : null}
        </div>
      </div>
    </SectionBox>
  );
}

export default AccomComments;
