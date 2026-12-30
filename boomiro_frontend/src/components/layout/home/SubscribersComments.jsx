'use client';

import CommentCard from '@/components/ui/card/CommentCard';
import { RoyalLineDivider } from '@/components/ui/divider';
import Icon from '@/components/ui/icon';
import {
  ArrowLeftIcon,
  ArrowLeftPrimaryIcon,
  ArrowRightIcon,
  ArrowSquareLeft,
  HomeAndWorkIcon,
  IconButton,
  UserWithHome,
} from '@/icons';
import useEmblaCarousel from 'embla-carousel-react';
import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// import Icon from "@/components/ui/icon";
// import {
//   Avatar,
//   AvatarFallback,
//   AvatarImage,
// } from "@/components/ui/shadcn/avatar";
// import { ArrowSquareLeft, LeafIcon, UserWithHome } from "@/icons";
// import useEmblaCarousel from "embla-carousel-react";
// import Image from "next/image";
// import { useState } from "react";
// import SampleWoman from " /assets/img/sample/sample-woman.png";
// // import DropWater from ' /assets/img/masks/water-drop.png'
// import CommentCard from "@/components/ui/card/CommentCard";
// function SubscribersComments() {
//   const [activeIndex, setActiveIndex] = useState(0);

//   const items = [
//     {
//       id: 0,
//       rotate: "rotate-0",
//       position: "top-[-20px] left-1/2 -translate-x-1/2",
//     },
//     {
//       id: 1,
//       rotate: "rotate-90",
//       position: "top-1/2 right-[-15px] -translate-y-1/2",
//     },
//     {
//       id: 2,
//       rotate: "rotate-180",
//       position: "bottom-[-20px] left-1/2 -translate-x-1/2",
//     },
//     {
//       id: 3,
//       rotate: "-rotate-90",
//       position: "top-1/2 left-[-15px] -translate-y-1/2",
//     },
//   ];

//   const [emblaRef, emblaApi] = useEmblaCarousel({
//     loop: false,
//     direction: "rtl",
//   });
//   return (
//     <section className="mt-[28px] flex w-[100%] flex-col items-start justify-center gap-[32px] lg:w-[80%] lg:gap-[24px]">
//       <section className="flex-between self-right h-[56px] w-full gap-[21px] rounded-[37.5px_8px_8px_8px] bg-[#F3F3F3] p-[12px] lg:h-[75px] lg:w-[704px] lg:p-[20px]">
//         <div className="flex-start gap-[4px]">
//           <Icon name={UserWithHome} />
//           <p className="text-two-line overflow-hidden text-right text-[10px] overflow-ellipsis text-[#101828] lg:text-[14px]">
//             با بومیرو میزبان شوید و اقامتگاه های خود را در اختیار همراهان ما
//             بگذارید
//           </p>
//         </div>
//         <button className="bg-brand-primary flex h-[32px] w-[129px] cursor-pointer items-center justify-around gap-[8px] rounded-[80px_8px_8px_8px] p-[4px_16px] lg:h-[48px] lg:w-[188px]">
//           <p className="text-center text-[12px] text-nowrap text-white lg:text-[16px]">
//             میزبان شوید
//           </p>
//           <Icon name={ArrowSquareLeft} className="icon-white" sm />
//         </button>
//       </section>
//       <section className="flex w-full items-center justify-center gap-[50px]">
//         <section className="flex w-full flex-col items-center justify-start gap-[24px] lg:items-start">
//           <div className="flex w-full items-start justify-start">
//             <div className="flex-start w-full gap-[4px] lg:w-[60%]">
//               <h2 className="text-txt-900 text-center text-[16px] font-[600] text-nowrap lg:text-[32px] lg:font-[700]">
//                 نظر همراهان <span className="text-brand-primary">بومیرو</span>
//               </h2>
//               <div className="royal-line w-full min-w-[186px] lg:min-w-[450px]" />
//             </div>
//           </div>
//           <div className="comments-slider flex-center mt-[20px] flex-col gap-[12px] lg:mt-[26px]">
//             <div className="embla flex-center">
//               <div className="embla__viewport" ref={emblaRef}>
//                 <div className="embla__container pb-[10px]">
//                   {Array.from({ length: 4 }).map((cmnt, idx) => (
//                     <div key={idx} className="embla__slide">
//                       <CommentCard />
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </section>
//         <section className="flex-center w-[40%]">
//           <div className="relative h-[400px] w-[400px]">
//             {items.map((item) => (
//               <div
//                 key={item.id}
//                 className={`absolute ${item.position} h-[214px] w-[173px] ${item.rotate} group cursor-pointer`}
//                 onMouseEnter={() => setActiveIndex(item.id)}
//                 onClick={() => setActiveIndex(item.id)}
//               >
//                 <div className="relative h-full w-full">
//                   <Image
//                     src={SampleWoman}
//                     alt={`avatar ${item.id}`}
//                     height={214}
//                     width={173}
//                     className={`h-full w-full object-cover transition-all duration-300 ${
//                       activeIndex === item.id ? "blur-0" : "blur-[2px]"
//                     }`}
//                   />
//                 </div>
//               </div>
//             ))}
//             {/* <div className="masked-drop-water-icon w-[173px] h-[214px]">
//               <Image src={SampleWoman} alt="avatar" height={214} width={173} className="w-full h-full object-cover"/>
//             </div> */}
//           </div>
//         </section>
//       </section>
//     </section>
//   );
// }

// export default SubscribersComments;
function SubscribersComments({ comments }) {
  console.log('COMMENTS :', comments);

  const router = useRouter();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    direction: 'rtl',
  });
  const [prevDisabled, setPrevDisable] = useState(true);
  const [nextDisabled, setNextDisabled] = useState(true);

  const onPrevClick = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const onNextClick = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(api => {
    setPrevDisable(!api.canScrollPrev());
    setNextDisabled(!api.canScrollNext());
  }, []);

  const handleBoombanClick = () => {
    router.push('/host');
  };

  useEffect(() => {
    if (!emblaApi) return;
    onSelect(emblaApi);
    emblaApi.on('reInit', onSelect).on('select', onSelect);
  }, [emblaApi, onSelect]);

  return (
    <>
      <section className="flex-center mt-10 w-full px-[24px] lg:mt-5 lg:px-0">
        <div className="grid w-full grid-cols-1 gap-[20px]">
          {/* FIRST RIGHT SECTION  */}
          <div className="grid w-full grid-cols-1 gap-[24px]">
            {/* BECOME A HOST  */}
            <div className="bg-back-200 flex-center h-full w-full rounded-[37.5px_8px_8px_8px] px-[16px] py-[14px] lg:h-[75px]">
              <div className="grid w-full grid-cols-1 items-center justify-between gap-[21px] lg:flex">
                {/* TITLE  */}
                <div className="flex items-center justify-start gap-[4px]">
                  <Icon name={UserWithHome} className="icon-40" />
                  <p className="text-txt-900 text-right text-[14px] lg:truncate">
                    با بومیرو بومبان شوید و اقامتگاه های خود را در اختیار همراهان ما بگذارید
                  </p>
                </div>
                {/* BUTTON  */}
                <div className="flex-end w-full">
                  <button 
                    onClick={handleBoombanClick}
                    className="flex-center bg-brand-primary h-[48px] shrink-0 cursor-pointer gap-[6px] self-end rounded-[80px_8px_8px_8px] p-[4px_16px] transition-all duration-100 hover:bg-[var(--color-brand-primary)]/98 hover:shadow-sm sm:max-w-[30%]"
                  >
                    <p className="text-right text-[16px] text-white">بومبان شوید</p>
                    <Icon name={ArrowSquareLeft} className="icon-white icon-24" />
                  </button>
                </div>
              </div>
            </div>

            {/* TITLE  */}
            <div className="flex w-full items-center justify-start gap-[6px] whitespace-nowrap">
              <h2 className="text-txt-900 text-center text-[20px] font-[700] lg:text-[32px]">
                نظر همراهان <span className="text-brand-primary">بومیرو</span>
              </h2>
              <div className="grid h-full w-full grid-cols-1 place-items-center items-center justify-center">
                <div className="royal-line w-full" />
              </div>
            </div>

            {/* SLIDER  */}
            <div className="flex-start relative w-full gap-[10px]">
              <div className="comments-slider flex-center relative h-full w-full">
                <div className="embla flex-center w-full !max-w-full" dir="rtl">
                  <div className="embla__viewport !block w-full" ref={emblaRef}>
                    <div className="embla__container w-full">
                      {comments?.map((cm, index) => (
                        <div className="embla__slide" key={index}>
                          <CommentCard
                            className="h-[187px] w-full max-w-[950px]"
                            lineClampClassName="line-clamp-3"
                            comment={cm.comment}
                            username={cm.name}
                            avatar={cm.avatar}
                            rating={cm.rating}
                            date={cm.created_at}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
              <button
                className="border-brand-primary hidden h-[63px] w-[63px] shrink-0 cursor-pointer items-center justify-center rounded-full border bg-white p-[10px] lg:flex"
                disabled={nextDisabled}
                onClick={onNextClick}
              >
                <Icon name={ArrowLeftPrimaryIcon} className="icon-24" />
              </button>
            </div>
          </div>

          {/* SLIDER BUTTONS  */}
          <div className="embla-arrow-buttons-v1 flex items-center justify-center lg:hidden">
            <div className="embla__buttons">
              <button
                className="embla__button embla__button--prev !border !border-[#E0E6F2]"
                type="button"
                onClick={onPrevClick}
                disabled={prevDisabled}
              >
                <Icon
                  name={ArrowRightIcon}
                  className={`${prevDisabled ? 'icon-disabled' : 'icon-txt-500'}`}
                />
              </button>
              <button
                className="embla__button embla__button--next !border !border-[#E0E6F2]"
                type="button"
                onClick={onNextClick}
                disabled={nextDisabled}
              >
                <Icon
                  name={ArrowLeftIcon}
                  className={`${nextDisabled ? 'icon-disabled' : 'icon-txt-500'}`}
                />
              </button>
            </div>
          </div>
          {/* SECOND LEFT SECTION  */}
        </div>
      </section>
      <RoyalLineDivider className="mb-0 lg:hidden" />
    </>
  );
}

export default SubscribersComments;
