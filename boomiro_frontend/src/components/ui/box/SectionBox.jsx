import { cn } from '@/lib/utils';
import Icon from '../icon';

function SectionBox({
  contentClassName,
  className,
  id,
  title,
  titleIcon,
  children,
  variant,
  isInHostProfile,
}) {
  // Variant values: "profile.user, profile2, profile.host, about-us"
  if (variant === 'profile2') {
    return (
      <section
        className={cn(
          'rounded-[12px] border border-[#E0E6F2] bg-white p-[12px] text-center shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)] sm:p-[24px] sm:text-right',
          className,
        )}
      >
        <div className="flex items-center justify-center gap-[8px] rounded-[4px] bg-[color:#DFFBFA] px-3 py-2 text-base font-[600] sm:justify-start lg:text-lg">
          <Icon name={titleIcon} className="icon-black !h-[20px] !w-[20px]" />
          {title}
        </div>
        {children}
      </section>
    );
  }

  if (variant === 'profile') {
    return (
      <section
        className={cn(
          `w-full rounded-[12px] ${isInHostProfile ? 'bg-back-100' : 'md:bg-white'} pb-[20px] md:px-[15px] md:pt-[15px] md:pb-[33px]`,
          className,
        )}
      >
        {/* Title */}

        {/* Condition in here 👇 */}
        {isInHostProfile || !title ? null : (
          <div className="bg-secondary-tint-100 flex-start gap-2 rounded-[8px] px-[23px] py-4">
            <div className="masked-icon bg-brand-secondary flex-center h-9 w-9">
              <Icon name={titleIcon} className="icon-white h-4 w-4" />
            </div>
            <p className="text-lg font-[600]">{title}</p>
          </div>
        )}

        {/* Content */}
        {children}
      </section>
    );
  }

  if (variant === 'about-us') {
    return (
      <section
        className={cn(`bg- w-full rounded-[12px] pb-5 sm:pt-[15px] sm:pb-[33px]`, className)}
      >
        {/* Title */}
        {isInHostProfile ? null : (
          <div className="flex-start gap-2 rounded-[8px] py-4">
            <div className="masked-icon flex-center h-9 w-9">
              <Icon name={titleIcon} className="icon-white h-4 w-4" />
            </div>
            <p className="text-lg font-[600]">{title}</p>
          </div>
        )}

        {/* Content */}
        {children}
      </section>
    );
  }

  return (
    <section
      id={id}
      className={cn(
        'h-full w-full overflow-hidden rounded-[12px] border border-[#E0E6F2] bg-white',
        className,
      )}
    >
      <div className="flex-center h-[65px] w-full rounded-[8px] bg-[#FFF1BF] p-[20px]">
        <p className="text-center text-[16px] font-[600] text-[#4A1F00]">{title}</p>
      </div>
      <div className={contentClassName}>{children}</div>
    </section>
  );
}

export default SectionBox;
