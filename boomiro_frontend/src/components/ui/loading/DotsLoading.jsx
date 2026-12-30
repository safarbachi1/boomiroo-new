import { cn } from '@/lib/utils';

function DotsLoading({ dotClassName }) {
  return (
    <section className="dots-container">
      {Array.from({ length: 5 }).map((_, index) => (
        <div className={cn('dot', dotClassName)} key={index} />
      ))}
    </section>
  );
}

export default DotsLoading;
