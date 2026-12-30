import { InfoCard } from '@/components/ui/card';
import { PercentageIcon, SmileIcon, WalletIcon } from '@/icons';

function Informations() {
  const informations = [
    {
      id: 1,
      title: 'رزرو آسان و سریع',
      description: 'اقامتگاه مدنظر خود را به آسانی پیدا و رزرو کنید.',
      icon: SmileIcon,
    },
    {
      id: 2,
      title: 'تخفیفات و پیشنهادات ویژه',
      description: 'اقامتگاه مدنظر خود را به آسانی پیدا و رزرو کنید.',
      icon: PercentageIcon,
    },
    {
      id: 3,
      title: 'پرداخت امن و مطمئن',
      description: 'اقامتگاه مدنظر خود را به آسانی پیدا و رزرو کنید.',
      icon: WalletIcon,
    },
  ];
  return (
    <div className="mt-[32px] grid w-[90%] grid-cols-1 justify-items-center gap-[10px] sm:grid-cols-3">
      {informations.map(item => (
        <InfoCard
          key={item.id}
          title={item.title}
          description={item.description}
          icon={item.icon}
        />
      ))}
    </div>
  );
}

export default Informations;
