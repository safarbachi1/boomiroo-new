import { cn } from '@/lib/utils';
import Icon from '../icon';

function InfoCard({ icon, title, description, variant, className }) {
  if (variant === 'home') {
    return (
      <div
        className={cn(
          'flex-start h-[30px] shrink-0 gap-[5px] lg:gap-[8px] rounded-[8px] border border-[#E0E6F2] bg-[rgba(16,116,114,0.70)] p-[4px_16px] whitespace-nowrap transition-all duration-200 hover:scale-105 lg:h-[48px] lg:bg-white',
          className,
        )}
      >
        <Icon name={icon} className="icon-17-24 icon-primary hidden lg:flex" />
        <Icon name={icon} className="icon-white icon-17-24 flex lg:hidden" />
        <p className="lg:text-txt-500 text-center text-[10px] font-[600] text-white lg:text-[16px] lg:font-normal">
          {title}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-center h-[70px] w-full max-w-[250px] gap-[10px] rounded-[8px] bg-[#F5F8FC] lg:h-[90px]">
      <div className="flex items-center">
        <div className="flex-center bg-brand-primary aspect-[1/1] h-[45px] w-[45px] rounded-[48px] shadow-[0px_33px_13px_0px_rgba(41,112,255,0.01),0px_18px_11px_0px_rgba(41,112,255,0.05)0px_8px_8px_0px_rgba(41,112,255,0.09),0px_2px_4px_0px_rgba(41,112,255,0.10)]">
          <Icon name={icon} />
        </div>
      </div>
      <div className="flex flex-col items-start justify-center gap-[4px]">
        <h2 className="w-full text-right text-[14px] text-nowrap text-[#353535] lg:font-[600]">
          {title}
        </h2>
        <p className="w-full text-right text-[12px] text-[#717171]">{description}</p>
      </div>
    </div>
  );
}

export default InfoCard;
