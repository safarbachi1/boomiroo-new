import Icon from '../icon';
import { CalendarIcon, UserYellowFillIcon } from '@/icons';
import Link from 'next/link';
import { UserAvatar } from '../avatar';
import moment from 'jalali-moment';

function ConversationsCard({ conversation, isInProfileUser }) {
  return (
    <div
      className={`border-b-txt-200 w-full border-b last:border-0 ${isInProfileUser ? 'rounded-[8px] bg-white p-[8px] shadow-[0px_4px_4px_0px_rgba(0,0,0,0.15)]' : 'bg-back-200 pb-[8px]'}`}
    >
      <div
        className={`flex-between mb-[8px] ${isInProfileUser ? 'border-b border-[#D3DBE0] pb-[4px]' : ''}`}
      >
        <p className="text-xs font-[600]">موضوع: {conversation?.topic_fa ?? 'نامشخص'}</p>
        <div className="flex-center gap-[4px]">
          <p className="text-xs">
            تاریخ شروع:{' '}
            {conversation?.created_at
              ? moment(conversation.created_at, 'YYYY-MM-DD').format('jYYYY/jMM/jDD')
              : 'نامشخص'}
          </p>
          <Icon name={CalendarIcon} className="h-[16px] w-[16px]" />
        </div>
      </div>
      <div className="flex-between">
        <div className="flex-center gap-[5px]">
          <UserAvatar
            avatar={conversation?.counterpart?.avatar ?? ''}
            fallback={
              <div className="bg-secondary-tint-200 flex-center hover:bg-secondary-tint-300/80 h-full w-full cursor-pointer rounded-[30px] transition-all duration-300">
                <Icon name={UserYellowFillIcon} className="icon-secondary icon-24" />
              </div>
            }
            className="!mt-0 !h-[55px] !w-[55px] lg:!h-[55px] lg:!w-[55px]"
          />
          {/* <Avatar className="flex-center !h-[55px] !w-[55px]">
          <AvatarImage src={''} />
          <AvatarFallback></AvatarFallback>
        </Avatar> */}
          <p className="text-txt-900 text-center text-[12px]">
            {conversation?.counterpart?.full_name ?? 'نامشخص'}
          </p>
        </div>
        <Link
          href={`/profile/${isInProfileUser ? 'user' : 'host'}/${isInProfileUser ? 'chats' : 'conversations'}/${conversation?.id}`}
          className="hover:bg-brand-primary/98 flex-center bg-brand-primary h-[32px] w-auto cursor-pointer rounded-[8px] p-[4px_16px] transition-all duration-100 hover:shadow-sm"
        >
          <p className="text-center text-[12px] text-nowrap text-white">دیدن گفتگو</p>
        </Link>
      </div>
    </div>
  );
}

export default ConversationsCard;
