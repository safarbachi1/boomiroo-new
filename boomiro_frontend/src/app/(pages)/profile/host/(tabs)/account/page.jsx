import { ProfileHostAccountForms } from '@/components/layout/profileHost';
import { getToken } from '@/lib/server/actions/cookies';
import { getUserProfile } from '@/lib/server/actions/profile';

async function ReservationsPage() {
  const token = await getToken();

  const { getRes, getErr } = await getUserProfile(token);
  if (getErr) {
    console.log('Get User Profile Error: ', getErr);
  }

  return (
    <section className="flex-center w-full">
      <div className="flex-center bg-back-100 w-[90%] flex-col gap-[24px] rounded-[8px]">
        <ProfileHostAccountForms user={getRes?.user} />
      </div>
    </section>
  );
}

export default ReservationsPage;
