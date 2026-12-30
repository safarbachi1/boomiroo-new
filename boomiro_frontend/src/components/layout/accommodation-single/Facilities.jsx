import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { HomeTwoIcon } from '@/icons';

function Facilities({ type, facilities }) {
  // گروه‌بندی به آرایه‌های ۳تایی
  const groupedByFour = [];
  const groupByThree = [];
  const groupByTwo = [];

  for (let i = 0; i < facilities?.length; i += 4) {
    groupedByFour.push(facilities?.slice(i, i + 4));
  }
  for (let i = 0; i < facilities?.length; i += 3) {
    groupByThree.push(facilities?.slice(i, i + 3));
  }
  for (let i = 0; i < facilities?.length; i += 2) {
    groupByTwo.push(facilities?.slice(i, i + 2));
  }

  if (type === 'ecolodge' || !facilities?.length) return;

  return (
    <SectionBox
      id="facilities"
      title="امکانات اقامتگاه"
      contentClassName="flex-center w-full flex-col gap-[16px] px-[20px]"
      className="mt-[24px]"
    >
      {groupedByFour.map((group, index) => (
        <div
          key={index}
          className="hidden w-full items-center justify-start gap-[20px] px-[10px] py-[16px] lg:flex"
        >
          {group.map((item, gidx) => (
            <div className="flex-start w-full gap-[12px] text-nowrap" key={gidx}>
              <span className="flex-center bg-secondary-shade-900 h-[50px] w-[50px] rounded-[26.5px] p-[14px]">
                <Icon name={HomeTwoIcon} className="icon-white" />
              </span>
              <p className="text-right text-[12px] text-[#000]">{item}</p>
            </div>
          ))}
        </div>
      ))}

      {groupByThree.map((group, index) => (
        <div
          key={index}
          className="hidden w-full items-center justify-start gap-[20px] px-[10px] py-[16px] md:flex lg:hidden"
        >
          {group.map((item, gidx) => (
            <div className="flex-start w-full gap-[12px] text-nowrap" key={gidx}>
              <span className="flex-center bg-secondary-shade-900 h-[50px] w-[50px] rounded-[26.5px] p-[14px]">
                <Icon name={HomeTwoIcon} className="icon-white" />
              </span>
              <p className="text-right text-[12px] text-[#000]">{item}</p>
            </div>
          ))}
        </div>
      ))}

      {groupByTwo.map((group, index) => (
        <div
          key={index}
          className="flex w-full items-center justify-start gap-[20px] px-[10px] py-[16px] md:hidden"
        >
          {group.map((item, gidx) => (
            <div className="flex-start w-full gap-[12px] text-nowrap" key={gidx}>
              <span className="flex-center bg-secondary-shade-900 h-[50px] w-[50px] rounded-[26.5px] p-[14px]">
                <Icon name={HomeTwoIcon} className="icon-white" />
              </span>
              <p className="text-right text-[12px] text-[#000]">{item}</p>
            </div>
          ))}
        </div>
      ))}
      {/* <div className="flex w-[90%] flex-col items-start justify-start gap-[20px] py-[16px] md:hidden">
          {facilities.map((item, gidx) => (
            <div
              className="flex-start w-full gap-[12px] text-nowrap"
              key={gidx}
            >
              <span className="flex-center bg-secondary-shade-900 h-[50px] w-[50px] rounded-[26.5px] p-[14px]">
                <Icon name={item.icon} className="icon-white" />
              </span>
              <p className="text-right text-[12px] text-[#000]">{item.title}</p>
            </div>
          ))}
        </div> */}
    </SectionBox>
  );
}

export default Facilities;
