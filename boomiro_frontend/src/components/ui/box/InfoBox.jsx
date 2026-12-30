import { InfoCircleIcon } from '@/icons';
import Icon from '../icon';
import Image from 'next/image';
import { cn } from '@/lib/utils';

function InfoBox({ informations, image, className }) {
  return (
    <div className={cn('lg:flex h-full w-full items-start justify-start hidden', className)}>
      <div className="flex-center w-full">
        <div className="border-back-900 grid h-full w-full grid-cols-1 items-center justify-center gap-[34px] rounded-[8px] border bg-white p-[16px_12px]">
          {informations.map((info, index) => (
            <div className="flex items-start justify-start gap-[4px]" key={index}>
              <Icon name={InfoCircleIcon} className="icon-secondary icon-15-24" />
              <p className="text-txt-500 text-justify text-[16px]">{info}</p>
            </div>
          ))}

          <div className={`flex-center h-[261px] w-full`}>
            <Image
              src={image.src}
              alt={image.alt}
              height={261}
              width={261}
              className="aspect-[1/1] h-full object-cover"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default InfoBox;
