import Image from 'next/image';
import { Avatar, AvatarFallback, AvatarImage } from '@shadcn/avatar';

export default function TeamMemberCard({ member }) {
  return (
    <div className="mb-5 flex w-full flex-col items-center rounded-md bg-white px-2 py-4 text-center shadow-md transition-all duration-300 hover:scale-105 hover:shadow-xl">
      <Avatar className="flex-center !h-[94px] !w-[94px] rounded-full shadow-md">
        <AvatarImage src={member.image} alt={`${member.first_name}-${member.last_name}`} />
        <AvatarFallback>
          <Image
            src={member.image || '/assets/img/avatar-default.png'}
            width={94}
            height={94}
            className="h-full w-full object-cover"
            alt={`${member.first_name}-${member.last_name}`}
          />
        </AvatarFallback>
      </Avatar>
      <h3 className="text-txt-900 mt-4 h-10 text-[13px] font-bold md:text-sm">
        {member.first_name} {member.last_name}
      </h3>
      <p className="text-txt-500 mt-3 h-8 text-[11px] md:text-xs">{member.position}</p>
    </div>
  );
}
