import { getToken } from '@/lib/server/actions/cookies';
import { getTransactions } from '@/lib/server/actions/profile';
import { Transactions } from '@/components/layout/profileUser';

async function TransactionsPage({ searchParams }) {
  searchParams = await searchParams;
  const page = searchParams?.page;
  const activeTab = searchParams?.tab;

  let transactionResponse = {};

  if (!page && !activeTab) {
    const token = await getToken();
    const { transactionRes, transactionErr } = await getTransactions(
      token,
      { page_online: 1, per_page_online: 5, page_wallet: 1, per_page_wallet: 5 },
      1,
    );
    if (transactionRes) {
      transactionResponse = transactionRes;
    } else if (transactionErr) {
      console.log('Error Transaction:', transactionErr);
    }
  }

  return <Transactions initialTransactions={transactionResponse} />;
}

export default TransactionsPage;
