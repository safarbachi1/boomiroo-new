import { RoyalSeperator } from '@/icons';
import Icon from '../icon';
import { cn } from '@/lib/utils';

function RoyalLineDivider({ className }) {
  return (
    <div
      className={cn('my-[22px] grid w-[80%] grid-cols-1 items-center justify-center', className)}
    >
      <Icon name={RoyalSeperator} />
    </div>
  );
}

export default RoyalLineDivider;
