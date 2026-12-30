import { cn } from '@/lib/utils';

function Container({ children, className }) {
  return (
    <div className={cn(`flex-center w-full pb-[20px]`, className)}>
      <div className="wrapper w-full">{children}</div>
    </div>
  );
}

export default Container;
