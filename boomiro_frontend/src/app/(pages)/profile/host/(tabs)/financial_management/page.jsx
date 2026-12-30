import { ProfileHostTransactionsTable } from '@/components/layout/profileHost';
import { ProfileHostFinancialSkeleton } from '@/components/ui/loading/skeleton';
import { getActiveRole, getToken } from '@/lib/server/actions/cookies';
import { getHostFinancialTransactions } from '@/lib/server/actions/profileHost';

async function ProfileHostFinancialManagementPage() {
  const token = await getToken();
  const activeRole = await getActiveRole();
  const { financRes, financErr } = await getHostFinancialTransactions(token, activeRole);

  console.log('FINANCNNFOAN :', financRes);

  return (
    <section className="flex-center w-full">
      <div className="flex-center w-[90%] flex-col gap-[25px]">
        <div className="w-full">
          <ProfileHostTransactionsTable transactions={financRes?.transactions} />
        </div>
      </div>
    </section>
  );
}

export default ProfileHostFinancialManagementPage;
