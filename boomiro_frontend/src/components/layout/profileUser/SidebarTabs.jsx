'use client';
import Link from 'next/link';
import Icon from '@/components/ui/icon';
import { ArrowLeftIcon } from '@/icons';
import { usePathname } from 'next/navigation';
import { useMediaQuery } from '@/hooks/useMediaQuery';

function SidebarTabs({ tabs, setOpenSidebar }) {
  const pathname = usePathname();
  const isLargeScreen = useMediaQuery('only screen and (min-width: 768px)');

  return (
    <section className="mt-[16px] rounded-t-[12px] border border-[#D3DBE0] bg-white px-[9px] py-4 shadow-[0px_4px_4px_0px_rgba(0,0,0,0.10)] md:mt-0 md:rounded-none md:border-0 md:shadow-none">
      <ul className="flex flex-col items-start justify-start gap-1">
        {tabs.map((tab, index) => (
          <li
            key={index}
            onClick={!isLargeScreen ? () => setOpenSidebar(false) : () => {}}
            className={`flex-start h-[43px] w-full pr-[24px] pl-[12px] ${tab.link === pathname || tab.link === `/profile/user/${pathname.split('/')[3]}` ? 'bg-brand-primary text-shade-white rounded-[12px] shadow-[0_2px_0_0_#117E7C]' : ''}`}
          >
            <Link href={tab.link} className="flex-between w-full" prefetch>
              <div className="flex-center gap-2">
                <Icon
                  name={tab.icon}
                  className={`h-5 w-5 ${tab.link === pathname || tab.link === `/profile/user/${pathname.split('/')[3]}` ? 'icon-white' : 'icon-txt-900'}`}
                />
                {tab.name}
              </div>
              <div
                className={`flex-center h-9 w-9 ${tab.link === pathname || tab.link === `/profile/user/${pathname.split('/')[3]}` ? 'masked-icon' : ''}`}
              >
                <Icon
                  name={ArrowLeftIcon}
                  className={`h-4 w-4 ${tab.link === pathname || tab.link === `/profile/user/${pathname.split('/')[3]}` ? 'icon-white' : 'icon-txt-900'}`}
                />
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default SidebarTabs;
