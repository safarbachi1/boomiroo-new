import { cn } from '@/lib/utils';

function Icon({ name, className, lg, sm, xs, onClick }) {
  const iconClass = sm ? 'icon-sm' : lg ? 'icon-lg' : xs ? 'icon-xs' : '';

  return (
    <span
      onClick={onClick}
      dangerouslySetInnerHTML={{ __html: name }}
      className={cn('flex items-center justify-center', iconClass, className)}
    />
  );
}

export default Icon;
