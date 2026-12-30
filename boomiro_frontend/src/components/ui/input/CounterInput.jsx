import { MinusCircleIcon, PlusCircleIcon } from '@/icons';
import Icon from '../icon';

function CounterInput({ title, value = 0, onChange, min = 0, max, required = false }) {
  const handleIncrease = () => {
    if (typeof onChange !== 'function') return;
    const next = typeof max === 'number' ? Math.min(value + 1, max) : value + 1;
    if (next !== value) onChange(next);
  };

  const handleDecrease = () => {
    if (typeof onChange !== 'function') return;
    const next = Math.max(value - 1, min);
    if (next !== value) onChange(next);
  };

  return (
    <div className="grid grid-cols-1 gap-[16px]">
      <p className="self-stretch text-right text-[18px] font-[600] text-[#0c0c0c]">
        {title} {required && <span className="text-error-500 font-extrabold">*</span>}
      </p>
      <div className="flex-center border-back-900 h-[48px] w-full rounded-[8px] border bg-white p-[12px_16px]">
        <div className="flex w-[80%] items-center justify-between">
          <button
            className="flex-center h-[24px] w-[24px] cursor-pointer"
            onClick={handleIncrease}
            aria-label="increase"
          >
            <Icon name={PlusCircleIcon} />
          </button>
          <p className="text-[16px] text-[#0c0c0c]">{value}</p>
          <button
            className="flex-center h-[24px] w-[24px] cursor-pointer"
            onClick={handleDecrease}
            aria-label="decrease"
          >
            <Icon name={MinusCircleIcon} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default CounterInput;
