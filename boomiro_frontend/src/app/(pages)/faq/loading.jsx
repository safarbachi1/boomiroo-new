import {
  ContactSkeleton,
  FAQSkeleton,
  HeroSkeleton,
  StatsSkeleton,
} from '@/components/ui/loading/skeleton';

export default function FaqLoading() {
  return (
    <section className="w-full animate-pulse">
      <HeroSkeleton />
      <div className="mx-auto max-w-7xl px-4 py-16">
        <div className="w-full">
          <FAQSkeleton />
        </div>
        <StatsSkeleton />
        <ContactSkeleton />
      </div>
    </section>
  );
}
