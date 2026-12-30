import { SectionBox } from '@/components/ui/box';
import Icon from '@/components/ui/icon';
import { HomeTwoIcon } from '@/icons';

function Spaces({ spaces }) {
  // const rooms = [
  //   {
  //     title: "اتاق یک",
  //     children: { name: "تخت یک نفره", value: 2 },
  //     icon: HomeTwoIcon,
  //   },
  //   {
  //     title: "اتاق دو",
  //     children: { name: "تخت یک نفره", value: 2 },
  //     icon: HomeTwoIcon,
  //   },

  //   {
  //     title: "فضای مشترک",
  //     children: { name: "دست رختخواب", value: 3 },
  //     icon: HomeTwoIcon,
  //   },
  // ];
  if (!spaces?.length) return;

  return (
    <SectionBox
      id="spaces"
      title="فضا اتاق"
      contentClassName="flex-center w-full flex-col gap-[16px] px-[20px]"
      className="mt-[24px]"
    >
      <div className="flex-center w-[90%] flex-col gap-[20px] border-b border-b-[#4a1f00]/20 py-[16px] last:border-b-0 md:flex-row">
        {spaces.map((item, gidx) => (
          <div className="flex-start w-full gap-[6px] text-nowrap" key={gidx}>
            <Icon name={HomeTwoIcon} />
            <p className="text-right text-[16px] text-[#000]">
              {`${item?.room_name} : ${item?.count} ${item?.type_fa}`}
            </p>
          </div>
        ))}
      </div>
    </SectionBox>
  );
}

export default Spaces;
