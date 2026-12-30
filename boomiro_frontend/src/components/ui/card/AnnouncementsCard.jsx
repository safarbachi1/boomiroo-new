import { WarningIcon } from '@/icons';
import Icon from '../icon';

function AnnouncementsCard({ announcement, id }) {
  // رنگ بندی موبایل یکی درمیون
  const isEven = id % 2 === 0;

  return (
    <div
      className={`flex-start h-[60px] w-full cursor-pointer gap-[8px] rounded-[8px] border-[#FFF1BF] px-[20px] py-[8px] select-none lg:h-[70px] lg:border ${isEven ? 'bg-[#F6F6F6]' : 'bg-[rgba(255,162,0,0.16)]'} lg:bg-white`}
    >
      <Icon name={WarningIcon} />
      <p className="text-txt-500 text-right text-[18px] text-nowrap">{announcement.title}</p>
    </div>
  );
}

export default AnnouncementsCard;
