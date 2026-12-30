import Image from 'next/image';
import Icon from '@/components/ui/icon';
import { StepsLine } from '@/icons';

const steps = [
  {
    description: 'از اقامتگاه و اطرافش ویدئو باحال بگیر',
    title: 'قدم اول',
    icon: '/assets/img/boomigram/steps/record-video.png',
  },
  {
    description: 'از طریق تلگرام برای ما بفرست',
    title: 'قدم دوم',
    icon: '/assets/img/boomigram/steps/send-telegram.png',
  },
  {
    description: 'ویدئو تایید شده میره تو پیج بومیرو',
    title: 'قدم سوم',
    icon: '/assets/img/boomigram/steps/search-published.png',
  },
  {
    description: 'هر چه بازدید بیشتر جایزه بزرگتر',
    title: 'قدم چهارم',
    icon: '/assets/img/boomigram/steps/view.png',
  },
];
export default function Steps() {
  return (
    <div className="relative mx-auto mt-28.25 w-full text-xl font-semibold md:text-2xl">
      {/* Desktop size */}
      <div className="relative mx-auto h-full w-full xl:h-101.5 xl:w-264">
        {/* Line between steps */}
        <div className="absolute inset-0 z-0 -mt-5 mr-13 hidden h-full items-center justify-center xl:flex">
          <Icon name={StepsLine} />
        </div>
        {/* steps grid */}
        <div className="hidden grid-cols-4 xl:grid">
          {steps.map((steps, index) => (
            <div key={index} className="z-1 flex h-full flex-col items-center justify-between">
              {(index + 1) % 2 !== 0 ? (
                <div className="group relative mt-10.5 h-50 w-65">
                  <Image
                    fill
                    src={steps.icon}
                    alt="record video icon"
                    className="duratoin-300 object-cover transition-all group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ) : null}
              <div className="flex w-70.5 flex-col items-start gap-6.5">
                <h4>{steps.title}</h4>
                <span
                  className={`h-0.5 w-29.25 ${index + 1 === 3 ? 'bg-[#852DEE]' : 'bg-[#FF445B]'}`}
                ></span>
                <p>{steps.description}</p>
              </div>
              {(index + 1) % 2 === 0 ? (
                <div className="group relative h-50 w-65">
                  <Image
                    fill
                    src={'/assets/img/boomigram/steps/send-telegram.png'}
                    alt="send to telegram icon"
                    className="duratoin-300 object-cover transition-all group-hover:scale-110"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  />
                </div>
              ) : null}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 justify-between gap-10 md:grid-cols-2 xl:hidden">
          {steps.map((steps, index) => (
            <div className="flex h-full flex-col items-center" key={index}>
              <div className="relative h-50 w-65">
                <Image
                  fill
                  src={steps.icon}
                  alt={`step ${index}`}
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
              <div className="-mt-10 flex w-70.5 flex-col items-center gap-2.5 md:gap-3.5">
                <h4>{steps.title}</h4>
                <span
                  className={`h-0.5 w-29.25 ${index === 3 ? 'bg-[#852DEE]' : 'bg-[#FF445B]'}`}
                ></span>
                <p className="text-center">{steps.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
