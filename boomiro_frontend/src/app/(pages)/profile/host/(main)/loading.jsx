import { ProfileHostReservationsSkeleton } from '@/components/ui/loading/skeleton';

function ProfileHostLoading() {
  return (
    <section className="flex-center w-full flex-col gap-[24px]">
      <ProfileHostReservationsSkeleton />
    </section>
  );
}

export default ProfileHostLoading;
