import Icon from '@/components/ui/icon';
import { DirectUpIcon } from '@/icons';

function TourSchedule({ departureAt, returnAt, originCityName }) {
  const departureDate = new Date(departureAt);
  const returnDate = new Date(returnAt);

  const formattedDeparture = {
    date: departureDate.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }),
    time: departureDate.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
  };

  const formattedReturn = {
    date: returnDate.toLocaleDateString('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }),
    time: returnDate.toLocaleTimeString('fa-IR', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }),
  };

  const getApproximateArrivalTime = date => {
    if (!date) return '';

    const hour = date.getHours();

    if (hour >= 5 && hour < 12) return 'صبح';
    if (hour >= 12 && hour < 17) return 'ظهر';
    if (hour >= 17 && hour < 20) return 'عصر';
    return 'شب';
  };

  const approximateArrival = getApproximateArrivalTime(returnDate);

  return (
    <section
      id="schedule"
      className="lg::p-[20px_23px_23px_22px] flex w-full flex-col gap-4 rounded-[12px] border border-[#E0E6F2] bg-white p-4 sm:flex-row sm:items-center sm:justify-between md:flex-wrap lg:flex-nowrap xl:justify-around"
    >
      <div className="flex items-center gap-2 text-sm lg:text-base">
        <Icon name={DirectUpIcon} />
        <div className="flex w-full items-center justify-between sm:flex-col sm:items-start sm:space-y-2">
          <p className="md:flex md:items-center">
            تاریخ رفت: <span className="mr-1">{formattedDeparture.date}</span>
          </p>
          <p className="md:flex md:items-center">
            ساعت رفت: <span className="mr-1">{formattedDeparture.time}</span>
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm lg:text-base">
        <Icon name={DirectUpIcon} className={'rotate-180'} />
        <div className="flex w-full items-center justify-between sm:flex-col sm:items-start sm:space-y-2">
          <p className="md:flex md:items-center">
            تاریخ برگشت: <span className="mr-1">{formattedReturn.date}</span>
          </p>
          <p className="md:flex md:items-center">
            ساعت برگشت: <span className="mr-1">{formattedReturn.time}</span>
          </p>
        </div>
      </div>

      {approximateArrival && (
        <p className="text-center text-sm font-[400] whitespace-nowrap text-[#FFA200] md:w-full md:text-center lg:w-fit lg:text-[12px]">
          زمان تقریبی رسیدن به {originCityName}:<span className="mr-0.5">{approximateArrival}</span>
        </p>
      )}
      {/* <p className="text-center text-sm font-[400] whitespace-nowrap text-[#FFA200] md:w-full md:text-center lg:w-fit lg:text-[12px]">
        زمان تقریبی رسیدن به تهران: <span className="mr-0.5">شب</span>
      </p> */}
    </section>
  );
}

export default TourSchedule;
