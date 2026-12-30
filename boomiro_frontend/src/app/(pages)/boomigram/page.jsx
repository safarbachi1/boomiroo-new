import { Conditions, CoolVideo, Rewards, Steps } from '@/components/layout/boomigram';
import Icon from '@/components/ui/icon';
import { InstagramIcon, ManThinking, VideoSendWhere } from '@/icons';
import http from '@/app/api/axiosInstance';
import { WinningVideosCarousel } from '@/components/ui/slider';
import FAQ from '@/components/ui/faq';
import { ReusableHero } from '@components/ui/hero';

export const dynamic = 'force-dynamic';

export default async function BoomigramPage() {
  const [faqsResult, winningVideosResult, postRewardsResult, storyRewardsResult, heroBannersResult] =
    await Promise.allSettled([
      http({ url: '/faqs?page=boomigram', method: 'GET' }),
      http({ url: '/boomigram/winners', method: 'GET' }),
      http({ url: 'boomigram/prize-levels?view_type=post', method: 'GET' }),
      http({ url: 'boomigram/prize-levels?view_type=story', method: 'GET' }),
      http({ url: 'banners?type=boomigram&position=homepage', method: 'GET' }),
    ]);

  const faqs = faqsResult.status === 'fulfilled' ? faqsResult.value.data ?? [] : [];
  const winningVideos =
    winningVideosResult.status === 'fulfilled' ? winningVideosResult.value.data ?? [] : [];
  const postRewards =
    postRewardsResult.status === 'fulfilled' ? postRewardsResult.value.data ?? [] : [];
  const storyRewards =
    storyRewardsResult.status === 'fulfilled' ? storyRewardsResult.value.data ?? [] : [];
  const heroBanners =
    heroBannersResult.status === 'fulfilled' ? heroBannersResult.value.data ?? [] : [];

  return (
    <section className="flex-center w-full">
      <div className="text-shade-black w-full">
        <ReusableHero
          heroBanners={heroBanners}
          heroTitle="بومیگرام"
          heroSubtitle="قصه تو و بومیرو در اینستاگرام"
        />{' '}
        {/* what's this about */}
        <div className="flex-center">
          <div className="flex-center h-auto max-w-176.5 flex-col gap-4 pt-17 md:gap-9.25">
            {/* <ManThinking className="h-76.5 w-65.5" /> */}
            <div className="h-76.5 w-65.5">
              <Icon name={ManThinking} />
            </div>
            <h3 className="text-[26px] font-semibold md:text-[32px]">قضیه از چه قراره ؟</h3>
            <p className="text-center text-xl font-semibold md:text-2xl">
              ما اینجا به ویدئو های باحال جایزه میدیم .از حس و حال سفرت با بومیرو فیلم بگیر و سفر
              بعدیت رو مهمون ما باش.
            </p>
          </div>
        </div>
        <Steps />
        {/* what's a cool video show us */}
        <CoolVideo />
        <Rewards storyRewards={storyRewards} postRewards={postRewards} />
        <Conditions />
        {/* where to send */}
        <div className="mt-8.25 flex justify-center px-4 md:px-0">
          <div className="flex w-full flex-col items-center gap-6.25 md:w-237.5">
            <div className="flex items-end justify-center">
              <Icon name={VideoSendWhere} />
              <h4 className="text-[26px] font-semibold md:text-[32px]">کجا بفرستی؟؟</h4>
            </div>
            <div className="w-full px-2 md:px-0">
              <p className="text-center text-sm md:text-base">
                ویدئو رو به صورت فایل به تلگرام بومیرو بفرست تا بررسی بشه.ویدئوها توسط یک تیم حرفه
                ای 900k دنبال کننده منتشر بشه.
              </p>
            </div>
            <div className="flex flex-col items-center justify-center gap-5.25">
              <a
                href="https://t.me/boomigram"
                target="_blank"
                className="bg-brand-primary flex h-12 w-40.5 cursor-pointer items-center justify-center rounded-[8px] px-1 py-4 text-[16px] font-normal text-white"
              >
                ارسال ویدئو
              </a>
              <p className="text-sm font-semibold">قبل از ارسال vpn خود را روشن کنید.</p>
            </div>
          </div>
        </div>
        {/* Winning videos carousel */}
        <div className="mt-12.5">
          <WinningVideosCarousel winningVideos={winningVideos} />
        </div>
        <FAQ faqs={faqs} variant="shadowed" />
        {/* instagram page */}
        <div className="mt-9 mb-14 flex flex-col items-center gap-5.25 lg:mb-0">
          <h4 className="text-2xl font-bold">همسفر پیج اینستاگرام بومیرو شو</h4>
          <a
            href="https://www.instagram.com/boomigram"
            target="_blank"
            rel="noopener noreferrer"
            className="group"
          >
            <div className="flex h-15 w-fit flex-row items-end justify-end rounded-2xl bg-gradient-to-r from-[#9D3393] via-[#D42750] to-[#FC6731] px-3.25 py-2.25 transition-all duration-500 group-hover:w-auto">
              <span
                className="flex w-full items-center justify-center overflow-hidden text-2xl whitespace-nowrap text-white opacity-100 transition-all duration-500 group-hover:max-w-xs group-hover:opacity-100 xl:max-w-0 xl:opacity-0"
                dir="ltr"
              >
                @boomigram
              </span>
              <div className="my-auto flex-shrink-0">
                <Icon name={InstagramIcon} />
              </div>
            </div>
          </a>
        </div>
      </div>
    </section>
  );
}
