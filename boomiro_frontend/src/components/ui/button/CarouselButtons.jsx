import { ArrowLeftIcon, ArrowRightIcon } from '@/icons';
import Icon from '../icon';
import { cn } from '@/lib/utils';

const CarouselButtons = ({ onPrev, onNext, prevDisabled, nextDisabled, className }) => (
  <div className="embla__buttons">
    <button
      className={cn('embla__button embla__button--prev', className)}
      type="button"
      onClick={onPrev}
      disabled={prevDisabled}
    >
      <Icon
        name={ArrowRightIcon}
        className={`${prevDisabled ? 'icon-disabled' : 'icon-txt-500'}`}
      />
    </button>
    <button
      className={cn('embla__button embla__button--next', className)}
      type="button"
      onClick={onNext}
      disabled={nextDisabled}
    >
      <Icon name={ArrowLeftIcon} className={`${nextDisabled ? 'icon-disabled' : 'icon-txt-500'}`} />
    </button>
  </div>
);
export default CarouselButtons;
